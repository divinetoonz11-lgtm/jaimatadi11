import mongoose from "mongoose";

const propertySchema = new mongoose.Schema({

  // 🏷 Basic Info
  name: {
    type: String,
    required: true
  },

  location: {
    type: String,
    required: true
  },

  price: {
    type: Number,
    required: true
  },

  image: {
    type: String,
    default: ""
  },

  // 📊 Plot Info
  totalPlots: {
    type: Number,
    default: 0
  },

  soldPlots: {
    type: Number,
    default: 0
  },

  availablePlots: {
    type: Number,
    default: 0
  },

  holdPlots: {
    type: Number,
    default: 0
  },

  // 🔥 Auto Status
  status: {
    type: String,
    enum: ["available", "soldout"],
    default: "available"
  },

}, { timestamps: true });


// 🔥 AUTO UPDATE STATUS
propertySchema.pre("save", function (next) {
  if (this.availablePlots <= 0) {
    this.status = "soldout";
  } else {
    this.status = "available";
  }
  next();
});


// 🔥 INDEX (performance)
propertySchema.index({ name: 1 });
propertySchema.index({ location: 1 });

export default mongoose.models.Property || mongoose.model("Property", propertySchema);