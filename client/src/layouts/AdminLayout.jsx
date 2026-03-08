import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useState } from "react";
import "../styles/adminLayout.css";

const AdminLayout = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="admin-wrapper">
      
      {/* Mobile Topbar */}
      <div className="mobile-topbar">
        <button 
          className="hamburger"
          onClick={() => setIsOpen(!isOpen)}
        >
          ☰
        </button>
        <h2 className="mobile-logo">Skillswap</h2>
      </div>

      {/* Overlay (Mobile only) */}
      {isOpen && <div className="overlay" onClick={() => setIsOpen(false)}></div>}

      {/* Sidebar */}
      <div className={`admin-sidebar ${isOpen ? "open" : ""}`}>
        <h2 className="logo">Skillswap</h2>

        <NavLink to="/admin" end onClick={() => setIsOpen(false)}>
          Dashboard
        </NavLink>

        <NavLink to="/admin/users" onClick={() => setIsOpen(false)}>
          Manage Users
        </NavLink>

          <NavLink
          to="/admin/feedback"
          onClick={() => setIsOpen(false)}
        >
          User Feedback
        </NavLink>


        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* Content Area */}
      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
