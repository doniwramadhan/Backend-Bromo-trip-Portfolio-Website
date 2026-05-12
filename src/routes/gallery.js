// ── gallery.js ────────────────────────────────────────────────
const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/galleryController");
const auth = require("../middleware/auth");
const { uploadGallery } = require("../middleware/cloudinaryUpload");

router.get("/", ctrl.getAll);
router.get("/admin/all", auth, ctrl.adminGetAll);
router.post("/", auth, uploadGallery.single("photo"), ctrl.upload);
router.patch("/:id/toggle", auth, ctrl.toggleActive);
router.delete("/:id", auth, ctrl.delete);

module.exports = router;
