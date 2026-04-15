import mongoose from "mongoose";

const rewardSchema = new mongoose.Schema({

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

  // 🏆 RANK LEVEL
  level: {
    type: Number, // 1,2,3,4...
    required: true
  },

  // 🏅 RANK NAME
  rankName: {
    type: String,
    enum: ["silver", "gold", "platinum", "diamond", "crown"],
    required: true
  },

  // 🎁 REWARD TYPE
  rewardType: {
    type: String,
    enum: ["cash", "gift", "bonus", "trip", "car"],
    required: true
  },

  // 💰 REWARD VALUE
  amount: {
    type: Number,
    default: 0
  },

  // 📊 CRITERIA (important 🔥)
  criteria: {
    teamSize: Number,
    business: Number,
    direct: Number
  },

  // 📊 STATUS
  status: {
    type: String,
    enum: ["pending", "achieved", "approved", "delivered"],
    default: "pending"
  },

  // 📅 ACHIEVED DATE
  achievedAt: {
    type: Date,
    default: Date.now
  },

  // 📅 APPROVED DATE
  approvedAt: {
    type: Date
  }

}, { timestamps: true });


// 🔥 INDEXES
rewardSchema.index({ userId: 1 });
rewardSchema.index({ level: 1 });

export default mongoose.models.Reward || mongoose.model("Reward", rewardSchema);