import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import { processNewUserMLM } from "../mlmEngine.js";
import { findPlacement } from "../utils/placement.js";
import { sendEmail } from "../utils/email.js";

const router = express.Router();


// ========================
// ✅ VALIDATE SPONSOR
// ========================
router.get("/validate-sponsor/:id", async (req, res) => {
  try {
    const sponsorCode = req.params.id.trim().toUpperCase();

    const sponsor = await User.findOne({
      referralId: sponsorCode
    });

    if (!sponsor) {
      return res.json({ success: false });
    }

    res.json({
      success: true,
      user: {
        name: sponsor.name,
        referralId: sponsor.referralId,
      },
    });
  } catch (err) {
    console.error("Validate Sponsor Error:", err.message);
    res.json({ success: false });
  }
});


// ========================
// ✅ USER SIGNUP (EMAIL VERIFY)
// ========================
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, sponsorId, placement, packageAmount, propertyAmount } = req.body;

    if (!name || !email || !password || !sponsorId) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const sponsorCode = sponsorId.trim().toUpperCase();

    const sponsorUser = await User.findOne({
      referralId: sponsorCode
    });

    if (!sponsorUser) {
      return res.status(400).json({
        success: false,
        message: `Invalid sponsor ID: ${sponsorCode}`
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // 🔥 EMAIL VERIFY TOKEN
    const verifyToken = crypto.randomBytes(32).toString("hex");

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      sponsorId: sponsorCode,
      placement: placement || "left",
      packageAmount: packageAmount || 0,
      propertyAmount: propertyAmount || 0,
      activation_status: "active",

      // 🔥 verification fields
      isVerified: false,
      verifyToken,
      verifyTokenExpiry: Date.now() + 1000 * 60 * 60
    });

    await newUser.save();

    console.log("✅ Sponsor:", sponsorUser.referralId);
    console.log("✅ New User:", newUser._id);

    // 🔥 MLM placement
    await findPlacement(sponsorUser, newUser, placement || "left");

    await processNewUserMLM(newUser);

    // 🔗 verification link
    const verifyLink = `${process.env.CLIENT_URL}/verify-email/${verifyToken}`;

    await sendEmail({
      to: newUser.email,
      subject: "Verify your email",
      html: `
        <h2>Email Verification</h2>
        <p>Click below to verify your account:</p>
        <a href="${verifyLink}">Verify Email</a>
      `
    });

    res.status(201).json({
      success: true,
      message: "Signup successful. Please verify your email."
    });

  } catch (err) {
    console.error("Signup Error:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});


// ========================
// ✅ EMAIL VERIFY
// ========================
router.get("/verify-email/:token", async (req, res) => {
  try {
    const user = await User.findOne({
      verifyToken: req.params.token,
      verifyTokenExpiry: { $gt: Date.now() }
    });

    if (!user) {
      return res.send("Invalid or expired link ❌");
    }

    user.isVerified = true;
    user.verifyToken = undefined;
    user.verifyTokenExpiry = undefined;

    await user.save();

    res.send("Email verified successfully ✅");

  } catch (err) {
    res.send("Verification failed ❌");
  }
});


// ========================
// ✅ LOGIN
// ========================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 🔥 ADMIN LOGIN
    const adminEmail = "oberiumtoken@gmail.com";
    const adminPassword = "Tanvi@2910";

    if (
      email.trim().toLowerCase() === adminEmail.toLowerCase() &&
      password.trim() === adminPassword
    ) {
      const token = jwt.sign(
        { email: adminEmail, role: "admin" },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.json({
        success: true,
        message: "Admin login successful",
        token,
        user: {
          name: "Admin User",
          email: adminEmail,
          role: "admin"
        }
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    // 🔥 VERIFY CHECK
    if (!user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Please verify your email first"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        referralId: user.referralId,
        sponsorId: user.sponsorId,
        role: user.role
      }
    });

  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

export default router;