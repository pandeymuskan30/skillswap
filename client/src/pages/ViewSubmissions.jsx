import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import "../styles/viewSubmissions.css";

const ViewSubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [filteredSubmissions, setFilteredSubmissions] = useState([]);
  const [skills, setSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState("");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("latest");
  const [message, setMessage] = useState("");

  const storedUser = JSON.parse(localStorage.getItem("user"));
  const providerId = storedUser?._id || storedUser?.id;

  /* =========================
     FETCH SUBMISSIONS
  ========================= */
  const fetchSubmissions = useCallback(async () => {
    try {
      if (!providerId) {
        setMessage("User not logged in");
        return;
      }

      const res = await axios.get(
  `${process.env.REACT_APP_API_URL}/api/lesson/provider-submissions/${providerId}`
      );

      const updated = res.data.map((sub) => ({
        ...sub,
        marks: sub.evaluation?.marks || "",
        feedback: sub.evaluation?.feedback || "",
        status: sub.status || " "
      }));

      setSubmissions(updated);
      setFilteredSubmissions(updated);

      // Extract unique skills
      const uniqueSkills = [
        ...new Map(
          updated
            .filter((sub) => sub.lessonId?.skillId)
            .map((sub) => [
              sub.lessonId.skillId._id,
              sub.lessonId.skillId
            ])
        ).values()
      ];

      setSkills(uniqueSkills);

    } catch (err) {
      console.error(err);
      setMessage("Failed to load submissions");
    }
  }, [providerId]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  /* =========================
     FILTER + SEARCH + SORT
  ========================= */
  useEffect(() => {
    let updated = [...submissions];

    // Skill filter
    if (selectedSkill) {
      updated = updated.filter(
        (sub) => sub.lessonId?.skillId?._id === selectedSkill
      );
    }

    // Search
    if (search) {
      updated = updated.filter((sub) =>
        sub.learnerId?.name
          ?.toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    // Sort
    updated.sort((a, b) => {
      if (sortOrder === "latest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      } else {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
    });

    setFilteredSubmissions(updated);

  }, [selectedSkill, search, sortOrder, submissions]);

  /* =========================
     HANDLE INPUT CHANGE
  ========================= */
  const handleChange = (id, field, value) => {
    setSubmissions((prev) =>
      prev.map((sub) =>
        sub._id === id ? { ...sub, [field]: value } : sub
      )
    );
  };

  /* =========================
     SAVE EVALUATION
  ========================= */
  const saveEvaluation = async (sub) => {
    try {
      await axios.post(
  `${process.env.REACT_APP_API_URL}/api/evaluation/evaluate`,
        {
          submissionId: sub._id,
          providerId,
          marks: Number(sub.marks),
          feedback: sub.feedback,
          status: sub.status
        }
      );

      alert("Evaluation saved successfully ✅");

      fetchSubmissions(); // Refresh

    } catch (err) {
      console.error(err);
      alert("Failed to save evaluation");
    }
  };

  /* =========================
     ANALYTICS
  ========================= */
  const total = submissions.length;

  return (
<div className="view-submissions-container">
        <h2>My Lesson Submissions</h2>

      {message && <p>{message}</p>}

      {/* ANALYTICS */}
<div className="analytics-box">
          <strong>Total:</strong> {total} |{" "}
      </div>

      {/* FILTERS */}
<div className="filter-section">
          <label>Skill: </label>
        <select
          value={selectedSkill}
          onChange={(e) => setSelectedSkill(e.target.value)}
        >
          <option value="">All Skills</option>
          {skills.map((skill) => (
            <option key={skill._id} value={skill._id}>
              {skill.skillName}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Search by learner name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        >
          <option value="latest">Latest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {filteredSubmissions.length === 0 && (
        <p>No submissions found.</p>
      )}

      {filteredSubmissions.map((sub) => (
        <div
          key={sub._id}
          className="submission-card"
        >
          <h3>{sub.lessonId?.title}</h3>

          <p><strong>Skill:</strong> {sub.lessonId?.skillId?.skillName}</p>
          <p><strong>Learner:</strong> {sub.learnerId?.name}</p>

          <p>
            <strong>Status:</strong>{" "}
            <span style={{
              color:
                sub.status === "Approved" ? "green" :
                sub.status === "Rejected" ? "red" :
                "orange"
            }}>
              {sub.status}
            </span>
          </p>

          <p><strong>Answer:</strong></p>

          <div className="answer-box">
            {sub.answer}
          </div>

          {/* Evaluation */}
          <div>
            <label>Marks : </label>
            <input
              type="number"
              min="0"
              max="10"
              value={sub.marks}
              onChange={(e) =>
                handleChange(sub._id, "marks", e.target.value)
              }
            />

            <br /><br />

            <label>Feedback:</label><br />
            <textarea
              rows="3"
              style={{ width: "100%" }}
              value={sub.feedback}
              onChange={(e) =>
                handleChange(sub._id, "feedback", e.target.value)
              }
            />

            <br /><br />

            <label>Status: </label>
            <select
              value={sub.status}
              onChange={(e) =>
                handleChange(sub._id, "status", e.target.value)
              }
            >
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

            <br /><br />

            <button onClick={() => saveEvaluation(sub)}>
              Save Evaluation
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ViewSubmissions;