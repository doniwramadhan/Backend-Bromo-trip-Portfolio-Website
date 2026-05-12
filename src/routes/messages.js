const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/messagesController");
const auth = require("../middleware/auth");

router.post("/", ctrl.create);
router.get("/", auth, ctrl.getAll);
router.patch("/:id/read", auth, ctrl.markRead);
router.delete("/:id", auth, ctrl.delete);

module.exports = router;
