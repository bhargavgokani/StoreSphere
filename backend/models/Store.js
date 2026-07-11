const mongoose = require("mongoose");

const storeSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    logo: { type: String, default: "" },
    primaryColor: { type: String, default: "#000000" },
    tagline: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Store", storeSchema);
