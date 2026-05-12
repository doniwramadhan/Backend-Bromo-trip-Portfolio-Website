const multer = require("multer");
const path = require("path");
const fs = require("fs");

function createStorage(folder) {
  const dest = path.join(__dirname, "../../uploads", folder);
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });

  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, dest),
    filename: (req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${unique}${ext}`);
    },
  });
}

function fileFilter(req, file, cb) {
  const allowed = /jpeg|jpg|png|webp/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) cb(null, true);
  else cb(new Error("Only image files (jpg, png, webp) are allowed"));
}

const options = { fileFilter, limits: { fileSize: 5 * 1024 * 1024 } }; // 5MB

module.exports = {
  uploadGallery: multer({ storage: createStorage("gallery"), ...options }),
  uploadPackage: multer({ storage: createStorage("packages"), ...options }),
};
