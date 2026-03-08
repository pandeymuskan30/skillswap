import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/requests.css";

const Requests = () => {
  const [providerRequests, setProviderRequests] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const storedUser = JSON.parse(localStorage.getItem("user"));
  const myId = storedUser?._id || storedUser?.id;

  /* =========================
     FETCH REQUESTS
  ========================= */
  useEffect(() => {
    if (!myId) return;

    const fetchAll = async () => {
      try {
        const providerRes = await axios.get(
  `${process.env.REACT_APP_API_URL}/api/skills/requests/${myId}`
        );

        const myRes = await axios.get(
  `${process.env.REACT_APP_API_URL}/api/skills/my-requests/${myId}`
        );

        setProviderRequests(providerRes.data || []);
        setMyRequests(myRes.data || []);
      } catch (err) {
        console.error("Error fetching requests:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [myId]);

  /* =========================
     ACCEPT / REJECT
  ========================= */
  const handleResponse = async (
    requestId,
    action,
    otherUserId,
    skillId
  ) => {
    try {
      await axios.post(
  `${process.env.REACT_APP_API_URL}/api/skills/request/respond`,
        { requestId, action }
      );

      // Update UI
      setProviderRequests((prev) =>
        prev.map((req) =>
          req._id === requestId
            ? { ...req, status: action }
            : req
        )
      );

      alert(`Request ${action}`);

      // If accepted → Open Chat
      if (action === "accepted") {
        navigate(`/chat/${otherUserId}/${skillId}`);
      }
    } catch (err) {
      console.error("Error responding:", err);
    }
  };

  if (loading) return <div>Loading...</div>;

  const pending = providerRequests.filter(
    (r) => r.status === "pending"
  );

  const accepted = providerRequests.filter(
    (r) => r.status === "accepted"
  );

  return (
    <div className="requests-container">
      <h2>📩 Skill Requests</h2>

      {/* ================= PENDING ================= */}
      <h3>🟡 Pending Requests</h3>
      {pending.length === 0 ? (
        <p>No pending requests.</p>
      ) : (
        pending.map((req) => (
          <div key={req._id} className="request-card">
            <h4>{req.skillId?.skillName}</h4>
            <p>👤 {req.requesterId?.name}</p>

            <div className="btn-group">
              <button
                className="accept-btn"
                onClick={() =>
                  handleResponse(
                    req._id,
                    "accepted",
                    req.requesterId?._id,
                    req.skillId?._id
                  )
                }
              >
                Accept
              </button>

              <button
                className="reject-btn"
                onClick={() =>
                  handleResponse(req._id, "rejected")
                }
              >
                Reject
              </button>
            </div>
          </div>
        ))
      )}

      {/* ================= ACCEPTED ================= */}
      <h3>🟢 Accepted Requests</h3>
      {accepted.length === 0 ? (
        <p>No accepted requests.</p>
      ) : (
        accepted.map((req) => (
          <div
            key={req._id}
            className="request-card accepted"
          >
            <h4>{req.skillId?.skillName}</h4>
            <p>👤 {req.requesterId?.name}</p>

            <div className="btn-group">
              {/* CHAT BUTTON */}
              <button
                className="chat-btn"
                onClick={() =>
                  navigate(
                    `/chat/${req.requesterId?._id}/${req.skillId?._id}`
                  )
                }
              >
                💬 Chat
              </button>

              
            </div>
          </div>
        ))
      )}

      {/* ================= MY SENT REQUESTS ================= */}
      <h3>📤 My Sent Requests</h3>
      {myRequests.length === 0 ? (
        <p>No sent requests.</p>
      ) : (
        myRequests.map((req) => (
          <div key={req._id} className="request-card">
            <h4>{req.skillId?.skillName}</h4>
            <p>👤 Provider: {req.providerId?.name}</p>
            <p>Status: {req.status}</p>

            {req.status === "accepted" && (
              <div className="btn-group">
                {/* CHAT BUTTON */}
                <button
                  className="chat-btn"
                  onClick={() =>
                    navigate(
                      `/chat/${req.providerId?._id}/${req.skillId?._id}`
                    )
                  }
                >
                  💬 Chat
                </button>
                
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default Requests;