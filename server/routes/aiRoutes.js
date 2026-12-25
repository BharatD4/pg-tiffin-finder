const express = require('express');
const router = express.Router();
const {
  smartSearch,
  getReviewSummary,
  chatAssistant,
} = require('../controllers/aiController');

router.post('/smart-search', smartSearch);
router.get('/review-summary/:listingId', getReviewSummary);
router.post('/chat', chatAssistant);

module.exports = router;
