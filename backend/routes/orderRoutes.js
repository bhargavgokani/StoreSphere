const express = require("express");
const router = express.Router();
const { getOwnerOrders } = require("../controllers/orderController");
const protect = require("../middleware/auth");

router.get("/", protect, getOwnerOrders);

module.exports = router;
