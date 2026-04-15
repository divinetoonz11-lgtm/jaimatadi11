import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema({

  // 👤 BASIC
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },

  role: {
    type: String,
    enum: ["admin", "subadmin", "associate", "customer"],
    default: "customer"
  },

  // 🔗 REFERRAL SYSTEM
  referralId: { type: String, unique: true },
  sponsorId: { type: String, default: null },

  // 🔥 OLD SYSTEM (DON'T REMOVE)
  parentId: { type: String, default: null },
  leftChild: { type: String, default: null },
  rightChild: { type: String, default: null },

  // 🔥 NEW SYSTEM (OBJECT BASED)
  parent: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  leftUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  rightUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

  placement: {
    type: String,
    enum: ["left", "right"],
    default: null
  },

  // 📊 TEAM
  directCount: { type: Number, default: 0 },

  // 💰 WALLET
  wallet_balance: { type: Number, default: 0 },
  totalIncome: { type: Number, default: 0 },

  // 💸 INCOME BREAKDOWN (IMPORTANT 🔥)
  todayIncome: { type: Number, default: 0 },
  directIncome: { type: Number, default: 0 },
  binaryIncome: { type: Number, default: 0 },
  levelIncome: { type: Number, default: 0 },
  roiIncome: { type: Number, default: 0 },
  royaltyIncome: { type: Number, default: 0 },

  // 📊 BUSINESS (PV)
  leftBusiness: { type: Number, default: 0 },
  rightBusiness: { type: Number, default: 0 },

  // 🏡 PROPERTY + EMI (NEW 🔥)
  totalInvestment: { type: Number, default: 0 },
  totalEMIPaid: { type: Number, default: 0 },
  totalEMIRemaining: { type: Number, default: 0 },

  // 🔐 STATUS
  activation_status: {
    type: String,
    enum: ["inactive", "active"],
    default: "inactive"
  },

}, { timestamps: true });


// 🔐 PASSWORD HASH
userSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});


// 🔥 AUTO REFERRAL ID
userSchema.pre("save", function(next) {
  if (!this.referralId) {
    const random = Math.floor(1000 + Math.random() * 9000);
    this.referralId = "NEXT" + random;
  }
  next();
});


// 🔥 INDEXES (performance)
userSchema.index({ referralId: 1 });
userSchema.index({ sponsorId: 1 });

export default mongoose.models.User || mongoose.model("User", userSchema);