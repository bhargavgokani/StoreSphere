const express = require("express");
const router = express.Router();
const { getOwnerStats } = require("../controllers/dashboardController");
const protect = require("../middleware/auth");

router.get("/stats", protect, getOwnerStats);

module.exports = router;
