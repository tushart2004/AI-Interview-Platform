const express = require('express');
const router = express.Router();
const responseController = require('../controllers/responseController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes are protected
router.post('/submit', authMiddleware, responseController.submitAnswer);
router.post('/evaluate/:responseId', authMiddleware, responseController.evaluateAnswer);
router.get('/user', authMiddleware, responseController.getUserResponses);
router.get('/:id', authMiddleware, responseController.getResponse);

module.exports = router;
