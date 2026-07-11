const Store = require("../models/Store");

const createStore = async (req, res) => {
  try {
    const { name, slug, logo, primaryColor, tagline } = req.body;

    if (!name || !slug) {
      return res.status(400).json({ message: "Store name and slug are required" });
    }

    const existingStore = await Store.findOne({ ownerId: req.userId });
    if (existingStore) {
      return res.status(400).json({ message: "You already have a store" });
    }

    const slugTaken = await Store.findOne({ slug });
    if (slugTaken) {
      return res.status(400).json({ message: "Slug is already taken" });
    }

    const store = await Store.create({
      ownerId: req.userId,
      name,
      slug,
      logo,
      primaryColor,
      tagline,
    });

    res.status(201).json({ store });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

const getMyStore = async (req, res) => {
  try {
    const store = await Store.findOne({ ownerId: req.userId });
    res.json({ store: store || null });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

module.exports = { createStore, getMyStore };
