import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import passport from "passport";
import User from "../models/User.js";
import { sendEmail } from "../utils/email.js";

const router = express.Router();


// ========================
// ✅ VALIDATE SPONSOR
// ========================
router.get("/validate-sponsor/:id", async (req, res) => {
  try {
    const sponsorCode = req.params.id?.trim().toUpperCase();

    const sponsor = await User.findOne({
      referralId: sponsorCode,
    });

    if (!sponsor) {
      return res.json({ success: false });
    }

    return res.json({
      success: true,
      user: {
        name: sponsor.name,
        referralId: sponsor.referralId,
      },
    });

  } catch (err) {
    console.error(err);
    return res.json({ success: false });
  }
});


// ========================
// ✅ GENERATE REFERRAL ID
// ========================
const generateReferralId = async () => {
  let id;
  let exists = true;

  while (exists) {
    id = "NEXT" + Math.floor(1000 + Math.random() * 9000);
    const user = await User.findOne({ referralId: id });
    if (!user) exists = false;
  }

  return id;
};


// ========================
// ✅ SIGNUP
// ========================
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, sponsorId, role } = req.body;

    console.log("🔥 SIGNUP PASSWORD:", password);

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({
        success: false,
        message: "Email already registered",
      });
    }

    // ========================
    // ✅ CUSTOMER
    // ========================
    if (role === "customer") {

      if (!password) {
        return res.json({
          success: false,
          message: "Password required",
        });
      }

      const user = new User({
        name,
        email,
        password: password.trim(), // ✅ FIX
        role: "customer",
        referralId: await generateReferralId(),
      });

      await user.save();

      await sendEmail({
        to: user.email,
        subject: "Welcome to Nextera Global",
        html: `
          <h2>Welcome ${user.name}</h2>
          <p>Your account has been created successfully.</p>
          <p><b>Your Referral ID:</b> ${user.referralId}</p>
        `
      });

      return res.json({
        success: true,
        user: {
          name: user.name,
          email: user.email,
          referralId: user.referralId
        }
      });
    }

    // ========================
    // ✅ ASSOCIATE
    // ========================
    if (role === "associate") {
      if (!name || !email || !password || !sponsorId) {
        return res.json({
          success: false,
          message: "All fields required",
        });
      }

      const cleanSponsorId = sponsorId.trim().toUpperCase();

      const sponsor = await User.findOne({
        referralId: cleanSponsorId,
      });

      if (!sponsor) {
        return res.json({
          success: false,
          message: "Invalid sponsor ID",
        });
      }

      const user = new User({
        name,
        email,
        password: password.trim(), // ✅ FIX
        role: "associate",
        sponsorId: cleanSponsorId,
        referralId: await generateReferralId(),
        parentId: sponsor.referralId,
      });

      await user.save();

      await sendEmail({
        to: user.email,
        subject: "Welcome to Nextera Global",
        html: `
          <h2>Welcome ${user.name}</h2>
          <p>Your account has been created successfully.</p>
          <p><b>Your Referral ID:</b> ${user.referralId}</p>
        `
      });

      return res.json({
        success: true,
        user: {
          name: user.name,
          email: user.email,
          referralId: user.referralId
        }
      });
    }

    return res.json({ success: false });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false });
  }
});


// ========================
// ✅ LOGIN
// ========================
router.post("/login", async (req, res) => {
  try {
    const { identifier, password } = req.body;

    console.log("🔥 LOGIN PASSWORD:", password);

    if (!identifier || !password) {
      return res.json({
        success: false,
        message: "Identifier and password required",
      });
    }

    const cleanIdentifier = identifier.trim();

    const user = await User.findOne({
      $or: [
        { email: cleanIdentifier },
        { referralId: cleanIdentifier.toUpperCase() },
      ],
    });

    if (!user) {
      return res.json({
        success: false,
        message: "User not found",
      });
    }

    console.log("🔥 HASH:", user.password);

    const match = await bcrypt.compare(password.trim(), user.password); // ✅ FIX

    console.log("🔥 MATCH RESULT:", match);

    if (!match) {
      return res.json({
        success: false,
        message: "Invalid password",
      });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET
    );

    return res.json({
      success: true,
      token,
      user,
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});


// ========================
// 🔥 GOOGLE LOGIN
// ========================
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/google/callback",
  passport.authenticate("google", { session: false }),
  (req, res) => {
    const token = jwt.sign(
      { id: req.user._id, role: req.user.role },
      process.env.JWT_SECRET
    );

    return res.redirect(
      `${process.env.CLIENT_URL}/admin/dashboard?token=${token}`
    );
  }
);

export default router;