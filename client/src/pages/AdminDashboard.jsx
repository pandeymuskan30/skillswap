import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import "../styles/admin.css";

const COLORS = ["#4fd1c5", "#8884d8"];

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const token = localStorage.getItem("token");

  const fetchUsers = useCallback(async () => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/admin/users`, {
      headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUsers(res.data);
    } catch (error) {
      console.log(error);
    }
  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const learners = users.filter((u) => u.role === "learner").length;
  const providers = users.filter((u) => u.role === "provider").length;

  const chartData = [
    { name: "Learners", value: learners },
    { name: "Providers", value: providers },
  ];

  return (
    <div className="admin-container">
      <h2>Admin Dashboard </h2>

      {/* Cards */}
      <div className="admin-cards">
        <div className="admin-card">
          <h3>Total Users</h3>
          <p>{users.length}</p>
        </div>

        <div className="admin-card">
          <h3>Learners</h3>
          <p>{learners}</p>
        </div>

        <div className="admin-card">
          <h3>Providers</h3>
          <p>{providers}</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-container">

        {/* Pie Chart */}
        <div className="chart-box">
          <h3>User Roles Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                outerRadius={100}
                label
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart */}
        <div className="chart-box">
          <h3>User Count Comparison</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#4fd1c5" />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
