import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({

  // 👤 USER LINK
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  // 🆔 REFERRAL (quick search)
  referralId: {
    type: String,
    required: true
  },

  // 💰 AMOUNT
  amount: {
    type: Number,
    required: true
  },

  // 🔥 TYPE (expanded)
  type: {
    type: String,
    enum: [
      "credit",        // wallet add
      "debit",         // wallet deduct
      "withdraw",      // withdraw request
      "income",        // MLM income
      "emi_payment",   // EMI payment
      "property_booking" // booking advance
    ],
    required: true
  },

  // 📊 SOURCE (where it came from)
  source: {
    type: String,
    enum: [
      "mlm",
      "property",
      "emi",
      "admin",
      "withdraw"
    ],
    default: "mlm"
  },

  // 🔗 RELATED IDS (VERY IMPORTANT 🔥)
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Booking"
  },

  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Property"
  },

  // 🧾 REFERENCE
  referenceId: {
    type: String
  },

  // 📊 STATUS
  status: {
    type: String,
    enum: ["pending", "approved", "rejected", "completed", "failed"],
    default: "pending"
  },

  // 💬 NOTE
  remark: {
    type: String
  }

}, { timestamps: true });


// 🔥 INDEXES (performance boost)
transactionSchema.index({ userId: 1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ createdAt: -1 });

export default mongoose.models.Transaction || mongoose.model("Transaction", transactionSchema);