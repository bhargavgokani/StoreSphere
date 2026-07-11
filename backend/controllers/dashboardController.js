const Store = require("../models/Store");
const Product = require("../models/Product");
const Order = require("../models/Order");

const getOwnerStats = async (req, res) => {
  try {
    const store = await Store.findOne({ ownerId: req.userId });
    if (!store) {
      return res.status(400).json({ message: "You need to create a store first" });
    }

    const totalProducts = await Product.countDocuments({ storeId: store._id });
    const orders = await Order.find({ storeId: store._id });
    const totalOrders = orders.length;
    const totalRevenue = orders
      .filter((order) => order.status === "completed")
      .reduce((sum, order) => sum + order.total, 0);

    res.json({ totalProducts, totalOrders, totalRevenue });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

module.exports = { getOwnerStats };
