const mongoose = require("mongoose");
const dns = require("dns");

// Local resolver can fail on mongodb+srv DNS lookups in some environments
dns.setServers(["8.8.8.8", "1.1.1.1"]);

mongoose.set("bufferTimeoutMS", 30000);

const connectDB = async (retries = 3) => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 30000 });
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    if (retries > 0) {
      console.log(`Retrying MongoDB connection... (${retries} attempts left)`);
      setTimeout(() => connectDB(retries - 1), 3000);
    } else {
      process.exit(1);
    }
  }
};

module.exports = connectDB;
