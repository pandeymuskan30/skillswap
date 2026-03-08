const mongoose = require("mongoose");

const skillToProvideSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  skillName: {
    type: String,
    required: true
  },
  verified: {
    type: Boolean,
    default: false
  },
  score: Number,
  lastAttempt: Date
});

module.exports = mongoose.model("SkillToProvide", skillToProvideSchema);