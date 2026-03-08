import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [providedSkills, setProvidedSkills] = useState([]);
  const [availableSkills, setAvailableSkills] = useState([]);
  const [requestedSkills, setRequestedSkills] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // ===============================
  // 🔹 Load User & Fetch Skills
  // ===============================
  useEffect(() => {
    const loadDashboard = async () => {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        navigate("/login");
        return;
      }

      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

      const userId = parsedUser._id || parsedUser.id;

      try {
        const [providedRes, availableRes] = await Promise.all([
          axios.get(`${process.env.REACT_APP_API_URL}/api/skills/provided/${userId}`),
          axios.get(`${process.env.REACT_APP_API_URL}/api/skills/available/${userId}`)
        ]);

        setProvidedSkills(providedRes.data);
        setAvailableSkills(availableRes.data);
      } catch (err) {
        console.error("Error loading dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  // ===============================
  // 🔥 SMART INSTANT MATCH LOGIC
  // ===============================
  const calculateMatchScore = (skill) => {
    let score = 0;

    providedSkills.forEach((mySkill) => {
      if (
        skill.skillName?.toLowerCase() ===
        mySkill.skillName?.toLowerCase()
      ) {
        score += 50;
      }
    });

    // Bonus if verified
    if (skill.verified) score += 20;

    return Math.min(score, 100);
  };

  const instantMatches = availableSkills
    .map((skill) => ({
      ...skill,
      matchScore: calculateMatchScore(skill)
    }))
    .filter((skill) => skill.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore);

  // ===============================
  // 🔹 Request Skill
  // ===============================
  const requestSkill = async (skill) => {
    if (!user) return;

    const requesterId = user._id || user.id;
    const providerId =
      typeof skill.userId === "object"
        ? skill.userId._id
        : skill.userId;

    if (!skill?._id || !requesterId || !providerId) {
      alert("Missing data!");
      return;
    }

    try {
await axios.post(`${process.env.REACT_APP_API_URL}/api/skills/request`, {
          skillId: skill._id,
        requesterId,
        providerId
      });

      setRequestedSkills((prev) => [...prev, skill._id]);
      alert("Request Sent ✅");
    } catch (err) {
      alert(err.response?.data?.message || "Request failed");
    }
  };

  // ===============================
  // 🔎 Filter Skills
  // ===============================
  const filteredSkills = availableSkills.filter((skill) => {
    const searchTerm = search.trim().toLowerCase();

    if (!searchTerm) return true;

    const skillName = skill.skillName?.toLowerCase() || "";
    const providerName = skill.userId?.name?.toLowerCase() || "";

    return (
      skillName.includes(searchTerm) ||
      providerName.includes(searchTerm)
    );
  });

  if (loading)
    return <div className="dashboard-container">Loading...</div>;
  if (!user) return null;

  return (
    <div className="dashboard-container">
      <h2>Welcome, {user.name} 👋</h2>

      {/* 🔎 Search */}
      <input
        type="text"
        placeholder="Search by skill or provider..."
        className="search-input"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="dashboard-grid">

        {/* ================= PROVIDED ================= */}
        <div className="dashboard-card">
          <h3>🎓 Skills You Provide</h3>

          {providedSkills.length > 0 ? (
            <ul>
              {providedSkills.map((skill) => (
                <li key={skill._id}>
                  {skill.skillName}
                  {skill.verified && (
                    <span className="verified-badge"> ✔ Verified</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>No skills added.</p>
          )}
        </div>

      </div>

      {/* ================= SMART INSTANT MATCH ================= */}
      <div className="dashboard-card full-width">
        <h3>🔥 Smart Skill Swap Matches</h3>

        {instantMatches.length > 0 ? (
          <div className="available-grid">
            {instantMatches.map((skill) => (
              <div key={skill._id} className="skill-box">
                <h4>{skill.skillName}</h4>
                <p>👤 {skill.userId?.name}</p>

                <p className="match-score">
                  🎯 Match Score: <strong>{skill.matchScore}%</strong>
                </p>

                {skill.matchScore >= 70 && (
                  <p className="perfect-match">⭐ Perfect Match</p>
                )}

                <div className="skill-actions">
                  <button
                    className="request-btn"
                    disabled={requestedSkills.includes(skill._id)}
                    onClick={() => requestSkill(skill)}
                  >
                    {requestedSkills.includes(skill._id)
                      ? "Requested"
                      : "Swap Skill"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No smart matches found. Add more skills 🚀</p>
        )}
      </div>

      {/* ================= AVAILABLE ================= */}
      <div className="dashboard-card full-width">
        <h3>🌍 Available Skills From Other Users</h3>

        {filteredSkills.length > 0 ? (
          <div className="available-grid">
            {filteredSkills.map((skill) => (
              <div key={skill._id} className="skill-box">
                <h4>{skill.skillName}</h4>
                <p>👤 {skill.userId?.name}</p>

                <div className="skill-actions">
                  <button
                    className="request-btn"
                    disabled={requestedSkills.includes(skill._id)}
                    onClick={() => requestSkill(skill)}
                  >
                    {requestedSkills.includes(skill._id)
                      ? "Requested"
                      : "Request"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No skills found.</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;