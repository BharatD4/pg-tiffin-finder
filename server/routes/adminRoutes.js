const express = require('express');
const router = express.Router();
const { getAdminOverview, moderateListing } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/overview', protect, authorize('admin'), getAdminOverview);
router.patch('/listings/:id/moderate', protect, authorize('admin'), moderateListing);

module.exports = router;
