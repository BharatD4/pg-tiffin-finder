const Review = require('../models/Review');
const Listing = require('../models/Listing');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { recalculateListingRatings } = require('../utils/listingStats');

// GET /api/reviews/listing/:listingId
const getListingReviews = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const { verifiedOnly, sort } = req.query;

    const filter = { listing: listingId };
    if (verifiedOnly === 'true') {
      filter.verificationStatus = 'verified';
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'helpful') {
      sortOption = { helpfulCount: -1, createdAt: -1 };
    } else if (sort === 'verified_first') {
      // Verified first then helpful
      sortOption = { verificationStatus: -1, helpfulCount: -1, createdAt: -1 };
    }

    const reviews = await Review.find(filter)
      .populate('user', 'name city role')
      .populate('verifiedBy', 'name role')
      .sort(sortOption);

    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

// GET /api/reviews/my
const getMyReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ user: req.user._id })
      .populate('listing', 'title listingType city area photos')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

// GET /api/reviews/pending-verifications
const getPendingVerifications = async (req, res, next) => {
  try {
    let listingFilter = {};
    if (req.user.role !== 'admin') {
      const ownerListings = await Listing.find({ owner: req.user._id }).select('_id');
      const ids = ownerListings.map((l) => l._id);
      listingFilter = { listing: { $in: ids } };
    }

    const reviews = await Review.find({
      ...listingFilter,
      verificationStatus: 'pending',
    })
      .populate('listing', 'title listingType city area')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

// POST /api/reviews
const createOrUpdateReview = async (req, res, next) => {
  try {
    const { listingId, ratings, title, comment, photos, bookingId, receiptUrl } = req.body;

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    if (!ratings) {
      return res.status(400).json({ message: 'Rating breakdown is required' });
    }

    const cleanRatings = {
      cleanliness: Number(ratings.cleanliness),
      foodQuality: Number(ratings.foodQuality),
      safety: Number(ratings.safety),
      ownerBehavior: Number(ratings.ownerBehavior),
      valueForMoney: Number(ratings.valueForMoney),
    };

    const ratingVals = Object.values(cleanRatings);
    if (ratingVals.some((v) => Number.isNaN(v) || v < 1 || v > 5)) {
      return res
        .status(400)
        .json({ message: 'All 5 sub-ratings must be between 1 and 5' });
    }

    const overallRating =
      Math.round((ratingVals.reduce((a, b) => a + b, 0) / 5) * 10) / 10;

    const isOwnerConfirmed = req.user.verifiedListings?.some(
      (id) => id.toString() === listingId.toString()
    );

    let review = await Review.findOne({ listing: listingId, user: req.user._id });
    const hasProof = Boolean((bookingId && bookingId.trim()) || (receiptUrl && receiptUrl.trim()));

    if (review) {
      review.ratings = cleanRatings;
      review.overallRating = overallRating;
      review.title = title;
      review.comment = comment;
      if (Array.isArray(photos)) review.photos = photos;

      if (review.verificationStatus !== 'verified') {
        if (isOwnerConfirmed) {
          review.verificationStatus = 'verified';
          review.verifiedAt = new Date();
        } else if (hasProof) {
          review.verificationStatus = 'pending';
          review.verificationProof = {
            bookingId: bookingId?.trim() || review.verificationProof?.bookingId || '',
            receiptUrl: receiptUrl?.trim() || review.verificationProof?.receiptUrl || '',
            submittedAt: new Date(),
            rejectionReason: '',
          };
        }
      }
      await review.save();
    } else {
      let verificationStatus = 'unverified';
      let verifiedAt;
      if (isOwnerConfirmed) {
        verificationStatus = 'verified';
        verifiedAt = new Date();
      } else if (hasProof) {
        verificationStatus = 'pending';
      }

      review = await Review.create({
        listing: listingId,
        user: req.user._id,
        listingType: listing.listingType,
        ratings: cleanRatings,
        overallRating,
        title,
        comment,
        photos: Array.isArray(photos) ? photos : [],
        verificationStatus,
        verificationProof: hasProof
          ? {
              bookingId: bookingId?.trim() || '',
              receiptUrl: receiptUrl?.trim() || '',
              submittedAt: new Date(),
            }
          : undefined,
        verifiedAt,
      });
    }

    await recalculateListingRatings(listingId);

    const populated = await Review.findById(review._id)
      .populate('user', 'name city role')
      .populate('listing', 'title listingType');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/reviews/:id/proof
const submitVerificationProof = async (req, res, next) => {
  try {
    const { bookingId, receiptUrl } = req.body;
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this review' });
    }

    if (review.verificationStatus === 'verified') {
      return res.status(400).json({ message: 'Review is already verified' });
    }

    if (!bookingId?.trim() && !receiptUrl?.trim()) {
      return res
        .status(400)
        .json({ message: 'Provide a booking ID or rent/subscription receipt' });
    }

    review.verificationStatus = 'pending';
    review.verificationProof = {
      bookingId: bookingId?.trim() || '',
      receiptUrl: receiptUrl?.trim() || '',
      submittedAt: new Date(),
      rejectionReason: '',
    };

    await review.save();
    res.json(review);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/reviews/:id/verify
const verifyReview = async (req, res, next) => {
  try {
    const { decision, rejectionReason } = req.body;
    if (!['verified', 'rejected'].includes(decision)) {
      return res
        .status(400)
        .json({ message: 'decision must be "verified" or "rejected"' });
    }

    const review = await Review.findById(req.params.id).populate('listing');
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const listingOwnerId = review.listing?.owner?.toString();
    if (listingOwnerId !== req.user._id.toString() && req.user.role !== 'admin') {
      return res
        .status(403)
        .json({ message: 'Only the listing owner or admin can verify this review' });
    }

    review.verificationStatus = decision;
    if (decision === 'verified') {
      review.verifiedBy = req.user._id;
      review.verifiedAt = new Date();
      if (review.verificationProof) {
        review.verificationProof.rejectionReason = '';
      }
      await User.findByIdAndUpdate(review.user, {
        $addToSet: { verifiedListings: review.listing._id },
      });
    } else {
      review.verificationProof = {
        ...(review.verificationProof || {}),
        rejectionReason: rejectionReason || 'Proof could not be matched with records',
      };
    }

    await review.save();
    await recalculateListingRatings(review.listing._id);

    const updated = await Review.findById(review._id)
      .populate('listing', 'title listingType city area')
      .populate('user', 'name email phone');

    await Notification.create({
      user: review.user,
      type: decision === 'verified' ? 'review_verified' : 'review_rejected',
      title:
        decision === 'verified'
          ? 'Review Verified!'
          : 'Review Verification Rejected',
      message:
        decision === 'verified'
          ? `Your review for "${review.listing?.title}" is now marked with a Verified badge.`
          : `Your verification proof for "${review.listing?.title}" was rejected.${
              rejectionReason ? ` Reason: ${rejectionReason}` : ''
            }`,
      link: `/listings/${review.listing?._id}`,
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// POST /api/reviews/:id/helpful
const toggleHelpfulVote = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const userIdStr = req.user._id.toString();
    const alreadyVoted = review.helpfulVotes.some((id) => id.toString() === userIdStr);

    if (alreadyVoted) {
      review.helpfulVotes = review.helpfulVotes.filter(
        (id) => id.toString() !== userIdStr
      );
    } else {
      review.helpfulVotes.push(req.user._id);
    }

    review.helpfulCount = review.helpfulVotes.length;
    await review.save();

    res.json({
      helpful: !alreadyVoted,
      helpfulCount: review.helpfulCount,
      helpfulVotes: review.helpfulVotes,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getListingReviews,
  getMyReviews,
  getPendingVerifications,
  createOrUpdateReview,
  submitVerificationProof,
  verifyReview,
  toggleHelpfulVote,
};
