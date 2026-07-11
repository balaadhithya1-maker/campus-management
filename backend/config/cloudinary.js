import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Check if Cloudinary credentials are set
const isCloudinaryConfigured = 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_SECRET;

let storage;

if (isCloudinaryConfigured) {
  // If we wanted to import cloudinary dynamically or configure it
  // For standard compatibility without crash if cloudinary npm package isn't installed
  // we can use standard local storage as standard backend, and allow extensions.
  // Since we want this to run cleanly with standard Multer first, let's configure Multer local storage.
  console.log('Cloudinary settings detected, but defaulting to local server storage for instant local execution.');
}

// Local storage configuration
const uploadDir = './public/uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const filetypes = /jpeg|jpg|png|webp/;
  const mimetype = filetypes.test(file.mimetype);
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

  if (mimetype && extname) {
    return cb(null, true);
  }
  cb(new Error('Only images (.jpg, .jpeg, .png, .webp) are allowed!'));
};

export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

export const getFileUrl = (req, file) => {
  if (!file) return '';
  // Return server URL path
  const host = req.get('host');
  const protocol = req.protocol;
  // Convert standard Windows paths to web paths
  const relativePath = file.path.replace(/\\/g, '/').replace('public/', '');
  return `${protocol}://${host}/${relativePath}`;
};
