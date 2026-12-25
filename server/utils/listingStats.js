const Review = require('../models/Review');
const Listing = require('../models/Listing');

const recalculateListingRatings = async (listingId) => {
  const reviews = await Review.find({ listing: listingId });

  if (reviews.length === 0) {
    await Listing.findByIdAndUpdate(listingId, {
      averageRating: 0,
      ratingBreakdown: {
        cleanliness: 0,
        foodQuality: 0,
        safety: 0,
        ownerBehavior: 0,
        valueForMoney: 0,
      },
      totalReviews: 0,
      verifiedReviewsCount: 0,
      $unset: { aiSummary: 1 },
    });
    return;
  }

  const total = reviews.length;
  const verifiedCount = reviews.filter((r) => r.verificationStatus === 'verified').length;

  const sums = reviews.reduce(
    (acc, r) => {
      acc.overall += r.overallRating || 0;
      acc.cleanliness += r.ratings?.cleanliness || 0;
      acc.foodQuality += r.ratings?.foodQuality || 0;
      acc.safety += r.ratings?.safety || 0;
      acc.ownerBehavior += r.ratings?.ownerBehavior || 0;
      acc.valueForMoney += r.ratings?.valueForMoney || 0;
      return acc;
    },
    {
      overall: 0,
      cleanliness: 0,
      foodQuality: 0,
      safety: 0,
      ownerBehavior: 0,
      valueForMoney: 0,
    }
  );

  const round1 = (val) => Math.round((val / total) * 10) / 10;

  await Listing.findByIdAndUpdate(listingId, {
    averageRating: round1(sums.overall),
    ratingBreakdown: {
      cleanliness: round1(sums.cleanliness),
      foodQuality: round1(sums.foodQuality),
      safety: round1(sums.safety),
      ownerBehavior: round1(sums.ownerBehavior),
      valueForMoney: round1(sums.valueForMoney),
    },
    totalReviews: total,
    verifiedReviewsCount: verifiedCount,
    $unset: { aiSummary: 1 },
  });
};

module.exports = { recalculateListingRatings };
