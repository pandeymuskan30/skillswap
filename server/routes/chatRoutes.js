const express = require("express");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const Message = require("../models/Message");

const router = express.Router();

/* =========================
   Cloudinary Configuration
========================= */
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

/* =========================
   Multer + Cloudinary Setup
========================= */
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: "chat_uploads",
    resource_type: "auto",
    allowed_formats: ["jpg", "jpeg", "png", "pdf", "doc", "docx"],
    public_id:
      "chat_" + Date.now() + "_" + file.originalname.split(".")[0],
  }),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});



/* =========================
   Get Messages By Room
========================= */
router.get("/:roomId", async (req, res) => {
  try {
    const messages = await Message.find({
      roomId: req.params.roomId,
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   Send Text Message
========================= */
router.post("/text", async (req, res) => {
  try {
    const { sender, receiver, skillId, text } = req.body;

    const roomId =
      [sender, receiver].sort().join("_") + "_" + skillId;

    const newMessage = await Message.create({
      sender,
      receiver,
      skillId,
      roomId,
      text,
    });

    res.json(newMessage);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   Upload File Message
========================= */
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const { sender, receiver, skillId } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const roomId =
      [sender, receiver].sort().join("_") + "_" + skillId;

    const newMessage = await Message.create({
      sender,
      receiver,
      skillId,
      roomId,
      file: req.file.path,              // Cloudinary URL
      fileType: req.file.mimetype,
      fileName: req.file.originalname,  // original file name
      public_id: req.file.filename,     // IMPORTANT for delete
    });

    res.json(newMessage);
  } catch (err) {
    console.error("Upload Error:", err);
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   Delete Single Message
========================= */
router.delete("/message/:id", async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    // Delete from Cloudinary if file exists
    if (message.public_id && message.public_id !== "") {
      await cloudinary.uploader.destroy(message.public_id);
    }

    await Message.findByIdAndDelete(req.params.id);

    res.json({ message: "Message deleted successfully" });
  } catch (err) {
    console.error("Delete Error:", err);
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   Delete Entire Chat Room
========================= */
router.delete("/room/:roomId", async (req, res) => {
  try {
    const messages = await Message.find({
      roomId: req.params.roomId,
    });

    for (let msg of messages) {
      if (msg.public_id && msg.public_id !== "") {
        await cloudinary.uploader.destroy(msg.public_id);
      }
    }

    await Message.deleteMany({ roomId: req.params.roomId });

    res.json({ message: "Chat deleted successfully" });
  } catch (err) {
    console.error("Room Delete Error:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;