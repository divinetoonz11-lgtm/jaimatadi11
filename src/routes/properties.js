import express from "express";
import Property from "../models/Property.js";

const router = express.Router();

// ✅ GET ALL PROPERTIES
router.get("/", async (req, res) => {
  try {
    const data = await Property.find();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;