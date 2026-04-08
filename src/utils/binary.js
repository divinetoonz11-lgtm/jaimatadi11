import User from "../models/User.js";
import { creditWallet } from "./wallet.js";
import { getPV } from "./pv.js";

// ========================
// 🔥 DAILY CAPPING
// ========================
const getDailyCapping = (packageAmount) => {
  if (packageAmount === 5000) return 1000;
  if (packageAmount === 10000) return 2000;
  if (packageAmount === 25000) return 5000;
  if (packageAmount === 50000) return 10000;
  return packageAmount * 0.4;
};

// ========================
// 🔥 BINARY PROCESS (FINAL)
// ========================
export const processBinary = async (userId, amount, plan = "joining") => {
  try {
    let currentUser = await User.findOne({ referralId: userId });

    while (currentUser?.parentId) {

      const parent = await User.findOne({ referralId: currentUser.parentId });
      if (!parent) break;

      // ========================
      // 🔥 PV CALCULATION
      // ========================
      const pv = getPV(amount, plan);
      if (pv <= 0) {
        currentUser = parent;
        continue;
      }

      // ========================
      // ✅ BUSINESS ADD (SAFE)
      // ========================
      if (parent.leftChild === currentUser.referralId) {
        await User.updateOne(
          { referralId: parent.referralId },
          { $inc: { leftBusiness: pv } }
        );
      } 
      else if (parent.rightChild === currentUser.referralId) {
        await User.updateOne(
          { referralId: parent.referralId },
          { $inc: { rightBusiness: pv } }
        );
      }

      // latest data reload
      const updatedParent = await User.findOne({ referralId: parent.referralId });

      // ========================
      // 🔥 2 DIRECT COMPULSORY
      // ========================
      const activeDirects = await User.countDocuments({
        sponsorId: updatedParent.referralId,
        activation_status: "active"
      });

      if (activeDirects < 2) {
        currentUser = updatedParent;
        continue;
      }

      // ========================
      // 🔥 LEFT + RIGHT ACTIVE CHECK
      // ========================
      const leftDirect = await User.findOne({
        sponsorId: updatedParent.referralId,
        placement: "left",
        activation_status: "active"
      });

      const rightDirect = await User.findOne({
        sponsorId: updatedParent.referralId,
        placement: "right",
        activation_status: "active"
      });

      if (!leftDirect || !rightDirect) {
        currentUser = updatedParent;
        continue;
      }

      let left = updatedParent.leftBusiness || 0;
      let right = updatedParent.rightBusiness || 0;

      let pairCount = 0;

      // ========================
      // 🔥 SAFE MATCH LOGIC
      // ========================
      if (left > 0 && right > 0) {

        // 2:1
        if (left >= right * 2) {
          pairCount = Math.floor(Math.min(left / 2, right));

          await User.updateOne(
            { referralId: updatedParent.referralId },
            {
              $inc: {
                leftBusiness: -(pairCount * 2),
                rightBusiness: -pairCount
              }
            }
          );
        }

        // 1:2
        else if (right >= left * 2) {
          pairCount = Math.floor(Math.min(right / 2, left));

          await User.updateOne(
            { referralId: updatedParent.referralId },
            {
              $inc: {
                rightBusiness: -(pairCount * 2),
                leftBusiness: -pairCount
              }
            }
          );
        }
      }

      // ========================
      // 💰 INCOME CALCULATION
      // ========================
      if (pairCount > 0) {

        // 🔥 % FIXED
        const percent = plan === "property" ? 0.06 : 0.20;

        const income = pairCount * percent * 1000;

        // ========================
        // 🔥 DAILY CAPPING
        // ========================
        const maxDaily = getDailyCapping(updatedParent.packageAmount);

        const totalToday =
          (updatedParent.todayBinary || 0) +
          (updatedParent.todayLevel || 0) +
          (updatedParent.todayDirect || 0) +
          (updatedParent.todayROI || 0);

        let finalIncome = income;

        if (totalToday >= maxDaily) {
          finalIncome = 0;
        } 
        else if (totalToday + income > maxDaily) {
          finalIncome = maxDaily - totalToday;
        }

        // ========================
        // 💰 CREDIT WALLET
        // ========================
        if (finalIncome > 0) {

          await User.updateOne(
            { referralId: updatedParent.referralId },
            {
              $inc: {
                todayBinary: finalIncome,
                binaryIncome: finalIncome
              }
            }
          );

          await creditWallet({
            userId: updatedParent.referralId,
            amount: finalIncome,
            type: "binary",
            sourceUser: userId,
            plan
          });

          console.log(
            `✅ Binary Income ${finalIncome} → ${updatedParent.referralId}`
          );
        }
      }

      // ========================
      // 🔁 MOVE UP
      // ========================
      currentUser = updatedParent;
    }

  } catch (err) {
    console.error("❌ Binary Error:", err.message);
  }
};