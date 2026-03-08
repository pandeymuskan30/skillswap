import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import "../styles/adminfeedback.css";

const AdminFeedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    fetchFeedback();
  }, []);

  const fetchFeedback = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/feedback/all`);
      setFeedbacks(res.data || []);
    } catch (err) {
      console.error("Error fetching feedback:", err);
      setError("Failed to load feedback. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Filter + Sort
  const displayedFeedbacks = useMemo(() => {
    let result = [...feedbacks];

    // Search
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (fb) =>
          `${fb.user?.name || fb.name || ""}`.toLowerCase().includes(term) ||
          `${fb.user?.email || fb.email || ""}`.toLowerCase().includes(term) ||
          `${fb.suggestions || ""}`.toLowerCase().includes(term) ||
          `${fb.mostValuable || ""}`.toLowerCase().includes(term)
      );
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === "highest") return (b.overallSatisfaction || 0) - (a.overallSatisfaction || 0);
      if (sortBy === "lowest") return (a.overallSatisfaction || 0) - (b.overallSatisfaction || 0);
      return 0;
    });

    return result;
  }, [feedbacks, searchTerm, sortBy]);

  const averageRating = useMemo(() => {
    if (!feedbacks.length) return "0.0";
    const sum = feedbacks.reduce((acc, fb) => acc + Number(fb.overallSatisfaction || 0), 0);
    return (sum / feedbacks.length).toFixed(1);
  }, [feedbacks]);

  const downloadReport = () => {
    if (displayedFeedbacks.length === 0) {
      alert("No feedback available to download.");
      return;
    }

    const headers = [
      "Date",
      "Name",
      "Email",
      "Role",
      "Overall Satisfaction",
      "Would Swap Again",
      "Most Valuable",
      "Suggestions"
    ];

    const escapeCsv = (str) => `"${(str || "").toString().replace(/"/g, '""')}"`;

    const rows = displayedFeedbacks.map((fb) => [
      new Date(fb.createdAt).toISOString().slice(0, 19).replace("T", " "),
      escapeCsv(fb.user?.name || fb.name || "Unknown"),
      escapeCsv(fb.user?.email || fb.email || "Not provided"),
      escapeCsv(fb.role || "-"),
      fb.overallSatisfaction || "-",
      escapeCsv(fb.wouldSwapAgain ?? "-"),
      escapeCsv(fb.mostValuable || "-"),
      escapeCsv(fb.suggestions || "No suggestions")
    ]);

    const csv = [headers.join(","), ...rows.map(row => row.join(","))].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `feedback-report-${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="feedback-container">
      <div className="header-section">
        <h2>All User Feedback</h2>

        <div className="stats-and-controls">
          <div className="stat">
            Total: <strong>{feedbacks.length}</strong>
          </div>
          <div className="stat">
            Avg Rating: <strong>⭐ {averageRating}/5</strong>
          </div>

          <button
            className="btn refresh-btn"
            onClick={fetchFeedback}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>

          <button
            className="btn download-btn"
            onClick={downloadReport}
            disabled={loading || displayedFeedbacks.length === 0}
          >
            Download CSV Report
          </button>
        </div>
      </div>

      <div className="filters">
        <input
          type="text"
          className="search-input"
          placeholder="Search by name, email, comment..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          className="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="highest">Highest rating</option>
          <option value="lowest">Lowest rating</option>
        </select>
      </div>

      {loading ? (
        <div className="status-message">Loading feedback...</div>
      ) : error ? (
        <div className="status-message error">{error}</div>
      ) : displayedFeedbacks.length === 0 ? (
        <div className="status-message">
          {searchTerm ? "No matching feedback found" : "No feedback available yet"}
        </div>
      ) : (
        <div className="feedback-list">
          {displayedFeedbacks.map((fb) => (
            <div key={fb._id} className="feedback-card">
              <h3>User Details</h3>
              <p><strong>Name:</strong> {fb.user?.name || fb.name || "Unknown"}</p>
              <p><strong>Email:</strong> {fb.user?.email || fb.email || "Not provided"}</p>
              <hr />
              <p><strong>Role:</strong> {fb.role || "—"}</p>
              <p>
                <strong>Overall Satisfaction:</strong>{" "}
                <span className={Number(fb.overallSatisfaction) >= 4 ? "rating-good" : Number(fb.overallSatisfaction) <= 2 ? "rating-bad" : ""}>
                  ⭐ {fb.overallSatisfaction || "?"} / 5
                </span>
              </p>
              <p><strong>Would Swap Again:</strong> {fb.wouldSwapAgain ?? "—"}</p>
              <p><strong>Most Valuable:</strong> {fb.mostValuable || "—"}</p>
              <p><strong>Suggestions:</strong> {fb.suggestions || "No suggestions provided"}</p>
              <p className="feedback-date">
                {new Date(fb.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminFeedback;