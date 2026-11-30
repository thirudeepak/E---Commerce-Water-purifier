import multer from 'multer';

// Use memory storage for direct Cloudinary stream uploading
const storage = multer.memoryStorage();

// Allowed image MIME types
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

// File filter validator
function fileFilter(req, file, cb) {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype}. Only JPEG, PNG, and WebP images are allowed.`), false);
  }
}

// 5 MB limit per file
const limits = {
  fileSize: 5 * 1024 * 1024
};

const upload = multer({
  storage,
  fileFilter,
  limits
});

export const uploadSingle = (fieldName = 'image') => upload.single(fieldName);
export const uploadMultiple = (fieldName = 'images', maxCount = 5) => upload.array(fieldName, maxCount);
