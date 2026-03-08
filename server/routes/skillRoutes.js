const express = require("express");
const router = express.Router();
const axios = require("axios");

const skillCategories = require("../data/skillCategories");
const questionBank = require("../data/Question");

const User = require("../models/User");
const SkillToProvide = require("../models/SkillToProvide");
const SkillRequest = require("../models/SkillRequest");


// =====================================================
// 🔹 GET ALL CATEGORIES
// =====================================================
router.get("/categories", (req, res) => {
  try {
    res.json(Object.keys(skillCategories));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// 🔹 GET SKILLS BY CATEGORY
// =====================================================
router.get("/skills/:category", (req, res) => {
  try {
    const requestedCategory = req.params.category.toLowerCase();

    const matchedCategory = Object.keys(skillCategories).find(
      key => key.toLowerCase() === requestedCategory
    );

    if (!matchedCategory) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.json(skillCategories[matchedCategory]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// 🔹 GET QUESTIONS (LOCAL ONLY FOR REACT, JAVA, NODE)
// =====================================================
router.get("/questions/:skill", async (req, res) => {
  try {
    const skill = req.params.skill.toLowerCase();

    let finalQuestions = [];

    // ✅ Use local questions for React, Java, and Node
    if (["react", "java", "node"].includes(skill)) {
      if (!questionBank[skill] || questionBank[skill].length === 0) {
        return res.status(404).json({ message: `No questions available for ${skill}` });
      }
      finalQuestions = questionBank[skill].slice(0, 5); // take first 5
    } else {
      // For other skills, keep API + local fallback
      const categoryMap = {
        react: 18,
        java: 18,
        node: 18,
        mathematics: 19,
        physics: 17,
        accounting: 9,
        marketing: 9,
        photoshop: 9,
        "ui design": 9,
        "public speaking": 9,
        leadership: 9,
        electrician: 9,
        plumbing: 9
      };

      const categoryId = categoryMap[skill] || 9;
      let apiQuestions = [];

      try {
        const response = await axios.get(
          `https://opentdb.com/api.php?amount=5&category=${categoryId}&type=multiple`
        );
        if (response.data?.results) apiQuestions = response.data.results;
      } catch (err) {
        console.log("⚠ API failed, using local questions");
      }

      finalQuestions = [...apiQuestions];

      if (finalQuestions.length < 5 && questionBank[skill]) {
        finalQuestions.push(
          ...questionBank[skill].slice(0, 5 - finalQuestions.length)
        );
      }
    }

    if (finalQuestions.length === 0) {
      return res.status(404).json({ message: "No questions available" });
    }

    res.json(finalQuestions);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// =====================================================
// 🔹 SUBMIT TEST
// =====================================================
router.post("/submit-test", async (req, res) => {
  try {
    const { userId, skill, answers, questions } = req.body;

    if (!userId || !skill || !answers || !questions) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    let score = 0;

    questions.forEach((q, index) => {
      if (answers[index] === q.correct_answer) {
        score++;
      }
    });

    const passed = score >= 3;

    if (passed) {
      const existing = await SkillToProvide.findOne({
        userId,
        skillName: skill
      });

      if (!existing) {
        await SkillToProvide.create({
          userId,
          skillName: skill,
          verified: true,
          score,
          lastAttempt: new Date()
        });
      }
    }

    res.json({
      score,
      total: questions.length,
      passed,
      message: passed
        ? "Skill verified successfully"
        : "Test failed. Try again."
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// 🔹 GET PROVIDED SKILLS BY USER
// =====================================================
router.get("/provided/:userId", async (req, res) => {
  try {
    const skills = await SkillToProvide.find({
      userId: req.params.userId
    });

    res.json(skills);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// 🔹 GET AVAILABLE SKILLS (OTHER USERS)
// =====================================================
router.get("/available/:userId", async (req, res) => {
  try {
    const skills = await SkillToProvide.find({
      userId: { $ne: req.params.userId }
    })
      .populate("userId", "name")
      .lean();

    res.json(skills);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// 🔹 SEND SKILL REQUEST
// =====================================================
router.post("/request", async (req, res) => {
  try {
    const { skillId, requesterId, providerId } = req.body;

    if (!skillId || !requesterId || !providerId) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const existing = await SkillRequest.findOne({
      skillId,
      requesterId
    });

    if (existing) {
      return res.status(400).json({ message: "Already requested" });
    }

    const request = await SkillRequest.create({
      skillId,
      requesterId,
      providerId,
      status: "pending"
    });

    res.json(request);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// 🔹 GET PROVIDER REQUESTS
// =====================================================
// =====================================================
// 🔹 GET ALL PROVIDER REQUESTS (Pending + Accepted)
// =====================================================
router.get("/requests/:providerId", async (req, res) => {
  try {
    const requests = await SkillRequest.find({
      providerId: req.params.providerId
    })
      .populate("requesterId", "name")
      .populate("skillId", "skillName")
      .sort({ createdAt: -1 });

    res.json(requests);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET MY SENT REQUESTS
router.get("/my-requests/:userId", async (req, res) => {
  try {
    const requests = await SkillRequest.find({
      requesterId: req.params.userId
    })
    .populate("providerId", "name")
    .populate("skillId", "skillName");

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// 🔹 ACCEPT / REJECT REQUEST
// =====================================================
router.post("/request/respond", async (req, res) => {
  try {
    const { requestId, action } = req.body;

    if (!["accepted", "rejected"].includes(action)) {
      return res.status(400).json({ message: "Invalid action" });
    }

    const request = await SkillRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    request.status = action;
    await request.save();

    res.json({ message: `Request ${action}` });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// 🔹 CHECK CHAT PERMISSION
// =====================================================
router.get("/chat-allowed/:user1/:user2", async (req, res) => {
  try {
    const { user1, user2 } = req.params;

    const accepted = await SkillRequest.findOne({
      $or: [
        { requesterId: user1, providerId: user2 },
        { requesterId: user2, providerId: user1 }
      ],
      status: "accepted"
    });

    res.json({ allowed: !!accepted });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


module.exports = router;