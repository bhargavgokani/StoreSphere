const express = require("express");
const router = express.Router();
const {
  adminLogin,
  adminLogout,
  getAdminMe,
  getAdminStats,
  getAdminStores,
  getAdminOrders,
} = require("../controllers/adminController");
const protectAdmin = require("../middleware/adminAuth");

router.post("/login", adminLogin);
router.post("/logout", adminLogout);
router.get("/me", protectAdmin, getAdminMe);
router.get("/stats", protectAdmin, getAdminStats);
router.get("/stores", protectAdmin, getAdminStores);
router.get("/orders", protectAdmin, getAdminOrders);

module.exports = router;
