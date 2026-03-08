import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";
import "../styles/navbar.css";



/* ===============================
   SINGLE SOCKET INSTANCE
================================ */
const socket = io(process.env.REACT_APP_API_URL, {
  transports: ["websocket", "polling"],
  autoConnect: true,
  withCredentials: true
});

const Navbar = () => {

  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const socketRegistered = useRef(false);

  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user"));
  const isLoggedIn = !!user;
  const isAdmin = user?.role === "admin";
  const myId = user?._id || user?.id;

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  );

  /* ===============================
     DARK MODE
  =============================== */
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  /* ===============================
     CLOSE MENUS ON ROUTE CHANGE
  =============================== */
  useEffect(() => {
    setOpen(false);
    setProfileOpen(false);
    setNotifyOpen(false);
  }, [location]);

  /* ===============================
     REGISTER USER SOCKET
  =============================== */
  useEffect(() => {

    if (!myId) return;

    if (!socketRegistered.current) {
      socket.emit("registerUser", myId.toString());
      socketRegistered.current = true;
    }

  }, [myId]);

  /* ===============================
     SOCKET MESSAGE NOTIFICATION
  =============================== */
  useEffect(() => {

    if (!myId) return;

    const handleReceiveMessage = (data) => {

      const activeRoom = localStorage.getItem("activeRoom");

      const receiverId = data.receiver?.toString();
      const userId = myId?.toString();

      // Only show notification if user is receiver and not in chat
      if (receiverId === userId && activeRoom !== data.roomId) {

        setNotifications((prev) => [

          ...prev,

          {
            type: "message",
            id: data._id,
            sender: data.sender,
            text: data.text,
            skillId: data.skillId,
            roomId: data.roomId
          }

        ]);

      }

    };

    socket.on("receiveMessage", handleReceiveMessage);

    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
    };

  }, [myId]);

  /* ===============================
     FETCH OTHER NOTIFICATIONS
  =============================== */
  useEffect(() => {

    if (!myId) return;

    const fetchNotifications = async () => {

      try {

        let allNotifications = [];

        /* ===== Skill Requests ===== */
        if (user?.role !== "learner") {

          try {

            const reqRes = await axios.get(
              `${process.env.REACT_APP_API_URL}/api/skills/requests/${myId}`
            );

            const pendingRequests = reqRes.data
              .filter((r) => r.status === "pending")
              .map((r) => ({
                type: "request",
                id: r._id,
                name: r.requesterId?.name,
                skill: r.skillId?.skillName
              }));

            allNotifications = [...allNotifications, ...pendingRequests];

          } catch (err) {
            console.log("Request notification error");
          }

        }

        /* ===== Evaluation Notifications ===== */

        try {

          const evalRes = await axios.get(
            `${process.env.REACT_APP_API_URL}/api/evaluation/learner-notifications/${myId}`
          );

          const evaluationNotifications = evalRes.data.map((e) => ({
            type: "evaluation",
            id: e._id,
            lesson: e.lessonTitle,
            marks: e.marks,
            status: e.status
          }));

          allNotifications = [
            ...allNotifications,
            ...evaluationNotifications
          ];

        } catch (err) {
          console.log("Evaluation notification error");
        }

        /* ===== Combine Notifications ===== */

        setNotifications((prev) => [

          ...allNotifications,

          ...prev.filter((n) => n.type === "message")

        ]);

      } catch (err) {

        console.error("Notification error:", err);

      }

    };

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 10000);

    return () => clearInterval(interval);

  }, [myId, user]);

  /* ===============================
     LOGOUT
  =============================== */
  const handleLogout = () => {

    localStorage.removeItem("user");
    localStorage.removeItem("activeRoom");

    navigate("/login");

  };

  return (

    <nav className="navbar">

      <div className="nav-brand">
        <Link to="/">SkillSwap</Link>
      </div>

      <div className={`nav-links ${open ? "active" : ""}`}>

        <Link to="/">Home</Link>

        {isLoggedIn && (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/provide">Provide Skills</Link>
            <Link to="/requests">Requests</Link>
            <Link to="/feedback">Feedback</Link>
            <Link to="/upload-lesson">Upload Lesson</Link>
            <Link to="/submit-work">Submit Work</Link>
            <Link to="/view-submissions">Submissions</Link>
            <Link to="/skill-playground">Skill Playground</Link>

            {isAdmin && (
              <Link to="/admin">Admin Dashboard</Link>
            )}
          </>
        )}

        {!isLoggedIn && <Link to="/login">Login</Link>}

      </div>

      {isLoggedIn && (

        <div className="nav-actions">

          {/* Dark Mode */}
          <button
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? "☀️" : "🌙"}
          </button>

          {/* Notification */}

          <div className="notification-container">

            <span
              className="notification"
              onClick={() => setNotifyOpen(!notifyOpen)}
            >

              🔔

              {notifications.length > 0 && (
                <span className="badge">
                  {notifications.length}
                </span>
              )}

            </span>

            {notifyOpen && (

              <div className="notification-dropdown">

                {notifications.length === 0 ? (

                  <p>No new notifications</p>

                ) : (

                  notifications.map((item) => (

                    <div
                      key={item.id}
                      className="notification-item"
                      onClick={() => {

                        setNotifications((prev) =>
                          prev.filter((n) => n.id !== item.id)
                        );

                        if (item.type === "request") {
                          navigate("/requests");
                        }

                        if (item.type === "evaluation") {
                          navigate("/submit-work");
                        }

                        if (item.type === "message") {
                          navigate(`/chat/${item.sender}/${item.skillId}`);
                        }

                        setNotifyOpen(false);

                      }}
                    >

                      {item.type === "request" && (
                        <>
                          <strong>{item.name}</strong> requested
                          <br />
                          <span>{item.skill}</span>
                        </>
                      )}

                      {item.type === "evaluation" && (
                        <>
                          🎓 Lesson <strong>{item.lesson}</strong> evaluated
                          <br />
                          <span>
                            Marks: {item.marks} | Status: {item.status}
                          </span>
                        </>
                      )}

                      {item.type === "message" && (
                        <>
                          💬 New Message
                          <br />
                          <span>{item.text || "File received"}</span>
                        </>
                      )}

                    </div>

                  ))

                )}

              </div>

            )}

          </div>

          {/* Profile */}

          <div
            className="profile"
            onClick={() => setProfileOpen(!profileOpen)}
          >

            <span className="avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </span>

            {profileOpen && (

              <div className="profile-dropdown">

                <Link to="/profile">My Profile</Link>

                {isAdmin && (
                  <Link to="/admin">Admin Dashboard</Link>
                )}

                <button onClick={handleLogout}>
                  Logout
                </button>

              </div>

            )}

          </div>

        </div>

      )}

      <div
        className="hamburger"
        onClick={() => setOpen(!open)}
      >
        ☰
      </div>

    </nav>

  );

};

export default Navbar;