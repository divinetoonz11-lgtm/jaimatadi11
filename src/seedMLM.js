import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import path from "path";
import { fileURLToPath } from "url";
import User from "./models/User.js";

// ENV FIX
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

// DB CONNECT
await mongoose.connect(process.env.MONGO_URI);
console.log("✅ MongoDB Connected");

// PASSWORD
const rootPassword = await bcrypt.hash("Tanvi@29102910", 10);

// OPTIONS
const packageOptions = [5000, 10000, 15000, 20000, 25000];
const propertyOptions = [100000, 200000, 300000, 500000];

const randomChoice = arr => arr[Math.floor(Math.random() * arr.length)];
const randomBool = p => Math.random() < p;

// ========================
// NEXT 4 DIGIT ID
// ========================
const generatedIDs = new Set();

const generateReferralID = () => {
  let id;
  do {
    id = "NEXT" + Math.floor(1000 + Math.random() * 9000);
  } while (generatedIDs.has(id));
  generatedIDs.add(id);
  return id;
};

// ========================
// CLEAR DB
// ========================
await User.deleteMany();
console.log("🧹 Old data cleared");

// ========================
// ROOT USER
// ========================
const root = await User.create({
  name: "Jai Mata Di",
  email: "divinetoonz11@gmail.com",
  password: rootPassword,
  referralId: "ROOT001",
  role: "admin",
  activation_status: "active",
  parentId: null,
  leftChild: null,
  rightChild: null
});

console.log("✅ Root Created");

// ========================
// LEFT CHILD
// ========================
const leftChild = await User.create({
  name: "Inder Mohan Singh",
  email: "inder.ambalika@gmail.com",
  password: rootPassword,
  referralId: generateReferralID(),
  sponsorId: root.referralId,
  parentId: root.referralId,
  placement: "left",
  role: "associate",
  activation_status: "active",
  leftChild: null,
  rightChild: null,
  leftBusiness: 0,
  rightBusiness: 0,
  packageAmount: randomChoice(packageOptions),
  propertyAmount: randomChoice(propertyOptions)
});

root.leftChild = leftChild.referralId;
await root.save();

// ========================
// TREE BUILD
// ========================
const maxLevels = 8;
let currentLevel = [leftChild];

for (let level = 2; level <= maxLevels; level++) {
  let nextLevel = [];

  for (let parent of currentLevel) {
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? "left" : "right";

      const user = await User.create({
        name: `User_L${level}_${Math.floor(Math.random() * 1000)}`,
        email: `user_${Date.now()}_${Math.random()}@test.com`,
        password: rootPassword,
        referralId: generateReferralID(),
        sponsorId: parent.referralId,
        parentId: parent.referralId,
        placement: side,
        role: "associate",
        activation_status: "active",
        packageAmount: randomChoice(packageOptions),
        propertyAmount: randomChoice(propertyOptions),
        leftChild: null,
        rightChild: null,
        leftBusiness: 0,
        rightBusiness: 0
      });

      if (side === "left") parent.leftChild = user.referralId;
      else parent.rightChild = user.referralId;

      await parent.save();
      nextLevel.push(user);
    }
  }

  currentLevel = nextLevel;
}

console.log("🔥 MLM TREE READY (256 users)");
process.exit();