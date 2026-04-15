import mongoose from "mongoose";

const supportSchema = new mongoose.Schema({

  // 👤 USER LINK (correct)
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  // 🏷 Ticket Subject
  subject: {
    type: String,
    required: true
  },

  // 💬 Messages (chat style 🔥)
  messages: [
    {
      sender: {
        type: String,
        enum: ["user", "admin"],
        required: true
      },
      text: {
        type: String,
        required: true
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }
  ],

  // 📊 Status
  status: {
    type: String,
    enum: ["open", "in_progress", "closed"],
    default: "open"
  },

  // ⚡ Priority
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium"
  },

}, { timestamps: true });


// 🔥 INDEX (fast search)
supportSchema.index({ userId: 1 });
supportSchema.index({ status: 1 });

export default mongoose.models.Support || mongoose.model("Support", supportSchema);