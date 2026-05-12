const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/packagesController");
const auth = require("../middleware/auth");
const { uploadPackage } = require("../middleware/cloudinaryUpload");

// Public
router.get("/", ctrl.getAll);
router.get("/:slug", ctrl.getOne);

// Admin
router.get("/admin/all", auth, ctrl.adminGetAll);
router.post("/", auth, uploadPackage.single("coverImage"), ctrl.create);
router.put("/:id", auth, uploadPackage.single("coverImage"), ctrl.update);
router.patch("/:id/toggle", auth, ctrl.toggleActive);
router.delete("/:id", auth, ctrl.delete);

module.exports = router;
