const express = require("express");
const router = express.Router();

const Lesson = require("../models/Lesson");
const SkillToProvide = require("../models/SkillToProvide");
const Submission = require("../models/Submission");

/* =============================
   GET PROVIDER SKILLS
============================= */
router.get("/provider-skills/:userId", async (req, res) => {
  try {
    const skills = await SkillToProvide.find({
      userId: req.params.userId,
    });

    res.json(skills);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

/* =============================
   UPLOAD LESSON
============================= */
router.post("/upload", async (req, res) => {
  try {
    const { skillId, providerId, title, content } = req.body;

    if (!skillId || !providerId || !title || !content) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const lesson = new Lesson({
      skillId,
      providerId,
      title,
      content,
    });

    await lesson.save();

    res.status(201).json({
      message: "Lesson uploaded successfully",
      lesson,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

/* =============================
   GET ALL LESSONS (VISIBLE TO ALL USERS)
============================= */
router.get("/lessons", async (req, res) => {
  try {
    const lessons = await Lesson.find()
      .populate("providerId", "name")
      .populate("skillId", "skillName"); // ✅ FIXED HERE

    res.json(lessons);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

/* =============================
   GET LESSONS BY SKILL ID
============================= */
router.get("/skill/:skillId", async (req, res) => {
  try {
    const lessons = await Lesson.find({
      skillId: req.params.skillId,
    })
      .populate("providerId", "name")
      .populate("skillId", "skillName"); // ✅ FIXED HERE

    res.json(lessons);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});



/* =============================
   SUBMIT ASSIGNMENT
============================= */
router.post("/submit", async (req, res) => {
  try {
    const { lessonId, learnerId, answer } = req.body;

    if (!lessonId || !learnerId || !answer) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const submission = new Submission({
      lessonId,
      learnerId,
      answer,
    });

    await submission.save();

    res.status(201).json({ message: "Work submitted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

/* =============================
   VIEW SUBMISSIONS
============================= */
router.get("/submissions/:lessonId", async (req, res) => {
  try {
    const submissions = await Submission.find({
      lessonId: req.params.lessonId,
    }).populate("learnerId", "name email");

    res.json(submissions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


// GET submissions for provider
router.get("/provider-submissions/:providerId", async (req, res) => {
  try {
    const { providerId } = req.params;

    const submissions = await Submission.find()
      .populate({
        path: "lessonId",
        populate: { path: "providerId skillId" }
      })
      .populate("learnerId");

    // Filter submissions where provider matches
    const filtered = submissions.filter(
      (sub) =>
        sub.lessonId?.providerId?._id.toString() === providerId
    );

    res.json(filtered);

  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});
module.exports = router;