import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/auth.css";

const ForgetPassword = () => {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!email) {
      setError("Please enter your email");
      return;
    }

    try {

      setLoading(true);
      setError("");
      setSuccess("");

      const res = await axios.post(
  `${process.env.REACT_APP_API_URL}/api/auth/forgot-password`,
        { email }
      );

      setSuccess(res.data.message || "Email verified");

      // redirect to reset password page
      setTimeout(() => {
        navigate("/reset-password", { state: { email } });
      }, 1500);

    } catch (err) {

      setError(
        err.response?.data?.message || "Error verifying email"
      );

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="auth-container">

      <form className="auth-card" onSubmit={handleSubmit}>

        <h2>Forgot Password</h2>

        <p style={{ marginBottom: "15px", fontSize: "14px", color: "#555" }}>
          Enter your registered email to reset your password.
        </p>

        {error && <p className="error-text">{error}</p>}
        {success && <p style={{ color: "green" }}>{success}</p>}

        <div className="form-group">

          <label>Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

        </div>

        <button className="auth-btn" type="submit" disabled={loading}>
          {loading ? "Checking..." : "Verify Email"}
        </button>

        <div className="auth-footer">
          Remember your password? <a href="/login">Login</a>
        </div>

      </form>

    </div>

  );
};

export default ForgetPassword;