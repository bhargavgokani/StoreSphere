require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const routes = require("./routes");

const app = express();

connectDB();

const normalizeOrigin = (value) => value?.trim().replace(/\/+$/, "");
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  process.env.FRONTEND_URL,
  process.env.NEXT_PUBLIC_FRONTEND_URL,
  process.env.CORS_ORIGIN,
]
  .filter(Boolean)
  .map((origin) => normalizeOrigin(origin));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      const requestedOrigin = normalizeOrigin(origin);
      const isAllowed = allowedOrigins.some((allowedOrigin) => normalizeOrigin(allowedOrigin) === requestedOrigin);

      if (isAllowed) {
        callback(null, requestedOrigin);
        return;
      }

      callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);
app.use(express.json());
app.use(cookieParser());

app.use("/api", routes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
