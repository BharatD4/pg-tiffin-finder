const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Listing = require('../models/Listing');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const formatUserResponse = (user, token = null) => {
  const payload = {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    city: user.city,
    bookmarks: user.bookmarks || [],
    verifiedListings: user.verifiedListings || [],
  };
  if (token) payload.token = token;
  return payload;
};

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, city } = req.body;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({ message: 'Valid name, email, and password are required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    // Only allow student or owner via public registration
    const safeRole = role === 'owner' ? 'owner' : 'student';

    const user = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      role: safeRole,
      city: city || '',
    });

    const token = generateToken(user._id);
    res.status(201).json(formatUserResponse(user, token));
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({ message: 'Valid email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);
    res.json(formatUserResponse(user, token));
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(formatUserResponse(user));
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/bookmarks/:listingId
const toggleBookmark = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    const user = await User.findById(req.user._id);
    const exists = user.bookmarks.some((id) => id.toString() === listingId);

    if (exists) {
      user.bookmarks = user.bookmarks.filter((id) => id.toString() !== listingId);
    } else {
      user.bookmarks.push(listingId);
    }

    await user.save();
    res.json({
      bookmarked: !exists,
      bookmarks: user.bookmarks,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/bookmarks
const getBookmarks = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'bookmarks',
      populate: { path: 'owner', select: 'name phone' },
    });
    res.json(user.bookmarks || []);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  toggleBookmark,
  getBookmarks,
};
