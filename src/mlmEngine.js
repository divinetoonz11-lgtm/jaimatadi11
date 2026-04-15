// src/mlmEngine.js

import User from "./models/User.js";

import {
  findPlacement,
  processDirect,
  processBinary,
  processLevelIncome,
  processROI,
  processRoyalty,
  checkRewards
} from "./utils/index.js";


// ========================
// ✅ TREE UPDATE (SAFE)
// ========================
export const updateTree = async (parent, newUser, side = "left") => {
  if (!parent || !newUser || !newUser.referralId) return;

  await User.updateOne(
    { referralId: parent.referralId },
    side === "left"
      ? { $set: { leftChild: newUser.referralId } }
      : { $set: { rightChild: newUser.referralId } }
  );

  await User.updateOne(
    { referralId: newUser.referralId },
    {
      $set: {
        parentId: parent.referralId,
        placement: side
      }
    }
  );
};


// ========================
// 🚀 MAIN MLM WORKFLOW
// ========================
export const processNewUserMLM = async (newUser) => {
  try {
    // 🔥 SAFETY CHECKS
    if (!newUser || !newUser.referralId) {
      console.log("❌ New user invalid");
      return false;
    }

    // 🔥 ACTIVE CHECK (MOST IMPORTANT)
    if (newUser.activation_status !== "active") {
      console.log("⛔ User inactive, MLM skipped:", newUser.referralId);
      return false;
    }

    const side = newUser.placement || "left";

    console.log("🚀 MLM start for:", newUser.referralId);

    // ========================
    // 1️⃣ FIND PLACEMENT
    // ========================
    const placement = await findPlacement(newUser.sponsorId, side);

    if (!placement) {
      console.log("❌ Placement not found");
      return false;
    }

    const parentUser = placement.parent || placement;

    // ========================
    // 2️⃣ UPDATE TREE
    // ========================
    await updateTree(parentUser, newUser, placement.position || side);

    // ========================
    // 3️⃣ DIRECT INCOME
    // ========================
    await processDirect(
      parentUser.referralId,
      newUser.referralId,
      newUser.packageAmount || 0,
      newUser.propertyAmount > 0 ? "property" : "joining"
    );

    // ========================
    // 4️⃣ BINARY INCOME
    // ========================
    await processBinary(
      parentUser.referralId,
      newUser.packageAmount || 0,
      newUser.propertyAmount > 0 ? "property" : "joining"
    );

    // ========================
    // 5️⃣ LEVEL INCOME
    // ========================
    await processLevelIncome(
      parentUser.referralId,
      newUser.packageAmount || 0,
      newUser.propertyAmount > 0 ? "property" : "joining"
    );

    // ========================
    // 6️⃣ ROI
    // ========================
    await processROI(newUser);

    // ========================
    // 7️⃣ ROYALTY
    // ========================
    const totalBusiness =
      (newUser.leftBusiness || 0) +
      (newUser.rightBusiness || 0);

    await processRoyalty(totalBusiness);

    // ========================
    // 8️⃣ REWARDS
    // ========================
    await checkRewards(newUser);

    console.log("✅ MLM Completed:", newUser.referralId);

    return true;

  } catch (err) {
    console.error("❌ MLM Engine Error:", err.message);
    return false;
  }
};