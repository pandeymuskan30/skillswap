import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import "../styles/auth.css";

const ResetPassword = () => {

  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!password || !confirmPassword) {
      setError("All fields are required");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {

      setLoading(true);
      setError("");

      const res = await axios.post(
  `${process.env.REACT_APP_API_URL}/api/auth/reset-password`,
        {
          email,
          password
        }
      );

      alert(res.data.message || "Password reset successful");

      navigate("/login");

    } catch (err) {

      setError(
        err.response?.data?.message || "Error resetting password"
      );

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="auth-container">

      <form className="auth-card" onSubmit={handleSubmit}>

        <h2>Reset Password</h2>

        {error && <p className="error-text">{error}</p>}

        <div className="form-group">
          <label>New Password</label>

          <input
            type="password"
            placeholder="Enter new password"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Confirm Password</label>

          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e)=>setConfirmPassword(e.target.value)}
          />
        </div>

        <button className="auth-btn" type="submit" disabled={loading}>
          {loading ? "Updating..." : "Reset Password"}
        </button>

        <div className="auth-footer">
          <a href="/login">Back to Login</a>
        </div>

      </form>

    </div>

  );

};

export default ResetPassword;