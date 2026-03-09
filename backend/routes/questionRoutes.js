const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');
const { authenticate } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

router.get('/', authenticate, questionController.getQuestions);
router.get('/count', authenticate, questionController.getQuestionPoolCount);
router.get('/banks', authenticate, questionController.getQuestionBanks);
router.get('/:id', authenticate, questionController.getQuestion);
router.post('/generate', authenticate, questionController.generateQuestion);
router.post('/generate-resume', authenticate, questionController.generateResumeQuestions);
router.post('/', authenticate, adminOnly, questionController.createQuestion);
router.put('/:id', authenticate, adminOnly, questionController.updateQuestion);
router.delete('/:id', authenticate, adminOnly, questionController.deleteQuestion);
router.post('/banks', authenticate, adminOnly, questionController.createQuestionBank);

module.exports = router;
