const User = require('../models/User');
const Listing = require('../models/Listing');
const Review = require('../models/Review');
const Inquiry = require('../models/Inquiry');
const Notification = require('../models/Notification');

// GET /api/admin/overview
const getAdminOverview = async (req, res, next) => {
  try {
    const [
      totalUsers,
      studentCount,
      ownerCount,
      totalListings,
      activeListings,
      pgCount,
      tiffinCount,
      pendingModerationCount,
      flaggedListingsCount,
      totalReviews,
      verifiedReviews,
      pendingVerifications,
      totalInquiries,
      listings,
      pendingReviews,
      pendingInquiries,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'owner' }),
      Listing.countDocuments(),
      Listing.countDocuments({ isAvailable: true, moderationStatus: { $ne: 'flagged' } }),
      Listing.countDocuments({ listingType: 'pg' }),
      Listing.countDocuments({ listingType: 'tiffin' }),
      Listing.countDocuments({ moderationStatus: 'pending' }),
      Listing.countDocuments({ moderationStatus: 'flagged' }),
      Review.countDocuments(),
      Review.countDocuments({ verificationStatus: 'verified' }),
      Review.countDocuments({ verificationStatus: 'pending' }),
      Inquiry.countDocuments(),
      Listing.find()
        .populate('owner', 'name email phone')
        .sort({ moderationStatus: -1, createdAt: -1 }),
      Review.find({ verificationStatus: 'pending' })
        .populate('listing', 'title listingType city area')
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 }),
      Inquiry.find({ stayVerified: false })
        .populate('listing', 'title listingType city area')
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 })
        .limit(20),
    ]);

    res.json({
      stats: {
        totalUsers,
        studentCount,
        ownerCount,
        totalListings,
        activeListings,
        pgCount,
        tiffinCount,
        pendingModerationCount,
        flaggedListingsCount,
        totalReviews,
        verifiedReviews,
        pendingVerifications,
        totalInquiries,
      },
      listings,
      pendingReviews,
      pendingInquiries,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/listings/:id/moderate
const moderateListing = async (req, res, next) => {
  try {
    const { moderationStatus, moderationNote } = req.body;
    if (!['approved', 'flagged', 'pending'].includes(moderationStatus)) {
      return res
        .status(400)
        .json({ message: 'moderationStatus must be approved, flagged, or pending' });
    }

    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    listing.moderationStatus = moderationStatus;
    if (moderationNote !== undefined) {
      listing.moderationNote = moderationNote;
    }
    await listing.save();

    await Notification.create({
      user: listing.owner,
      type: 'listing_moderated',
      title:
        moderationStatus === 'approved'
          ? `Listing Approved: ${listing.title}`
          : moderationStatus === 'flagged'
          ? `Listing Flagged: ${listing.title}`
          : `Listing Marked Pending: ${listing.title}`,
      message:
        moderationStatus === 'approved'
          ? `Your listing "${listing.title}" has been approved by an administrator.`
          : `Your listing "${listing.title}" was flagged by moderation.${
              moderationNote ? ` Note: ${moderationNote}` : ''
            }`,
      link: '/owner-dashboard',
    });

    const populated = await Listing.findById(listing._id).populate(
      'owner',
      'name email phone'
    );
    res.json(populated);
  } catch (error) {
    next(error);
  }
};

module.exports = { getAdminOverview, moderateListing };
