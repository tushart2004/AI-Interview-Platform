const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes
router.get('/', questionController.getQuestions);
router.get('/:id', questionController.getQuestion);

// Protected routes
router.post('/generate', authMiddleware, questionController.generateQuestion);
router.post('/', authMiddleware, questionController.createQuestion);
router.delete('/:id', authMiddleware, questionController.deleteQuestion);

module.exports = router;
