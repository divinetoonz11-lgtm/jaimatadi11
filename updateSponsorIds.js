import mongoose from "mongoose";
import User from "./src/models/User.js";

// ✅ MongoDB Atlas connection (tera real URI)
mongoose.connect(
  "mongodb+srv://ipsolutions59_db_user:ZQSyZrdbM6S655cG@cluster0.oawxkm6.mongodb.net/mlm?retryWrites=true&w=majority"
)
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log("Mongo Error:", err));


// 🔥 Random NEXT ID generator (4 digit)
function generateRandomId() {
  const random = Math.floor(1000 + Math.random() * 9000);
  return "NEXT" + random;
}


// 🚀 Main function
async function updateSponsorIds() {
  try {
    const users = await User.find();

    const usedIds = new Set();

    for (let user of users) {
      let newId;

      // 🔁 ensure unique ID
      do {
        newId = generateRandomId();
      } while (usedIds.has(newId));

      usedIds.add(newId);

      user.sponsorId = newId;
      await user.save();
    }

    console.log("✅ All sponsorIds updated successfully");
    process.exit();

  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}


// ▶️ Run function
updateSponsorIds();