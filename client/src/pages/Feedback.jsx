import React, { useState } from "react";
import axios from "axios";
import "../styles/feedback.css";

const Feedback = () => {

  const user = JSON.parse(localStorage.getItem("user"));

  const [formData, setFormData] = useState({
    user: user?._id,
    name: user?.name || "",
    email: user?.email || "",
    role: "",
    overallSatisfaction: 0,
    wouldSwapAgain: "",
    mostValuable: "",
    suggestions: ""
  });

  const [submitted, setSubmitted] = useState(false);

  /* ==========================
     Handle Input Change
  ========================== */
  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });

  };

  /* ==========================
     Handle Star Rating
  ========================== */
  const handleStarClick = (value) => {

    setFormData({
      ...formData,
      overallSatisfaction: value
    });

  };

  /* ==========================
     Submit Feedback
  ========================== */
  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!formData.role || !formData.overallSatisfaction || !formData.wouldSwapAgain) {
      alert("Please fill required fields");
      return;
    }

    try {

      await axios.post(
  `${process.env.REACT_APP_API_URL}/api/feedback`,
  {
    user: user?._id,
    name: user?.name,
    email: user?.email,
    ...formData
  }
);

      setSubmitted(true);

    } catch (error) {

      console.log(error);
      alert("Error submitting feedback");

    }

  };

  /* ==========================
     Thank You Page
  ========================== */

  if (submitted) {
    return (
      <div className="feedback-container">
        <div className="feedback-card">
          <h2>Thank You 🌟</h2>
          <p>Your feedback has been submitted successfully.</p>
        </div>
      </div>
    );
  }

  return (

    <div className="feedback-container">

      <div className="feedback-card">

        <h2>SkillSwap Feedback</h2>

        <form onSubmit={handleSubmit}>

          {/* Role */}
          <div className="form-group">

            <label>Your Role *</label>

            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="">Select...</option>
              <option value="teacher">Teacher</option>
              <option value="learner">Learner</option>
              <option value="both">Both</option>
            </select>

          </div>


          {/* Star Rating */}
          <div className="form-group">

            <label>Overall Satisfaction *</label>

            <div className="star-rating">

              {[1,2,3,4,5].map((star)=>(
                <span
                  key={star}
                  className={star <= formData.overallSatisfaction ? "star filled" : "star"}
                  onClick={()=>handleStarClick(star)}
                >
                  ★
                </span>
              ))}

            </div>

          </div>


          {/* Would Swap Again */}
          <div className="form-group">

            <label>Would you swap again? *</label>

            <select
              name="wouldSwapAgain"
              value={formData.wouldSwapAgain}
              onChange={handleChange}
              required
            >
              <option value="">Select...</option>
              <option value="yes">Yes, definitely</option>
              <option value="maybe">Maybe</option>
              <option value="no">No</option>
            </select>

          </div>


          {/* Most Valuable */}
          <div className="form-group">

            <label>Most Valuable Part</label>

            <textarea
              name="mostValuable"
              value={formData.mostValuable}
              onChange={handleChange}
              rows="3"
              placeholder="Example: clear explanation, practical tips..."
            />

          </div>


          {/* Suggestions */}
          <div className="form-group">

            <label>Suggestions</label>

            <textarea
              name="suggestions"
              value={formData.suggestions}
              onChange={handleChange}
              rows="3"
              placeholder="Suggestions for improvement..."
            />

          </div>


          {/* Submit */}
          <button className="submit-btn" type="submit">
            Submit Feedback
          </button>

        </form>

      </div>

    </div>

  );

};

export default Feedback;