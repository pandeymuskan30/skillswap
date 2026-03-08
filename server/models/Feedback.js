const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
{
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  name: String,

  email: String,

  role: {
    type: String,
    enum: ["teacher", "learner", "both"],
    required: true
  },

  overallSatisfaction: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },

  wouldSwapAgain: {
    type: String,
    enum: ["yes", "maybe", "no"],
    required: true
  },

  mostValuable: String,

  suggestions: String

},
{ timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);