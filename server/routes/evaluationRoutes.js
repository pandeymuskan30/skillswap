const express = require("express");
const router = express.Router();
const Evaluation = require("../models/Evaluation");
const Submission = require("../models/Submission");

router.post("/evaluate", async (req, res) => {
  try {
    const { submissionId, providerId, marks, feedback, status } = req.body;

    if (!submissionId || !providerId) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // 🔥 UPDATE SUBMISSION STATUS
    const updatedSubmission = await Submission.findByIdAndUpdate(
      submissionId,
      { status: status },
      { returnDocument: "after" }
    );

    if (!updatedSubmission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    // 🔥 Check if evaluation already exists
    let evaluation = await Evaluation.findOne({
      submissionId,
      providerId
    });

    if (evaluation) {
      evaluation.marks = marks;
      evaluation.feedback = feedback;
      evaluation.status = status;
      await evaluation.save();
    } else {
      evaluation = new Evaluation({
        submissionId,
        providerId,
        marks,
        feedback,
        status
      });
      await evaluation.save();
    }

    res.status(200).json({
      message: "Evaluation saved successfully",
      updatedSubmission,
      evaluation
    });

  } catch (err) {
    console.error("EVALUATION ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});


// 🔔 GET learner evaluation notifications
router.get("/learner-notifications/:learnerId", async (req, res) => {
  try {
    const { learnerId } = req.params;

    const submissions = await Submission.find({ learnerId })
      .populate("lessonId")
      .sort({ updatedAt: -1 });

    const evaluatedSubmissions = await Promise.all(
      submissions.map(async (sub) => {
        const evaluation = await Evaluation.findOne({
          submissionId: sub._id
        });

        if (evaluation) {
          return {
            _id: sub._id,
            lessonTitle: sub.lessonId?.title,
            marks: evaluation.marks,
            feedback: evaluation.feedback,
            status: evaluation.status
          };
        }
        return null;
      })
    );

    res.json(evaluatedSubmissions.filter(Boolean));

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});
module.exports = router;