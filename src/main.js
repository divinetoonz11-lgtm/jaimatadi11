// ========================
// 🌍 LOAD ENV FIRST
// ========================
import dotenv from "dotenv";
dotenv.config();

// ========================
// 📦 IMPORTS
// ========================
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import passport from "./config/passport.js";

import authRoutes from "./routes/auth.js";
import paymentRoutes from "./routes/payment.js";
import userRoutes from "./routes/users.js";
import adminRoutes from "./routes/admin.js";
import withdrawRoutes from "./routes/withdraw.js";
import dashboardRoutes from "./routes/dashboard.js";

import { startDailyJob } from "./cron/dailyJob.js";

// ========================
const app = express();

// ========================
// ✅ DEBUG MIDDLEWARE (🔥 ADD THIS)
// ========================
app.use((req, res, next) => {
  console.log(`➡️ ${req.method} ${req.url}`);
  next();
});

// ========================
// ✅ BODY PARSER (🔥 IMPORTANT)
// ========================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ========================
// ✅ CORS (🔥 FIXED)
// ========================
app.use(
  cors({
    origin: "*", // 🔥 temporarily open (later restrict)
    credentials: true,
  })
);

// ========================
// ✅ PASSPORT
// ========================
app.use(passport.initialize());

// ========================
// ✅ MONGODB CONNECT
// ========================
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log("✅ MongoDB Connected");
  } catch (err) {
    console.error("❌ MongoDB Error:", err.message);
    process.exit(1);
  }
};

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
// ❌ NOT FOUND HANDLER
// ========================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// ========================
// ❌ GLOBAL ERROR HANDLER
// ========================
app.use((err, req, res, next) => {
  console.error("❌ ERROR:", err);

  res.status(500).json({
    success: false,
    message: err.message || "Server error",
  });
});

// ========================
// 🚀 START SERVER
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
  // 🕒 CRON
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