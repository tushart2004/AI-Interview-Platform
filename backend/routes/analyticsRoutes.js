const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/dashboard', authenticate, analyticsController.getDashboardAnalytics);
router.get('/improvements', authenticate, analyticsController.getImprovementSuggestions);
router.get('/peer-comparison', authenticate, analyticsController.getPeerComparison);

module.exports = router;
