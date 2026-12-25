const express = require('express');
const router = express.Router();
const {
  getListings,
  getListingById,
  getOwnerListings,
  createListing,
  updateListing,
  deleteListing,
} = require('../controllers/listingController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');

router.get('/', getListings);
router.get('/owner/mine', protect, authorize('owner', 'admin'), getOwnerListings);
router.get('/:id', optionalAuth, getListingById);
router.post('/', protect, authorize('owner', 'admin'), createListing);
router.put('/:id', protect, authorize('owner', 'admin'), updateListing);
router.delete('/:id', protect, authorize('owner', 'admin'), deleteListing);

module.exports = router;
