import express from "express";
import Property from "../models/Property.js";

const router = express.Router();

// ✅ GET ALL PROPERTIES
router.get("/", async (req, res) => {
  try {
    const properties = await Property.find().sort({ createdAt: -1 });

    res.status(200).json(properties);
  } catch (error) {
    console.error("❌ Fetch Properties Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch properties",
    });
  }
});

// ✅ GET SINGLE PROPERTY
router.get("/:id", async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    res.status(200).json(property);
  } catch (error) {
    console.error("❌ Get Property Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching property",
    });
  }
});

export default router;