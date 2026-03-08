const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    skillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Skill",
      required: true,
    },
    roomId: {
      type: String,
      required: true,
    },
    text: {
      type: String,
      default: "",
    },
    file: {
      type: String,
      default: "",
    },
    fileType: {
      type: String,   // ✅ ADD THIS
      default: "",
    },
    fileName: {              // 🔥 ADD THIS
      type: String,
      default: "",
    },


    // ✅ IMPORTANT FOR CLOUDINARY DELETE
    public_id: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);