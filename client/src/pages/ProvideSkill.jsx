import { useEffect, useState } from "react";
import axios from "axios";
import "../styles/provide.css";

const ProvideSkill = () => {
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const storedUser = JSON.parse(localStorage.getItem("user"));
  const userId = storedUser?._id || storedUser?.id;

  // =============================
  // 🔹 Decode HTML Entities
  // =============================
  const decodeHTML = (html) => {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
  };

  // =============================
  // 🔹 Load Categories
  // =============================
  useEffect(() => {
    axios
      .get(`${process.env.REACT_APP_API_URL}/api/skills/categories`)
      .then((res) => setCategories(res.data))
      .catch((err) => console.log(err));
  }, []);

  // =============================
  // 🔹 Load Skills
  // =============================
  const handleCategoryChange = async (category) => {
    try {
      setSelectedCategory(category);
      setSelectedSkill("");
      setQuestions([]);
      setResult(null);

      const res = await axios.get(
  `${process.env.REACT_APP_API_URL}/api/skills/skills/${category}`
      );

      setSkills(res.data);
    } catch (err) {
      console.log(err);
      alert("Failed to load skills");
    }
  };

  // =============================
  // 🔹 Start Test (OpenTDB)
  // =============================
  const startTest = async () => {
    if (!selectedSkill) {
      alert("Please select a skill");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.get(
  `${process.env.REACT_APP_API_URL}/api/skills/questions/${selectedSkill}`
      );

      // Format OpenTDB questions
      const formattedQuestions = res.data.map((q) => {
        const options = [
          ...q.incorrect_answers,
          q.correct_answer,
        ];

        // Shuffle options
        const shuffled = options.sort(() => Math.random() - 0.5);

        return {
          question: decodeHTML(q.question),
          options: shuffled.map((opt) => decodeHTML(opt)),
          correct_answer: decodeHTML(q.correct_answer),
        };
      });

      setQuestions(formattedQuestions);
      setAnswers([]);
      setResult(null);
      setLoading(false);

    } catch (err) {
      console.log(err.response?.data || err.message);
      alert("Failed to load questions");
      setLoading(false);
    }
  };

  // =============================
  // 🔹 Submit Test
  // =============================
  const submitTest = async () => {
    if (!userId) {
      alert("User not found. Please login again.");
      return;
    }

    if (answers.length !== questions.length) {
      alert("Please answer all questions.");
      return;
    }

    try {
      const res = await axios.post(
  `${process.env.REACT_APP_API_URL}/api/skills/submit-test`,        {
          userId,
          skill: selectedSkill,
          answers,
          questions, // send questions for answer checking
        }
      );

      setResult(res.data);
      setQuestions([]);

    } catch (err) {
      console.log(err.response?.data || err.message);
      alert("Test submission failed");
    }
  };

  return (
    <div className="provide-container">
      <h2>Skill Verification</h2>

      {/* Category Dropdown */}
      <select
        value={selectedCategory}
        onChange={(e) => handleCategoryChange(e.target.value)}
      >
        <option value="">Select Category</option>
        {categories.map((cat, index) => (
          <option key={index} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      {/* Skill Dropdown */}
      {selectedCategory && (
        <select
          value={selectedSkill}
          onChange={(e) => setSelectedSkill(e.target.value)}
        >
          <option value="">Select Skill</option>
          {skills.map((skill, index) => (
            <option key={index} value={skill}>
              {skill}
            </option>
          ))}
        </select>
      )}

      {/* Start Button */}
      {selectedSkill && questions.length === 0 && (
        <button onClick={startTest} disabled={loading}>
          {loading ? "Loading..." : "Start Test"}
        </button>
      )}

      {/* Questions Section */}
      {questions.length > 0 && (
        <div className="quiz-box">
          {questions.map((q, index) => (
            <div key={index} className="question-block">
              <h4>
                {index + 1}. {q.question}
              </h4>

              {q.options.map((opt, i) => (
                <label key={i} className="option-label">
                  <input
                    type="radio"
                    name={`q-${index}`}
                    value={opt}
                    checked={answers[index] === opt}
                    onChange={() => {
                      const updated = [...answers];
                      updated[index] = opt;
                      setAnswers(updated);
                    }}
                  />
                  {opt}
                </label>
              ))}
            </div>
          ))}

          <button className="submit-btn" onClick={submitTest}>
            Submit Test
          </button>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="result-box">
          <h3>Score: {result.score} / 5</h3>
          {result.passed ? (
            <p className="pass">✅ Skill Verified Successfully!</p>
          ) : (
            <p className="fail">❌ Failed. Try Again.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default ProvideSkill;
