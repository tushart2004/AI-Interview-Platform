const express = require('express');
const router = express.Router();
const interviewController = require('../controllers/interviewController');
const { authenticate } = require('../middleware/authMiddleware');

router.post('/start', authenticate, interviewController.startSession);
router.post('/:sessionId/answer', authenticate, interviewController.submitAnswer);
router.post('/:sessionId/complete', authenticate, interviewController.completeSession);
router.get('/:sessionId', authenticate, interviewController.getSession);
router.put('/:sessionId/pause', authenticate, interviewController.pauseSession);
router.put('/:sessionId/resume', authenticate, interviewController.resumeSession);
router.put('/:sessionId/abandon', authenticate, interviewController.abandonSession);
router.get('/', authenticate, interviewController.getUserSessions);

module.exports = router;
