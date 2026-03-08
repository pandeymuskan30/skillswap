import "../styles/home.css";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home">
      {/* ========== HERO SECTION ========== */}
      <section className="hero-section">
        <h1>Skillswap 🚀</h1>
        <p className="hero-tagline">
          Learn new skills by exchanging the skills you already have.
          <br />
          No money. Just knowledge.
        </p>

        <div className="hero-actions">
          <button
            className="primary-btn large"
            onClick={() => navigate("/register")}
          >
            Get Started
          </button>

          <button
            className="secondary-btn large"
            onClick={() => navigate("/dashboard")}
          >
            Explore Skills
          </button>
        </div>
      </section>

      {/* ========== HOW IT WORKS ========== */}
      <section className="section">
        <h2>How Skillswap Works</h2>

        <div className="steps">
          <div className="step">
            <h3>1️⃣ Create Profile</h3>
            <p>
              Sign up and  skills you can teach and the skills you want
              to learn.
            </p>
          </div>

          <div className="step">
            <h3>2️⃣ Find Matches</h3>
            <p>
              Search users who want your skill and can teach you something new.
            </p>
          </div>

          <div className="step">
            <h3>3️⃣ Swap Skills</h3>
            <p>
              Learn via chat or live sessions and exchange real knowledge.
            </p>
          </div>

          <div className="step">
            <h3>4️⃣ Review</h3>
            <p>
              Rate users and build trust inside the Skillswap community.
            </p>
          </div>
        </div>
      </section>

      {/* ========== POPULAR SKILLS ========== */}
      <section className="section light">
        <h2>Popular Skills</h2>

        <div className="skills">
          <span>Web Development</span>
          <span>Business finance</span>
          <span>Communication</span>
          <span>Soft Skill</span>
          <span>UI / UX Design</span>
        </div>
      </section>

      {/* ========== CTA ========== */}
      <section className="cta-section">
        <h2>Ready to Learn & Teach?</h2>
        <p>
          Join Skillswap today and start exchanging skills with people worldwide.
        </p>

        <button
          className="primary-btn"
          onClick={() => navigate("/register")}
        >
          Join Now
        </button>
      </section>

      {/* ========== FOOTER ========== */}
      <footer className="footer">
        <div className="footer-content">
          <h3>Skillswap</h3>
          <p>Learn • Teach • Grow together</p>

          <div className="footer-links">
            <span>About</span>
            <span>Contact</span>
            <span>Privacy</span>
            <span>Terms</span>
          </div>

          <p className="copyright">
            © 2026 Skillswap. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
