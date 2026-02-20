const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/authMiddleware');
const { uploadResume, uploadProfileImage } = require('../middleware/uploadMiddleware');

router.get('/profile', authenticate, userController.getProfile);
router.put('/profile', authenticate, userController.updateProfile);
router.post('/resume', authenticate, uploadResume.single('resume'), userController.uploadResume);
router.put('/skills', authenticate, userController.updateSkills);
router.get('/stats', authenticate, userController.getStats);
router.get('/history', authenticate, userController.getInterviewHistory);

module.exports = router;
