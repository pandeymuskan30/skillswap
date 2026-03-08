import { useEffect, useState } from "react";
import "../styles/profile.css";

const Profile = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) {
      setUser(storedUser);
    }
  }, []);

  if (!user) {
    return (
      <div className="profile-container">
        <div className="profile-card">
          <h2>Please login to view profile</h2>
        </div>
      </div>
    );
  }

  // ✅ Safe Joining Date Formatting
  const formattedDate =
    user.createdAt && !isNaN(new Date(user.createdAt))
      ? new Date(user.createdAt).toLocaleDateString("en-IN", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "Not Available";

  return (
    <div className="profile-container">
      <div className="profile-card">
        
        {/* Avatar */}
        <div className="profile-avatar">
          {user.name?.charAt(0).toUpperCase()}
        </div>

        <h2>{user.name}</h2>
        <p className="profile-role">{user.role}</p>

        <div className="profile-info">
          <div className="info-row">
            <span>Email:</span>
            <p>{user.email}</p>
          </div>

          <div className="info-row">
            <span>User ID:</span>
            <p>{user.id}</p>
          </div>

          <div className="info-row">
            <span>Joined On:</span>
            <p>{formattedDate}</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
