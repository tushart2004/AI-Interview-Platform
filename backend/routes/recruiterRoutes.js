const express = require('express');
const router = express.Router();
const recruiterController = require('../controllers/recruiterController');
const { authenticate } = require('../middleware/authMiddleware');
const { recruiterAccess } = require('../middleware/roleMiddleware');

router.get('/candidates', authenticate, recruiterAccess, recruiterController.getCandidates);
router.get('/candidates/:candidateId', authenticate, recruiterAccess, recruiterController.getCandidateAnalytics);
router.post('/candidates/compare', authenticate, recruiterAccess, recruiterController.compareCandidates);
router.get('/sessions/:sessionId', authenticate, recruiterAccess, recruiterController.reviewSession);

module.exports = router;
