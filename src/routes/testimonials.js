const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/testimonialsController");
const auth = require("../middleware/auth");

router.get("/", ctrl.getPublished);
router.post("/", ctrl.submit);
router.get("/admin/all", auth, ctrl.adminGetAll);
router.patch("/:id/toggle", auth, ctrl.togglePublish);
router.delete("/:id", auth, ctrl.delete);

module.exports = router;
