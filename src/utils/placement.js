// utils/findPlacement.js
import User from "../models/User.js";

export const findPlacement = async (sponsorUser, newUser, side = "left") => {
  try {
    if (!sponsorUser) {
      throw new Error("❌ Sponsor user missing");
    }

    if (!newUser || !newUser.referralId) {
      throw new Error("❌ New user invalid");
    }

    let current = sponsorUser;
    let depth = 0; // infinite loop protection

    while (current) {

      // 🛑 Safety: infinite loop guard
      if (depth > 1000) {
        throw new Error("❌ Tree too deep / possible loop");
      }

      console.log(`🔍 Checking user: ${current.referralId}`);

      // ================= LEFT SIDE =================
      if (side === "left") {

        // 🟢 If empty → place here
        if (!current.leftChild) {

          // 🛑 Prevent self placement
          if (current.referralId === newUser.referralId) {
            throw new Error("❌ Self placement not allowed");
          }

          current.leftChild = newUser.referralId;

          newUser.parentId = current.referralId;
          newUser.placement = "left";

          await current.save();
          await newUser.save();

          console.log(`✅ LEFT placed under: ${current.referralId}`);
          return true;
        }

        // 🔄 Move to next node
        const nextUser = await User.findOne({
          referralId: current.leftChild,
        });

        if (!nextUser) {
          throw new Error("❌ Broken LEFT chain (user not found)");
        }

        current = nextUser;
      }

      // ================= RIGHT SIDE =================
      else {

        if (!current.rightChild) {

          if (current.referralId === newUser.referralId) {
            throw new Error("❌ Self placement not allowed");
          }

          current.rightChild = newUser.referralId;

          newUser.parentId = current.referralId;
          newUser.placement = "right";

          await current.save();
          await newUser.save();

          console.log(`✅ RIGHT placed under: ${current.referralId}`);
          return true;
        }

        const nextUser = await User.findOne({
          referralId: current.rightChild,
        });

        if (!nextUser) {
          throw new Error("❌ Broken RIGHT chain (user not found)");
        }

        current = nextUser;
      }

      depth++; // increase depth
    }

    throw new Error("❌ Placement failed");

  } catch (err) {
    console.error("❌ Placement Error:", err.message);
    throw err;
  }
};