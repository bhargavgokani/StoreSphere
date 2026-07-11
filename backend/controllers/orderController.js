const Store = require("../models/Store");
const Product = require("../models/Product");
const Order = require("../models/Order");

const createOrder = async (req, res) => {
  try {
    const store = await Store.findOne({ slug: req.params.slug });
    if (!store) {
      return res.status(404).json({ message: "Store not found" });
    }

    const { customerName, customerEmail, items } = req.body;

    if (!customerName || !customerEmail) {
      return res.status(400).json({ message: "Customer name and email are required" });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const orderItems = [];
    let total = 0;

    for (const item of items) {
      if (!item.productId || !item.quantity || item.quantity < 1) {
        return res.status(400).json({ message: "Invalid item in cart" });
      }

      const product = await Product.findOne({ _id: item.productId, storeId: store._id });
      if (!product) {
        return res.status(400).json({ message: "One or more products are invalid" });
      }

      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });
      total += product.price * item.quantity;
    }

    const order = await Order.create({
      storeId: store._id,
      customerName,
      customerEmail,
      items: orderItems,
      total,
    });

    res.status(201).json({ order });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

const getOwnerOrders = async (req, res) => {
  try {
    const store = await Store.findOne({ ownerId: req.userId });
    if (!store) {
      return res.status(400).json({ message: "You need to create a store first" });
    }

    const orders = await Order.find({ storeId: store._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

module.exports = { createOrder, getOwnerOrders };
