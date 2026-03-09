const express = require('express');
const router = express.Router();
const responseController = require('../controllers/responseController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', authenticate, responseController.getUserResponses);
router.get('/session/:sessionId', authenticate, responseController.getSessionResponses);
router.get('/session/:sessionId/analytics', authenticate, responseController.getSessionResponseAnalytics);
router.get('/:id', authenticate, responseController.getResponse);

module.exports = router;
