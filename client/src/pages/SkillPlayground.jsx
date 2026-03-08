import React, { useState, useEffect } from "react";
import "../styles/skillplayground.css";

/* ===============================
   CATEGORY DATA
================================ */

const categories = {
  programming: {
    name: "Programming",
    words: ["react", "javascript","backend", "node", "api", "database", "frontend"],
    questions: [
      { question: "Which hook manages state in React?", answer: "usestate" },
      { question: "Which language runs in browser?", answer: "javascript" },
      { question: "Server runtime for JavaScript?", answer: "node" }
    ]
  },

  design: {
    name: "Design",
    words: ["layout", "typography", "color", "wireframe", "ux", "prototype"],
    questions: [
      { question: "Popular UI design tool?", answer: "figma" },
      { question: "Arrangement of elements on page?", answer: "layout" },
      { question: "User experience short form?", answer: "ux" }
    ]
  },

  softskills: {
    name: "Soft Skills",
    words: ["communication", "teamwork", "leadership", "confidence"],
    questions: [
      { question: "Ability to work well with others?", answer: "teamwork" },
      { question: "Skill to express ideas clearly?", answer: "communication" },
      { question: "Guiding a team is called?", answer: "leadership" }
    ]
  },

  business: {
    name: "Business",
    words: ["marketing", "sales", "startup", "strategy", "profit"],
    questions: [
      { question: "Promoting products online?", answer: "marketing" },
      { question: "Selling products to customers?", answer: "sales" },
      { question: "Plan to achieve business goals?", answer: "strategy" }
    ]
  }
};

/* ===============================
   GAME MODES
================================ */

const games = [
  { id: "scramble", title: "Word Scramble", desc: "Unscramble the word" },
  { id: "missing", title: "Missing Letter", desc: "Fill the missing letter" },
  { id: "reverse", title: "Reverse Word", desc: "Type reversed word" },
  { id: "quiz", title: "Skill Quiz", desc: "Answer skill question" }
];

function SkillPlayground() {

  const [category, setCategory] = useState(null);
  const [mode, setMode] = useState(null);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const [input, setInput] = useState("");

  const [score, setScore] = useState(0);

  const [timeLeft, setTimeLeft] = useState(15);

  const [state, setState] = useState("idle");
  const [message, setMessage] = useState("");

  /* ===============================
     TIMER
  ================================= */

  useEffect(() => {

    let timer;

    if (state === "playing" && timeLeft > 0) {

      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);

    }

    if (timeLeft === 0 && state === "playing") {

      setMessage(`⏰ Time Up! Answer: ${answer}`);
      setState("finished");

    }

    return () => clearInterval(timer);

  }, [timeLeft, state, answer]);

  /* ===============================
     START GAME
  ================================= */

  const startGame = (game) => {

    setMode(game);
    setInput("");
    setTimeLeft(15);
    setState("playing");
    setMessage("");

    if (!category) return;

    /* WORD SCRAMBLE */

    if (game.id === "scramble") {

      const word =
        category.words[Math.floor(Math.random() * category.words.length)];

      const scrambled = word
        .split("")
        .sort(() => Math.random() - 0.5)
        .join("");

      setQuestion(scrambled);
      setAnswer(word);

    }

    /* MISSING LETTER */

    if (game.id === "missing") {

      const word =
        category.words[Math.floor(Math.random() * category.words.length)];

      const index = Math.floor(Math.random() * word.length);

      const masked =
        word.substring(0, index) + "_" + word.substring(index + 1);

      setQuestion(masked);
      setAnswer(word);

    }

    /* REVERSE WORD */

    if (game.id === "reverse") {

      const word =
        category.words[Math.floor(Math.random() * category.words.length)];

      const reversed = word.split("").reverse().join("");

      setQuestion(word);
      setAnswer(reversed);

    }

    /* QUIZ GAME */

    if (game.id === "quiz") {

      const q =
        category.questions[
          Math.floor(Math.random() * category.questions.length)
        ];

      setQuestion(q.question);
      setAnswer(q.answer);

    }

  };

  /* ===============================
     CHECK ANSWER
  ================================= */

  const checkAnswer = () => {

    if (input.toLowerCase() === answer.toLowerCase()) {

      setScore((prev) => prev + 100);

      setMessage("✅ Correct!");

      setTimeout(() => startGame(mode), 1000);

    } else {

      setMessage(`❌ Wrong! Correct answer: ${answer}`);
      setState("finished");

    }

  };

  /* ===============================
     RESET
  ================================= */

  const resetGame = () => {

    setMode(null);
    setState("idle");
    setScore(0);
    setCategory(null);

  };

  /* ===============================
     UI
  ================================= */

  return (

    <div className="skill-page">

      <h1 className="page-title">Skill Playground</h1>

      <div className="score-bar">

        <div>Score: {score}</div>

        <button className="reset-btn" onClick={resetGame}>
          Reset
        </button>

      </div>

      {/* CATEGORY SELECTION */}

      {!category && (

        <div className="category-grid">

          {Object.keys(categories).map((key) => (

            <div
              key={key}
              className="category-card"
              onClick={() => setCategory(categories[key])}
            >

              <h3>{categories[key].name}</h3>

            </div>

          ))}

        </div>

      )}

      {/* GAME MODE */}

      {category && state === "idle" && (

        <div className="mode-grid">

          {games.map((g) => (

            <div
              key={g.id}
              className="mode-card"
              onClick={() => startGame(g)}
            >

              <h3>{g.title}</h3>
              <p>{g.desc}</p>

            </div>

          ))}

        </div>

      )}

      {/* GAME */}

      {state !== "idle" && mode && (

        <div className="game-container">

          <div className="game-header">

            <span>{mode.title}</span>
            <span>{timeLeft}s</span>

          </div>

          <h2 className="question">{question}</h2>

          <input
            className="answer-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter answer"
          />

          <button
            className="submit-btn"
            onClick={checkAnswer}
          >
            Submit
          </button>

          {message && (
            <p className="game-message">{message}</p>
          )}

          {state === "finished" && (

            <button
              className="back-btn"
              onClick={() => setState("idle")}
            >
              Back to Games
            </button>

          )}

        </div>

      )}

    </div>

  );
}

export default SkillPlayground;