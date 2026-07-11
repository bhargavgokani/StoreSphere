const express = require("express");
const router = express.Router();
const { getStoreBySlug, getStoreProducts } = require("../controllers/publicController");
const { createOrder } = require("../controllers/orderController");

router.get("/:slug", getStoreBySlug);
router.get("/:slug/products", getStoreProducts);
router.post("/:slug/checkout", createOrder);

module.exports = router;
