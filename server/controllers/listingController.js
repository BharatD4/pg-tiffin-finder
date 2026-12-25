const Listing = require('../models/Listing');
const Review = require('../models/Review');
const Inquiry = require('../models/Inquiry');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/listings
const getListings = async (req, res, next) => {
  try {
    const {
      type,
      search,
      city,
      minPrice,
      maxPrice,
      gender,
      roomType,
      amenities,
      mealType,
      plan,
      deliveryMode,
      sort,
      availableOnly,
    } = req.query;

    const filter = {
      moderationStatus: { $ne: 'flagged' },
    };

    if (type && ['pg', 'tiffin'].includes(type)) {
      filter.listingType = type;
    }

    if (availableOnly === 'true') {
      filter.isAvailable = true;
    }

    if (city && city.trim()) {
      filter.city = { $regex: escapeRegex(city.trim()), $options: 'i' };
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { title: regex },
        { city: regex },
        { area: regex },
        { address: regex },
        { nearbyLandmarks: regex },
        { description: regex },
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
        filter.price.$lte = Number(maxPrice);
      }
      if (Object.keys(filter.price).length === 0) {
        delete filter.price;
      }
    }

    // PG-specific filters
    if (gender && ['Boys', 'Girls', 'Co-ed'].includes(gender)) {
      filter['pgDetails.gender'] = gender;
    }

    if (roomType && ['Single', 'Double', 'Triple'].includes(roomType)) {
      filter['pgDetails.roomTypes.type'] = roomType;
    }

    if (amenities && amenities.trim()) {
      const amenityList = amenities
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);
      if (amenityList.length > 0) {
        filter['pgDetails.amenities'] = { $all: amenityList };
      }
    }

    // Tiffin-specific filters
    if (mealType && ['Veg', 'Non-Veg', 'Jain'].includes(mealType)) {
      filter['tiffinDetails.mealTypes'] = mealType;
    }

    if (plan && ['Monthly', 'Weekly', 'Trial'].includes(plan)) {
      filter['tiffinDetails.plans.name'] = plan;
    }

    if (deliveryMode && ['Delivery', 'Dine-in', 'Both'].includes(deliveryMode)) {
      if (deliveryMode === 'Delivery') {
        filter['tiffinDetails.deliveryMode'] = { $in: ['Delivery', 'Both'] };
      } else if (deliveryMode === 'Dine-in') {
        filter['tiffinDetails.deliveryMode'] = { $in: ['Dine-in', 'Both'] };
      } else {
        filter['tiffinDetails.deliveryMode'] = 'Both';
      }
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') {
      sortOption = { price: 1, averageRating: -1 };
    } else if (sort === 'rating_desc') {
      sortOption = { averageRating: -1, verifiedReviewsCount: -1, createdAt: -1 };
    } else if (sort === 'verified_desc') {
      sortOption = { verifiedReviewsCount: -1, averageRating: -1, createdAt: -1 };
    }

    const listings = await Listing.find(filter)
      .populate('owner', 'name phone email')
      .sort(sortOption);

    res.json({
      count: listings.length,
      listings,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/listings/:id
const getListingById = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).populate(
      'owner',
      'name email phone city'
    );
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    const isVerifiedStay = req.user
      ? req.user.verifiedListings?.some((id) => id.toString() === listing._id.toString())
      : false;

    res.json({
      listing,
      isVerifiedStay,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/listings/owner/mine
const getOwnerListings = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { owner: req.user._id };
    const listings = await Listing.find(query).sort({ createdAt: -1 });
    res.json(listings);
  } catch (error) {
    next(error);
  }
};

const CITY_COORDINATES = {
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  pune: { lat: 18.5204, lng: 73.8567 },
  delhi: { lat: 28.6139, lng: 77.209 },
  hyderabad: { lat: 17.385, lng: 78.4867 },
  mumbai: { lat: 19.076, lng: 72.8777 },
};

const resolveCoordinates = (coords, city) => {
  if (
    coords &&
    coords.lat !== undefined &&
    coords.lng !== undefined &&
    coords.lat !== '' &&
    coords.lng !== '' &&
    !Number.isNaN(Number(coords.lat)) &&
    !Number.isNaN(Number(coords.lng))
  ) {
    return { lat: Number(coords.lat), lng: Number(coords.lng) };
  }
  const base = CITY_COORDINATES[(city || '').trim().toLowerCase()] || CITY_COORDINATES.bengaluru;
  const jitter = () => (Math.random() - 0.5) * 0.02;
  return {
    lat: Number((base.lat + jitter()).toFixed(4)),
    lng: Number((base.lng + jitter()).toFixed(4)),
  };
};

// POST /api/listings
const createListing = async (req, res, next) => {
  try {
    const data = { ...req.body, owner: req.user._id };

    if (!['pg', 'tiffin'].includes(data.listingType)) {
      return res.status(400).json({ message: 'listingType must be pg or tiffin' });
    }

    data.coordinates = resolveCoordinates(data.coordinates, data.city);
    data.moderationStatus = req.user.role === 'admin' ? 'approved' : 'pending';

    if (data.listingType === 'pg' && data.pgDetails?.roomTypes?.length > 0 && !data.price) {
      data.price = Math.min(...data.pgDetails.roomTypes.map((r) => Number(r.rent) || 0));
    }

    if (data.listingType === 'tiffin' && data.tiffinDetails?.plans?.length > 0 && !data.price) {
      const monthly = data.tiffinDetails.plans.find((p) => p.name === 'Monthly');
      data.price = monthly
        ? Number(monthly.price)
        : Math.min(...data.tiffinDetails.plans.map((p) => Number(p.price) || 0));
    }

    const listing = await Listing.create(data);
    res.status(201).json(listing);
  } catch (error) {
    next(error);
  }
};

// PUT /api/listings/:id
const updateListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    if (
      listing.owner.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to update this listing' });
    }

    const updatableFields = [
      'title',
      'description',
      'photos',
      'address',
      'area',
      'city',
      'coordinates',
      'nearbyLandmarks',
      'houseRules',
      'contactPhone',
      'isAvailable',
      'price',
      'securityDeposit',
      'pgDetails',
      'tiffinDetails',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        listing[field] = req.body[field];
      }
    });

    const updated = await listing.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/listings/:id
const deleteListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    if (
      listing.owner.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }

    await Review.deleteMany({ listing: listing._id });
    await Inquiry.deleteMany({ listing: listing._id });
    await listing.deleteOne();

    res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getListings,
  getListingById,
  getOwnerListings,
  createListing,
  updateListing,
  deleteListing,
};
