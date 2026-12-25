const express = require('express');
const router = express.Router();
const {
  createInquiry,
  getMyInquiries,
  getOwnerInquiries,
  updateInquiryStatus,
  verifyInquiryStay,
} = require('../controllers/inquiryController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, createInquiry);
router.get('/my', protect, getMyInquiries);
router.get('/owner', protect, authorize('owner', 'admin'), getOwnerInquiries);
router.patch('/:id/status', protect, authorize('owner', 'admin'), updateInquiryStatus);
router.patch('/:id/verify-stay', protect, authorize('owner', 'admin'), verifyInquiryStay);

module.exports = router;
