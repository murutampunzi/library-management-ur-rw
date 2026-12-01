const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE, 10) || 5242880; // 5MB
const ALLOWED_TYPES = (process.env.ALLOWED_IMAGE_TYPES || 'image/jpeg,image/png,image/webp').split(',');

// Ensure upload directories exist
const subDirs = ['covers', 'members', 'temp'];
subDirs.forEach((dir) => {
  const fullPath = path.join(UPLOAD_DIR, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, 'upload-' + uniqueSuffix + ext);
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mimeOk = ALLOWED_TYPES.includes(file.mimetype);
  const extOk = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
  if (mimeOk && extOk) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, and WEBP images are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
});

/** Single file upload - field name 'image' */
const uploadSingle = upload.single('image');

/** Wrapper to convert multer callback errors into express errors */
function handleUpload(req, res, next) {
  uploadSingle(req, res, function (err) {
    if (err) {
      err.statusCode = 400;
      return next(err);
    }
    if (!req.file) {
      const err = new Error('No file uploaded.');
      err.statusCode = 400;
      return next(err);
    }
    // Provide a public URL for the uploaded file
    req.uploadedFileUrl = '/uploads/' + req.file.filename;
    req.uploadedFilePath = req.file.path;
    next();
  });
}

module.exports = { handleUpload, upload, UPLOAD_DIR };
