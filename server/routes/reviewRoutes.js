const express = require('express');
const router = express.Router();
const {
  getListingReviews,
  getMyReviews,
  getPendingVerifications,
  createOrUpdateReview,
  submitVerificationProof,
  verifyReview,
  toggleHelpfulVote,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/listing/:listingId', getListingReviews);
router.get('/my', protect, getMyReviews);
router.get(
  '/pending-verifications',
  protect,
  authorize('owner', 'admin'),
  getPendingVerifications
);
router.post('/', protect, createOrUpdateReview);
router.patch('/:id/proof', protect, submitVerificationProof);
router.patch('/:id/verify', protect, authorize('owner', 'admin'), verifyReview);
router.post('/:id/helpful', protect, toggleHelpfulVote);

module.exports = router;
