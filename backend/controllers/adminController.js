const jwt = require("jsonwebtoken");
const Store = require("../models/Store");
const Product = require("../models/Product");
const Order = require("../models/Order");

const adminLogin = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD) {
    return res.status(400).json({ message: "Invalid admin credentials" });
  }

  const token = jwt.sign({ role: "admin", email }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  const isProduction = process.env.NODE_ENV === "production";
  const cookieDomain = process.env.COOKIE_DOMAIN || undefined;

  res.cookie("admin_token", token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    domain: cookieDomain,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({ admin: { email } });
};

const adminLogout = (req, res) => {
  res.clearCookie("admin_token");
  res.json({ message: "Logged out" });
};

const getAdminMe = (req, res) => {
  res.json({ admin: { email: process.env.ADMIN_EMAIL } });
};

const getAdminStats = async (req, res) => {
  try {
    const totalStores = await Store.countDocuments();
    const totalProducts = await Product.countDocuments();
    const orders = await Order.find();
    const totalOrders = orders.length;
    const totalRevenue = orders
      .filter((order) => order.status === "completed")
      .reduce((sum, order) => sum + order.total, 0);

    res.json({ totalStores, totalProducts, totalOrders, totalRevenue });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

const getAdminStores = async (req, res) => {
  try {
    const stores = await Store.find().populate("ownerId", "name email").sort({ createdAt: -1 });

    const storesWithCounts = await Promise.all(
      stores.map(async (store) => {
        const productsCount = await Product.countDocuments({ storeId: store._id });
        const ordersCount = await Order.countDocuments({ storeId: store._id });
        return {
          _id: store._id,
          name: store.name,
          slug: store.slug,
          owner: store.ownerId,
          productsCount,
          ordersCount,
        };
      })
    );

    res.json({ stores: storesWithCounts });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

const getAdminOrders = async (req, res) => {
  try {
    const filter = {};
    if (req.query.storeId) {
      filter.storeId = req.query.storeId;
    }

    const orders = await Order.find(filter)
      .populate("storeId", "name slug")
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

module.exports = {
  adminLogin,
  adminLogout,
  getAdminMe,
  getAdminStats,
  getAdminStores,
  getAdminOrders,
};
