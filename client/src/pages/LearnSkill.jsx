import { useEffect, useState } from "react";
import axios from "axios";
import "../styles/learn.css";

const Learn = () => {
  const [user, setUser] = useState(null);
  const [skills, setSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState("");
  const [providers, setProviders] = useState([]);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) {
      setUser(storedUser);
      setSkills(storedUser.skillsToLearn || []);
    }
  }, []);

  // ===============================
  // 🔹 Fetch Providers
  // ===============================
  const fetchProviders = async (skill) => {
    try {
      const res = await axios.get(
  `${process.env.REACT_APP_API_URL}/api/skills/providers/${skill}`
      );
      setProviders(res.data);
      setSelectedSkill(skill);
    } catch (error) {
      console.error("Failed to fetch providers", error);
    }
  };

  // ===============================
  // 🔹 Send Request
  // ===============================
  const sendRequest = async (providerId) => {
    try {
await axios.post(`${process.env.REACT_APP_API_URL}/api/requests/send`, {
        learnerId: user.id || user._id,
        providerId,
        skill: selectedSkill
      });

      alert("Request sent successfully!");
    } catch (error) {
      console.error("Failed to send request", error);
    }
  };

  return (
    <div className="learn-container">
      <h2>Learn Skills</h2>

      {/* ================= Skill List ================= */}
      <div className="skill-list">
        <h3>Your Learning Skills</h3>

        {skills.length > 0 ? (
          skills.map((skill, index) => (
            <button
              key={index}
              className="skill-button"
              onClick={() => fetchProviders(skill)}
            >
              {skill}
            </button>
          ))
        ) : (
          <p>No skills added to learn.</p>
        )}
      </div>

      {/* ================= Providers Section ================= */}
      {selectedSkill && (
        <div className="providers-section">
          <h3>Providers for "{selectedSkill}"</h3>

          {providers.length > 0 ? (
            providers.map((provider) => (
              <div key={provider._id} className="provider-card">
                <p><strong>{provider.userId.name}</strong></p>
                <p>{provider.userId.email}</p>

                <button
                  onClick={() => sendRequest(provider.userId._id)}
                >
                  Request to Learn
                </button>
              </div>
            ))
          ) : (
            <p>No verified providers found.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Learn;
