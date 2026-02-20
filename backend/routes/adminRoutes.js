const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

router.get('/stats', authenticate, adminOnly, adminController.getPlatformStats);
router.get('/users', authenticate, adminOnly, adminController.getUsers);
router.put('/users/:userId', authenticate, adminOnly, adminController.updateUser);
router.get('/question-banks', authenticate, adminOnly, adminController.getQuestionBanks);
router.get('/ai-config', authenticate, adminOnly, adminController.getAIConfig);

module.exports = router;
