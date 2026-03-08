import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";
import "../styles/chat.css";

const socket = io(process.env.REACT_APP_API_URL);

const servers = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

const Chat = () => {
  const { userId, skillId } = useParams();

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [file, setFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  const [screenSharer, setScreenSharer] = useState(null); // null | userId

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnection = useRef(null);
  const localScreenStream = useRef(null);

  const messagesEndRef = useRef(null);

  const storedUser = JSON.parse(localStorage.getItem("user"));
  const myId = storedUser?._id || storedUser?.id;

  const roomId =
    myId && userId && skillId
      ? [myId, userId].sort().join("_") + "_" + skillId
      : null;

  // Auto scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ────────────────────────────────────────────────
  //  Socket listeners + cleanup
  // ────────────────────────────────────────────────
  useEffect(() => {
    if (!roomId) return;

    socket.emit("joinRoom", roomId);

    // Text / file messages
    socket.on("receiveMessage", (data) => {
      if (data.roomId === roomId) {
        setMessages((prev) => [...prev, data]);
      }
    });

    // Screen share status
    socket.on("screenShareStarted", ({ userId }) => {
      setScreenSharer(userId);
    });

    socket.on("screenShareStopped", () => {
      setScreenSharer(null);

      // Clean remote video when share stops
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = null;
      }
    });

    // ── Offer (→ viewer receives this)
    socket.on("offer", async ({ offer }) => {
      try {
        // Close old connection if exists
        if (peerConnection.current) {
          peerConnection.current.close();
        }

        peerConnection.current = new RTCPeerConnection(servers);

        peerConnection.current.ontrack = (event) => {
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = event.streams[0];
          }
        };

        peerConnection.current.onicecandidate = (event) => {
          if (event.candidate) {
            socket.emit("iceCandidate", {
              candidate: event.candidate,
              roomId,
            });
          }
        };

        await peerConnection.current.setRemoteDescription(
          new RTCSessionDescription(offer)
        );

        const answer = await peerConnection.current.createAnswer();
        await peerConnection.current.setLocalDescription(answer);

        socket.emit("answer", { answer, roomId });
      } catch (err) {
        console.error("Error handling offer:", err);
      }
    });

    // ── Answer (→ sharer receives this)
    socket.on("answer", async ({ answer }) => {
      try {
        if (!peerConnection.current) return;
        await peerConnection.current.setRemoteDescription(
          new RTCSessionDescription(answer)
        );
      } catch (err) {
        console.error("Error handling answer:", err);
      }
    });

    // ── ICE candidates
    socket.on("iceCandidate", async ({ candidate }) => {
      try {
        if (!peerConnection.current) return;
        await peerConnection.current.addIceCandidate(
          new RTCIceCandidate(candidate)
        );
      } catch (err) {
        console.error("ICE candidate error:", err);
      }
    });

    // Cleanup
    return () => {
      socket.off("receiveMessage");
      socket.off("screenShareStarted");
      socket.off("screenShareStopped");
      socket.off("offer");
      socket.off("answer");
      socket.off("iceCandidate");

      // Close peer connection & stream on unmount / room change
      if (peerConnection.current) {
        peerConnection.current.close();
        peerConnection.current = null;
      }
      if (localScreenStream.current) {
        localScreenStream.current.getTracks().forEach((t) => t.stop());
        localScreenStream.current = null;
      }
    };
  }, [roomId]);

  // Fetch old messages
  useEffect(() => {
    if (!roomId) return;

    const fetchMessages = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/chat/${roomId}`);
        setMessages(res.data || []);
      } catch (err) {
        console.error("Fetch messages error:", err);
      }
    };

    fetchMessages();
  }, [roomId]);

  useEffect(() => {
  if (!roomId) return;

  // ✅ Save active room
  localStorage.setItem("activeRoom", roomId);

  return () => {
    // ✅ Remove when leaving chat
    localStorage.removeItem("activeRoom");
  };
}, [roomId]);

  // ────────────────────────────────────────────────
  // Start Screen Share – only if nobody is sharing
  // ────────────────────────────────────────────────
      // ────────────────────────────────────────────────
// Start Screen Share – only if nobody is sharing
// ────────────────────────────────────────────────
const startScreenShare = async () => {
  if (screenSharer) {
    alert("Someone is already sharing their screen.");
    return;
  }

  try {
    // Create peer connection here (since no video call)
    peerConnection.current = new RTCPeerConnection(servers);

    peerConnection.current.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("iceCandidate", {
          candidate: event.candidate,
          roomId,
        });
      }
    };

    // Capture screen WITH audio
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: true,
    });

    localScreenStream.current = stream;

    // Show preview
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream;
    }

    // Add tracks to connection
    stream.getTracks().forEach((track) => {
      peerConnection.current.addTrack(track, stream);
    });

    // Create WebRTC offer
    const offer = await peerConnection.current.createOffer();
    await peerConnection.current.setLocalDescription(offer);

    socket.emit("offer", { offer, roomId });
    socket.emit("screenShareStarted", { roomId, userId: myId });

    // Stop when user presses browser stop button
    stream.getVideoTracks()[0].onended = () => {
      stopScreenShare();
    };

  } catch (err) {
    console.error("Screen share failed:", err);
    alert(`Screen share error: ${err.name} - ${err.message}`);
  }
};
  

  // ────────────────────────────────────────────────
  // Stop Screen Share
  // ────────────────────────────────────────────────
  const stopScreenShare = () => {
    if (localScreenStream.current) {
      localScreenStream.current.getTracks().forEach((track) => track.stop());
      localScreenStream.current = null;
    }

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }

    if (peerConnection.current) {
      peerConnection.current.close();
      peerConnection.current = null;
    }

    socket.emit("screenShareStopped", { roomId });

    setScreenSharer(null);
  };

  // ────────────────────────────────────────────────
  // Text message
  // ────────────────────────────────────────────────
  const sendMessage = () => {
    if (!message.trim()) return;

    const newMsg = {
      sender: myId,
      receiver: userId,
      skillId,
      text: message,
      roomId,
    };

    socket.emit("sendMessage", newMsg);
    setMessage("");
  };

  // ────────────────────────────────────────────────
  // File upload (unchanged)
  // ────────────────────────────────────────────────
  const sendFile = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("sender", myId);
    formData.append("receiver", userId);
    formData.append("skillId", skillId);
    formData.append("roomId", roomId);

    try {
      const res = await axios.post(
`${process.env.REACT_APP_API_URL}/api/chat/upload`,
        formData
      );

      socket.emit("sendMessage", res.data);
      setFile(null);
    } catch (err) {
      console.error("File upload error:", err);
      alert("Failed to upload file");
    }
  };

  // Delete single message (unchanged)
  const deleteMessage = async (id) => {
    if (!window.confirm("Delete this message?")) return;

    try {
      await axios.delete(`${process.env.REACT_APP_API_URL}/api/chat/message/${id}`);
      setMessages((prev) => prev.filter((msg) => msg._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // Delete whole chat (unchanged)
  const deleteChat = async () => {
    if (!window.confirm("Delete entire chat?")) return;

    try {
      await axios.delete(`${process.env.REACT_APP_API_URL}/api/chat/room/${roomId}`);
      setMessages([]);
    } catch (err) {
      console.error(err);
    }
  };

  if (!roomId) return <div>Loading...</div>;

  const iAmSharing = screenSharer === myId;
  const someoneElseIsSharing = screenSharer && screenSharer !== myId;

  return (
    <div className="chat-wrapper">
      {/* Header */}
      <div className="chat-header">
        <span>Chat</span>

        <button onClick={deleteChat}>Delete Chat</button>

        {!screenSharer && (
          <button onClick={startScreenShare}>🖥 Share Screen</button>
        )}

        {iAmSharing && (
          <button onClick={stopScreenShare}>🛑 Stop Sharing</button>
        )}

        {someoneElseIsSharing && (
          <button disabled>Screen is being shared</button>
        )}
      </div>

      {/* Screen Share Videos */}
      <div className="screen-share-container">
        {/* Local preview – only shown to sharer */}
        {iAmSharing && (
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            width="220"
            style={{ border: "2px solid #4caf50" }}
          />
        )}

        {/* Remote screen – shown to viewer */}
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          width={iAmSharing ? 400 : 600}
          style={{ border: "2px solid #2196f3" }}
        />
      </div>

      {/* Messages – unchanged */}
      <div className="chat-messages">
        {messages.map((msg) => (
          <div
            key={msg._id}
            className={`message ${
              msg.sender === myId ? "my-message" : "other-message"
            }`}
          >
            {msg.text && <p>{msg.text}</p>}

            {msg.file && (
              <>
                {msg.file.match(/\.(jpeg|jpg|png|gif|webp)$/i) ? (
                  <img
                    src={msg.file}
                    alt="chat"
                    className="chat-image"
                    onClick={() => setPreviewImage(msg.file)}
                  />
                ) : (
                  <a href={msg.file} target="_blank" rel="noreferrer">
                    📎 View File
                  </a>
                )}
              </>
            )}

            <span className="time">
              {msg.createdAt
                ? new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : ""}
            </span>

            {msg.sender === myId && (
              <button
                className="delete-btn"
                onClick={() => deleteMessage(msg._id)}
              >
                ❌
              </button>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Image Preview Modal – unchanged */}
      {previewImage && (
        <div className="image-modal" onClick={() => setPreviewImage(null)}>
          <img src={previewImage} alt="preview" />
        </div>
      )}

      {/* Input area – unchanged */}
      <div className="chat-input">
        <label className="file-label">
          📎
          <input
            type="file"
            hidden
            onChange={(e) => setFile(e.target.files[0])}
          />
        </label>

        <input
          type="text"
          placeholder="Type message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />

        <button onClick={sendMessage}>➤</button>

        {file && <button onClick={sendFile}>Upload</button>}
      </div>
    </div>
  );
};

export default Chat;