// src/main.js

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

// Routes
import authRoutes from "./routes/auth.js";
import paymentRoutes from "./routes/payment.js";
import userRoutes from "./routes/users.js";
import adminRoutes from "./routes/admin.js";
import withdrawRoutes from "./routes/withdraw.js";
import dashboardRoutes from "./routes/dashboard.js";

// Cron
import { startDailyJob } from "./cron/dailyJob.js";

// Load env
dotenv.config();

const app = express();

// ========================
// ✅ MONGODB CONNECT (SAFE)
// ========================
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000
    });
    console.log("✅ MongoDB Connected");
  } catch (err) {
    console.error("❌ MongoDB Error:", err.message);
    process.exit(1); // 🔥 stop app if DB fail
  }
};

// ========================
// ✅ CORS
// ========================
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  process.env.CORS_ORIGIN
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("❌ CORS blocked: " + origin));
  },
  credentials: true
}));

// ========================
// ✅ MIDDLEWARE
// ========================
app.use(express.json());

// ========================
// ✅ ROUTES
// ========================
app.get("/", (req, res) => res.send("🚀 NSG Backend is LIVE"));
app.get("/health", (req, res) => res.json({ status: "OK" }));

app.use("/api/auth", authRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/withdraw", withdrawRoutes);
app.use("/api/dashboard", dashboardRoutes);

// ========================
// ✅ GLOBAL ERRORS
// ========================
process.on("unhandledRejection", (err) => {
  console.error("❌ UNHANDLED REJECTION:", err);
});

process.on("uncaughtException", (err) => {
  console.error("❌ UNCAUGHT EXCEPTION:", err);
});

// ========================
// 🚀 START SERVER AFTER DB
// ========================
const PORT = process.env.PORT || 8080;

const startServer = async () => {
  await connectDB();

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });

  server.on("error", (err) => {
    console.error("❌ Server Error:", err.message);
  });

  // ========================
  // 🕒 CRON (RUN ONLY ONCE)
  // ========================
  if (!global.__CRON_STARTED__) {
    global.__CRON_STARTED__ = true;

    try {
      startDailyJob();
      console.log("🕒 Cron Job Started");
    } catch (err) {
      console.error("❌ Cron Error:", err.message);
    }
  }
};

// ========================
// ▶ START APP
// ========================
startServer();