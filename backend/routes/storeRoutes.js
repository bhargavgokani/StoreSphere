const express = require("express");
const router = express.Router();
const { createStore, getMyStore } = require("../controllers/storeController");
const protect = require("../middleware/auth");

router.post("/", protect, createStore);
router.get("/mine", protect, getMyStore);

module.exports = router;
