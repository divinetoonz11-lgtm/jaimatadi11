// ========================
// 🌍 LOAD ENV
// ========================
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

// ========================
// 📦 IMPORTS
// ========================
import mongoose from "mongoose";
import User from "./models/User.js";
import { processNewUserMLM } from "./mlmEngine.js";

// ========================
// 🚀 START RUNNER
// ========================
const runMLM = async () => {
  try {
    console.log("🔥 MLM RE-RUN START");

    // ========================
    // 🔗 CONNECT DB
    // ========================
    if (!process.env.MONGO_URI) {
      console.error("❌ MONGO_URI missing in .env");
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("✅ MongoDB Connected");

    // ========================
    // 👥 GET ACTIVE USERS
    // ========================
    const users = await User.find({ activation_status: "active" });

    console.log(`👥 Total Active Users: ${users.length}`);

    if (!users.length) {
      console.log("⚠️ No active users found");
      process.exit();
    }

    // ========================
    // 🔄 PROCESS USERS
    // ========================
    let success = 0;
    let failed = 0;

    for (const user of users) {
      try {
        console.log(`➡️ Processing: ${user.referralId}`);

        const result = await processNewUserMLM(user);

        if (result) {
          success++;
        } else {
          failed++;
        }

      } catch (err) {
        console.error(`❌ Error user ${user.referralId}:`, err.message);
        failed++;
      }
    }

    // ========================
    // 📊 SUMMARY
    // ========================
    console.log("\n📊 MLM RUN SUMMARY");
    console.log(`✅ Success: ${success}`);
    console.log(`❌ Failed: ${failed}`);

    console.log("🎉 MLM RE-RUN COMPLETED");

    process.exit();

  } catch (err) {
    console.error("❌ Runner Error:", err.message);
    process.exit(1);
  }
};

// ========================
// ▶ RUN
// ========================
runMLM();