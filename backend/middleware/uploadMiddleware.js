const multer = require('multer');
const path = require('path');
const { FILE_UPLOAD } = require('../config/constants');

/**
 * Resume upload configuration
 */
const resumeStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/resumes/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `resume-${req.userId}-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const resumeFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (FILE_UPLOAD.ALLOWED_RESUME_TYPES.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Allowed: ${FILE_UPLOAD.ALLOWED_RESUME_TYPES.join(', ')}`), false);
  }
};

const uploadResume = multer({
  storage: resumeStorage,
  fileFilter: resumeFilter,
  limits: { fileSize: FILE_UPLOAD.MAX_RESUME_SIZE },
});

/**
 * Profile image upload configuration
 */
const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/profiles/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `profile-${req.userId}-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const uploadProfileImage = multer({
  storage: imageStorage,
  fileFilter: imageFilter,
  limits: { fileSize: FILE_UPLOAD.MAX_PROFILE_IMAGE_SIZE },
});

module.exports = { uploadResume, uploadProfileImage };
