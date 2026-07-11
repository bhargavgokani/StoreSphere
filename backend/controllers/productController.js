const Product = require("../models/Product");
const Store = require("../models/Store");

const getOwnerStore = async (userId) => {
  return Store.findOne({ ownerId: userId });
};

const validateProductInput = ({ name, price, stock }) => {
  if (!name) return "Product name is required";
  if (price === undefined || price === null || price < 0) {
    return "Price must be a number greater than or equal to 0";
  }
  if (stock === undefined || stock === null || stock < 0) {
    return "Stock must be a number greater than or equal to 0";
  }
  return null;
};

const createProduct = async (req, res) => {
  try {
    const store = await getOwnerStore(req.userId);
    if (!store) {
      return res.status(400).json({ message: "You need to create a store first" });
    }

    const { name, description, price, image, stock, category } = req.body;
    const error = validateProductInput({ name, price, stock });
    if (error) {
      return res.status(400).json({ message: error });
    }

    const product = await Product.create({
      storeId: store._id,
      name,
      description,
      price,
      image,
      stock,
      category,
    });

    res.status(201).json({ product });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

const getProducts = async (req, res) => {
  try {
    const store = await getOwnerStore(req.userId);
    if (!store) {
      return res.status(400).json({ message: "You need to create a store first" });
    }

    const products = await Product.find({ storeId: store._id }).sort({ createdAt: -1 });
    res.json({ products });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

const getProduct = async (req, res) => {
  try {
    const store = await getOwnerStore(req.userId);
    if (!store) {
      return res.status(400).json({ message: "You need to create a store first" });
    }

    const product = await Product.findOne({ _id: req.params.id, storeId: store._id });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const store = await getOwnerStore(req.userId);
    if (!store) {
      return res.status(400).json({ message: "You need to create a store first" });
    }

    const product = await Product.findOne({ _id: req.params.id, storeId: store._id });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const { name, description, price, image, stock, category } = req.body;
    const error = validateProductInput({
      name: name ?? product.name,
      price: price ?? product.price,
      stock: stock ?? product.stock,
    });
    if (error) {
      return res.status(400).json({ message: error });
    }

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (image !== undefined) product.image = image;
    if (stock !== undefined) product.stock = stock;
    if (category !== undefined) product.category = category;

    await product.save();

    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const store = await getOwnerStore(req.userId);
    if (!store) {
      return res.status(400).json({ message: "You need to create a store first" });
    }

    const product = await Product.findOneAndDelete({ _id: req.params.id, storeId: store._id });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

module.exports = { createProduct, getProducts, getProduct, updateProduct, deleteProduct };
