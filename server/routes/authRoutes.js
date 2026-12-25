const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  toggleBookmark,
  getBookmarks,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/bookmarks', protect, getBookmarks);
router.post('/bookmarks/:listingId', protect, toggleBookmark);

module.exports = router;
