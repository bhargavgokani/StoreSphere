const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: "" },
    stock: { type: Number, required: true, min: 0, default: 0 },
    category: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
