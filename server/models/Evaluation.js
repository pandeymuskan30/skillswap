const mongoose = require("mongoose");

const evaluationSchema = new mongoose.Schema(
  {
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Submission",
      required: true
    },

    providerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    marks: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },

    feedback: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["Pending", "Reviewed", "Approved", "Rejected"],
      default: "Reviewed"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Evaluation", evaluationSchema);