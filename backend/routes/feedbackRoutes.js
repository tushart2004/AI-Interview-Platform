const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/session/:sessionId', authenticate, feedbackController.getSessionFeedback);
router.get('/', authenticate, feedbackController.getUserFeedbacks);
router.get('/improvement-plan', authenticate, feedbackController.getImprovementPlan);

module.exports = router;
