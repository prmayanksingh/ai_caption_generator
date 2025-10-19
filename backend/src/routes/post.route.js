const express = require("express");
const multer = require("multer");
const {
  postController,
  profileController,
  getCaption,
} = require("../controller/post.controller");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.single("image"), postController);
router.get("/profile", profileController);
router.post("/caption",upload.single("image"), getCaption);

module.exports = router;
