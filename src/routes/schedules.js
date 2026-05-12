const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/schedulesController");
const auth = require("../middleware/auth");

router.get("/package/:packageId", ctrl.getByPackage);
router.get("/admin/all", auth, ctrl.adminGetAll);
router.post("/", auth, ctrl.create);
router.put("/:id", auth, ctrl.update);
router.delete("/:id", auth, ctrl.delete);

module.exports = router;
