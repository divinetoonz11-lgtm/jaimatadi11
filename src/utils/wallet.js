import mongoose from "mongoose";
import User from "../models/User.js";
import Income from "../models/Income.js";
import Transaction from "../models/Transaction.js";

const getDailyCapping = (pkg) => {
  if (pkg === 5000) return 1000;
  if (pkg === 10000) return 2000;
  if (pkg === 25000) return 5000;
  if (pkg === 50000) return 10000;
  return pkg * 0.4;
};

export const creditWallet = async ({
  userId,        // referralId string
  amount,
  type,
  sourceUser = null,
  level = null,
  plan = "joining",
  propertyId = null
}) => {
  try {
    // 🔹 Find user by referralId
    const user = await User.findOne({ referralId: userId });
    if (!user) throw new Error("User not found");

    // 🔹 Convert user._id to ObjectId for Income/Transaction
    const userObjectId = mongoose.Types.ObjectId(user._id);

    if (user.activation_status !== "active") {
      return { success: false, message: "User inactive" };
    }

    if (!user.packageAmount || user.packageAmount <= 0) {
      return { success: false, message: "Invalid package" };
    }

    const maxDaily = getDailyCapping(user.packageAmount);
    const totalToday =
      (user.todayBinary || 0) +
      (user.todayLevel || 0) +
      (user.todayDirect || 0) +
      (user.todayROI || 0) +
      (user.todayRoyalty || 0);

    let payableAmount = amount;
    if (totalToday >= maxDaily) return { success: false, message: "Daily capping reached" };
    if (totalToday + amount > maxDaily) payableAmount = maxDaily - totalToday;
    if (payableAmount <= 0) return { success: false, message: "No payable amount" };

    // 🔹 Duplicate check
    const existing = await Income.findOne({
      userId: userObjectId,
      type,
      sourceUser,
      plan,
      amount: payableAmount
    });
    if (existing) return { success: false, message: "Duplicate income blocked" };

    // 🔹 Wallet update
    user.wallet_balance = (user.wallet_balance || 0) + payableAmount;
    user.totalIncome = (user.totalIncome || 0) + payableAmount;

    if (type === "direct") { user.directIncome += payableAmount; user.todayDirect += payableAmount; }
    if (type === "binary") { user.binaryIncome += payableAmount; user.todayBinary += payableAmount; }
    if (type === "level") { user.levelIncome += payableAmount; user.todayLevel += payableAmount; }
    if (type === "roi") { user.roiIncome += payableAmount; user.todayROI += payableAmount; }
    if (type === "royalty") { user.royaltyIncome += payableAmount; user.todayRoyalty += payableAmount; }

    await user.save();

    // 🔹 Income record
    const income = await Income.create({
      userId: userObjectId,   // ✅ ObjectId
      type,
      amount: payableAmount,
      sourceUser,
      level,
      plan,
      propertyId
    });

    // 🔹 Transaction record
    await Transaction.create({
      userId: userObjectId,   // ✅ ObjectId
      amount: payableAmount,
      type: "credit",
      source: type,
      referenceId: income._id.toString(),
      status: "completed"
    });

    return { success: true };

  } catch (err) {
    console.error("Wallet Error:", err.message);
    return { success: false, error: err.message };
  }
};