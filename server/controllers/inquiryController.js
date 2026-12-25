const Inquiry = require('../models/Inquiry');
const Listing = require('../models/Listing');
const User = require('../models/User');
const Review = require('../models/Review');
const Notification = require('../models/Notification');
const { recalculateListingRatings } = require('../utils/listingStats');

// POST /api/inquiries
const createInquiry = async (req, res, next) => {
  try {
    const {
      listingId,
      inquiryType,
      preferredDate,
      preferredRoomOrPlan,
      contactPhone,
      message,
    } = req.body;

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    if (!contactPhone?.trim() || !message?.trim()) {
      return res.status(400).json({ message: 'Contact phone and message are required' });
    }

    let parsedDate;
    if (preferredDate) {
      const d = new Date(preferredDate);
      if (Number.isNaN(d.getTime())) {
        return res.status(400).json({ message: 'Invalid preferred date' });
      }
      parsedDate = d;
    }

    const inquiry = await Inquiry.create({
      listing: listing._id,
      user: req.user._id,
      owner: listing.owner,
      inquiryType: inquiryType || (listing.listingType === 'tiffin' ? 'trial' : 'visit'),
      preferredDate: parsedDate,
      preferredRoomOrPlan: preferredRoomOrPlan || '',
      contactPhone: contactPhone.trim(),
      message: message.trim(),
    });

    const populated = await Inquiry.findById(inquiry._id).populate(
      'listing',
      'title listingType city area price photos'
    );

    await Notification.create({
      user: listing.owner,
      type: 'new_inquiry',
      title: `New ${inquiry.inquiryType} request`,
      message: `${req.user.name} sent a ${inquiry.inquiryType} request for "${listing.title}".`,
      link: '/owner-dashboard',
    });

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// GET /api/inquiries/my
const getMyInquiries = async (req, res, next) => {
  try {
    const inquiries = await Inquiry.find({ user: req.user._id })
      .populate('listing', 'title listingType city area price photos contactPhone')
      .populate('owner', 'name phone email')
      .sort({ createdAt: -1 });
    res.json(inquiries);
  } catch (error) {
    next(error);
  }
};

// GET /api/inquiries/owner
const getOwnerInquiries = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { owner: req.user._id };
    const inquiries = await Inquiry.find(query)
      .populate('listing', 'title listingType city area price')
      .populate('user', 'name email phone city')
      .sort({ createdAt: -1 });
    res.json(inquiries);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/inquiries/:id/status
const updateInquiryStatus = async (req, res, next) => {
  try {
    const { status, ownerNote } = req.body;
    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }

    if (
      inquiry.owner.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to update this inquiry' });
    }

    if (status) inquiry.status = status;
    if (ownerNote !== undefined) inquiry.ownerNote = ownerNote;

    await inquiry.save();

    const populated = await Inquiry.findById(inquiry._id)
      .populate('listing', 'title listingType city area price')
      .populate('user', 'name email phone city');

    if (status && status !== 'pending') {
      const isAccepted = ['accepted', 'scheduled', 'completed'].includes(status);
      const isRejected = ['rejected', 'cancelled'].includes(status);
      await Notification.create({
        user: inquiry.user,
        type: isAccepted
          ? 'inquiry_accepted'
          : isRejected
          ? 'inquiry_rejected'
          : 'inquiry_updated',
        title: isAccepted
          ? `Request ${status}: ${populated.listing?.title || 'Listing'}`
          : isRejected
          ? `Request ${status}: ${populated.listing?.title || 'Listing'}`
          : `Request updated (${status})`,
        message: `Your ${inquiry.inquiryType} request for "${
          populated.listing?.title || 'Listing'
        }" is now marked as ${status}.${ownerNote ? ` Note: ${ownerNote}` : ''}`,
        link: '/dashboard',
      });
    }

    res.json(populated);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/inquiries/:id/verify-stay
const verifyInquiryStay = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }

    if (
      inquiry.owner.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to verify this inquiry' });
    }

    const bookingRef =
      req.body?.bookingReference ||
      inquiry.bookingReference ||
      `VER-${Date.now().toString().slice(-6)}`;

    inquiry.stayVerified = true;
    inquiry.bookingReference = bookingRef;
    if (inquiry.status === 'pending' || inquiry.status === 'scheduled' || inquiry.status === 'contacted') {
      inquiry.status = 'completed';
    }
    await inquiry.save();

    // Add listing to student's verifiedListings
    await User.findByIdAndUpdate(inquiry.user, {
      $addToSet: { verifiedListings: inquiry.listing },
    });

    // Upgrade any existing review by this student on this listing to verified
    const existingReview = await Review.findOne({
      listing: inquiry.listing,
      user: inquiry.user,
    });

    if (existingReview && existingReview.verificationStatus !== 'verified') {
      existingReview.verificationStatus = 'verified';
      existingReview.verifiedBy = req.user._id;
      existingReview.verifiedAt = new Date();
      if (!existingReview.verificationProof?.bookingId) {
        existingReview.verificationProof = {
          ...(existingReview.verificationProof || {}),
          bookingId: bookingRef,
          submittedAt: existingReview.verificationProof?.submittedAt || new Date(),
        };
      }
      await existingReview.save();
      await recalculateListingRatings(inquiry.listing);
    }

    const populated = await Inquiry.findById(inquiry._id)
      .populate('listing', 'title listingType city area price')
      .populate('user', 'name email phone city');

    await Notification.create({
      user: inquiry.user,
      type: 'stay_verified',
      title: 'Stay / Subscription Verified!',
      message: `Your stay/subscription at "${
        populated.listing?.title || 'Listing'
      }" has been verified (Ref: ${bookingRef}). Your reviews now carry a Verified badge!`,
      link: `/listings/${inquiry.listing}`,
    });

    res.json({
      message: 'Tenant/Subscriber stay verified successfully',
      inquiry: populated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createInquiry,
  getMyInquiries,
  getOwnerInquiries,
  updateInquiryStatus,
  verifyInquiryStay,
};
