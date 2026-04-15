import mongoose from "mongoose";

const royaltySchema = new mongoose.Schema({

  // 👤 USER
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  // 🆔 REFERRAL (fast lookup)
  referralId: {
    type: String
  },

  // 💰 AMOUNT
  amount: {
    type: Number,
    required: true
  },

  // 🔥 TYPE (controlled)
  type: {
    type: String,
    enum: [
      "global_pool",
      "club_bonus",
      "leadership_bonus",
      "matching_bonus"
    ],
    required: true
  },

  // 📊 SOURCE
  source: {
    type: String,
    enum: [
      "company_pool",
      "team_performance",
      "binary_matching",
      "level_income"
    ],
    default: "company_pool"
  },

  // 🔗 RELATED USER (important 🔥)
  fromUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  // 🔗 LEVEL INFO
  level: {
    type: Number
  },

  // 🔗 BOOKING LINK (property MLM)
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Booking"
  },

  // 📊 STATUS
  status: {
    type: String,
    enum: ["pending", "credited", "paid"],
    default: "pending"
  },

  // 📅 CREDIT DATE
  creditedAt: {
    type: Date,
    default: Date.now
  }

}, { timestamps: true });


// 🔥 INDEXES
royaltySchema.index({ userId: 1 });
royaltySchema.index({ type: 1 });
royaltySchema.index({ createdAt: -1 });

export default mongoose.models.Royalty || mongoose.model("Royalty", royaltySchema);