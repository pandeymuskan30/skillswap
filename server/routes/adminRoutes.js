const express = require("express");
const router = express.Router();
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// GET all users
router.get("/users", authMiddleware, adminMiddleware, async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
});

// DELETE user
router.delete("/users/:id", authMiddleware, adminMiddleware, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "User deleted successfully" });
});


router.put("/users/:id/role", authMiddleware, adminMiddleware, async (req, res) => {
  try {

    const { role } = req.body;

    const updatedUser = await User.findOneAndUpdate(
      { _id: req.params.id },
      { role: role },
      { returnDocument: "after" } // ✅ new recommended option
    ).select("-password");

    res.json(updatedUser);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating role" });
  }
});

module.exports = router;
