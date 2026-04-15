import mongoose from "mongoose";

const incomeSchema = new mongoose.Schema({

  // 👤 INCOME RECEIVER
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  // 🆔 referral (quick lookup)
  referralId: {
    type: String
  },

  // 💰 AMOUNT
  amount: {
    type: Number,
    required: true
  },

  // 🔥 INCOME TYPE (expanded)
  type: {
    type: String,
    enum: [
      "direct",
      "binary",
      "level",
      "roi",
      "royalty",

      "property_direct",
      "property_binary",

      "emi_income",
      "matching_bonus"
    ],
    required: true
  },

  // 🔗 SOURCE USER (important 🔥)
  sourceUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  // 🔗 SOURCE REFERRAL
  sourceReferralId: {
    type: String
  },

  // 📊 LEVEL (for level income)
  level: {
    type: Number
  },

  // 🏡 PROPERTY LINK
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Property"
  },

  // 📦 BOOKING LINK
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Booking"
  },

  // 💳 TRANSACTION LINK (VERY IMPORTANT)
  transactionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Transaction"
  },

  // 📊 PLAN TYPE
  plan: {
    type: String,
    enum: ["joining", "property"]
  },

  // 📊 STATUS
  status: {
    type: String,
    enum: ["pending", "credited", "paid"],
    default: "credited"
  },

}, { timestamps: true });


// 🔥 INDEXES (performance)
incomeSchema.index({ userId: 1 });
incomeSchema.index({ type: 1 });
incomeSchema.index({ createdAt: -1 });

export default mongoose.models.Income || mongoose.model("Income", incomeSchema);