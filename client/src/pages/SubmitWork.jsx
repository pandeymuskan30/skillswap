import { useEffect, useState } from "react";
import axios from "axios";
import "../styles/submitwork.css";


const SubmitWork = () => {

  const [lessons, setLessons] = useState([]);
  const [skills, setSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState("");
  const [filteredLessons, setFilteredLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState("");
  const [selectedLessonData, setSelectedLessonData] = useState(null);
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");

  const storedUser = JSON.parse(localStorage.getItem("user"));
  const userId = storedUser?._id || storedUser?.id;

  /* =========================
     FETCH LESSONS
  ========================= */
  useEffect(() => {
    const fetchLessons = async () => {
      try {
        const res = await axios.get(
  `${process.env.REACT_APP_API_URL}/api/lesson/lessons`
        );
        setLessons(res.data);

        // Extract unique skills
        const uniqueSkills = [
          ...new Map(
            res.data.map((lesson) => [
              lesson.skillId?._id,
              lesson.skillId
            ])
          ).values()
        ];

        setSkills(uniqueSkills);

      } catch (err) {
        console.error(err);
      }
    };

    fetchLessons();
  }, []);

  /* =========================
     HANDLE SKILL SELECT
  ========================= */
  const handleSkillChange = (e) => {
    const skillId = e.target.value;
    setSelectedSkill(skillId);
    setSelectedLesson("");
    setSelectedLessonData(null);

    const filtered = lessons.filter(
      (lesson) => lesson.skillId?._id === skillId
    );

    setFilteredLessons(filtered);
  };

  /* =========================
     HANDLE LESSON SELECT
  ========================= */
  const handleLessonChange = (e) => {
    const lessonId = e.target.value;
    setSelectedLesson(lessonId);

    const foundLesson = filteredLessons.find(
      (lesson) => lesson._id === lessonId
    );

    setSelectedLessonData(foundLesson);
  };

  /* =========================
     SUBMIT WORK
  ========================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      setMessage("User not logged in");
      return;
    }

    if (!selectedLesson || !answer) {
      setMessage("Please select lesson and write answer");
      return;
    }

    try {
      const res = await axios.post(
  `${process.env.REACT_APP_API_URL}/api/lesson/submit`,
          {
          lessonId: selectedLesson,
          learnerId: userId,
          answer: answer,
        }
      );

      setMessage(res.data.message);
      setAnswer("");

    } catch (err) {
      console.error(err.response?.data || err.message);
      setMessage(
        err.response?.data?.error || "Submission failed"
      );
    }
  };

  return (
<div className="submit-container">
        <h2>Submit Your Work</h2>

{message && <p className="message">{message}</p>}

      <form onSubmit={handleSubmit}>

        {/* SELECT SKILL */}
        <select value={selectedSkill} onChange={handleSkillChange}>
          <option value="">Select Skill</option>
          {skills.map((skill) => (
            <option key={skill?._id} value={skill?._id}>
              {skill?.skillName}
            </option>
          ))}
        </select>

        <br /><br />

        {/* SELECT LESSON */}
        {selectedSkill && (
          <select
            value={selectedLesson}
            onChange={handleLessonChange}
          >
            <option value="">Select Lesson</option>
            {filteredLessons.map((lesson) => (
              <option key={lesson._id} value={lesson._id}>
                {lesson.title}
              </option>
            ))}
          </select>
        )}

        <br /><br />

        {/* SHOW LESSON CONTENT */}
        {selectedLessonData && (
          <div style={{
            border: "1px solid #4dd8dd",
            padding: "15px",
            marginBottom: "20px"
          }}>
            <h3>{selectedLessonData.title}</h3>
            <p>{selectedLessonData.content}</p>
            <p>
              <strong>Provider:</strong>{" "}
              {selectedLessonData.providerId?.name}
            </p>
          </div>
        )}

        {/* ANSWER BOX */}
        <textarea
          placeholder="Write your answer here..."
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />

        <br /><br />

        <button type="submit">
          Submit Work
        </button>

      </form>
    </div>
  );
};

export default SubmitWork;