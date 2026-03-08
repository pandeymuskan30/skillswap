// routes/feedbackRoutes.js

const express = require("express");
const router = express.Router();
const Feedback = require("../models/Feedback");

/* ===========================
   Submit Feedback
=========================== */
router.post("/", async (req, res) => {

  try {

    const {
      user,
      name,
      email,
      role,
      overallSatisfaction,
      wouldSwapAgain,
      mostValuable,
      suggestions
    } = req.body;

    const newFeedback = new Feedback({
      user,
      name,
      email,
      role,
      overallSatisfaction,
      wouldSwapAgain,
      mostValuable,
      suggestions
    });

    const savedFeedback = await newFeedback.save();

    res.status(201).json(savedFeedback);

  } catch (error) {

    console.error("Feedback Error:", error);
    res.status(500).json({ message: "Error submitting feedback" });

  }

});


/* ===========================
   Get All Feedback (Admin)
=========================== */
router.get("/all", async (req, res) => {

  try {

    const feedbacks = await Feedback.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(feedbacks);

  } catch (error) {

    console.error(error);
    res.status(500).json({ message: "Error fetching feedback" });

  }

});

module.exports = router;