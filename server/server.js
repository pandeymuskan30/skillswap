const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const http = require("http");
const { Server } = require("socket.io");
const Message = require("./models/Message");

dotenv.config();

/* =======================
   Connect Database
======================= */
connectDB();

const app = express();

/* =======================
   Middlewares
======================= */
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json());

/* =======================
   Routes
======================= */
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/skills", require("./routes/skillRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));
app.use("/api/feedback", require("./routes/feedbackRoutes"));
app.use("/api/lesson", require("./routes/lessonRoutes"));
const evaluationRoutes = require("./routes/evaluationRoutes");
app.use("/api/evaluation", evaluationRoutes);


/* =======================
   Ping Route (Keep Server Awake)
======================= */
app.get("/ping", (req, res) => {
  console.log("Ping received:", new Date());
  res.status(200).json({
    message: "Server alive 🚀",
    time: new Date(),
  });
});

/* =======================
   Create HTTP Server
======================= */
const server = http.createServer(app);

/* =======================
   Socket.io Setup
======================= */
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST"],
  },
});

const onlineUsers = {};
/* =======================
   Socket Connection
======================= */
io.on("connection", (socket) => {
  console.log("🔌 User connected:", socket.id);

 socket.on("registerUser", (userId) => {
  if (!userId) return;

  onlineUsers[userId.toString()] = socket.id;

  console.log("👤 Registered:", userId);
});

  /* =======================
     JOIN CHAT ROOM
  ======================= */
  socket.on("joinRoom", (roomId) => {
    if (!roomId) return;
    socket.join(roomId);
    console.log("📦 Joined room:", roomId);
  });

  /* =======================
     SEND MESSAGE
  ======================= */
socket.on("sendMessage", async (data) => {
  try {

    // If message already exists (file upload case)
    if (data._id) {
      io.to(data.roomId).emit("receiveMessage", data);

      const receiverSocketId = onlineUsers[data.receiver];
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("receiveMessage", data);
      }

      return;
    }

    const { sender, receiver, skillId, text, file } = data;

    const roomId =
      [sender.toString(), receiver.toString()]
        .sort()
        .join("_") + "_" + skillId.toString();

    const newMessage = await Message.create({
      sender,
      receiver,
      skillId,
      roomId,
      text: text || "",
      file: file || "",
    });

    io.to(roomId).emit("receiveMessage", newMessage);

    const receiverSocketId = onlineUsers[receiver?.toString()];
    if (receiverSocketId && receiverSocketId !== socket.id) {
      io.to(receiverSocketId).emit("receiveMessage", newMessage);
    }

  } catch (error) {
    console.error("❌ Message Error:", error.message);
  }
});

  /* =======================
     SCREEN SHARE
  ======================= */


  // WebRTC Offer
  socket.on("offer", ({ offer, roomId }) => {
    socket.to(roomId).emit("offer", { offer });
  });

  // WebRTC Answer
  socket.on("answer", ({ answer, roomId }) => {
    socket.to(roomId).emit("answer", { answer });
  });

  // ICE Candidate
  socket.on("iceCandidate", ({ candidate, roomId }) => {
    socket.to(roomId).emit("iceCandidate", { candidate });
  });

  // Add this block – right after the other socket.on() handlers is fine
socket.on("clientReady", ({ roomId, userId }) => {
  // Forward to everyone else in the room (not to self)
  socket.to(roomId).emit("clientReady", { userId });
});

  // Call Events
  socket.on("call-user", ({ offer, roomId }) => {
    socket.to(roomId).emit("incoming-call", { offer });
  });

  

  // Screen Share Events
  socket.on("screenShareStarted", ({ roomId, userId }) => {
    socket.to(roomId).emit("screenShareStarted", userId);
  });

  socket.on("screenShareStopped", ({ roomId }) => {
    socket.to(roomId).emit("screenShareStopped");
  });

  /* =======================
     Disconnect
  ======================= */
  socket.on("disconnect", () => {
  for (let userId in onlineUsers) {
    if (onlineUsers[userId] === socket.id) {
      delete onlineUsers[userId];
      break;
    }
  }
});
});

/* =======================
   Start Server
======================= */
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});