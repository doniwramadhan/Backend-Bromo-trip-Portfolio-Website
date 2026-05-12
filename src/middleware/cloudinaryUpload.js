const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");
const path = require("path");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function fileFilter(req, file, cb) {
  const allowed = /jpeg|jpg|png|webp/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) cb(null, true);
  else cb(new Error("Only image files (jpg, png, webp) are allowed"));
}

// Gallery upload
const galleryStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "bromo-trip/gallery",
    resource_type: "auto",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    quality: "auto",
  },
});

// Package upload
const packageStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "bromo-trip/packages",
    resource_type: "auto",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    quality: "auto",
  },
});

const options = { fileFilter, limits: { fileSize: 5 * 1024 * 1024 } }; // 5MB

module.exports = {
  uploadGallery: multer({ storage: galleryStorage, ...options }),
  uploadPackage: multer({ storage: packageStorage, ...options }),
  cloudinary,
};
