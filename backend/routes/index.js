const express = require("express");
const router = express.Router();

router.use("/auth", require("./authRoutes"));
router.use("/stores", require("./storeRoutes"));
router.use("/products", require("./productRoutes"));
router.use("/public", require("./publicRoutes"));
router.use("/orders", require("./orderRoutes"));
router.use("/dashboard", require("./dashboardRoutes"));
router.use("/admin", require("./adminRoutes"));

router.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

module.exports = router;
