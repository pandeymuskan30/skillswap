import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import "../styles/manageUsers.css";

const ManageUsers = () => {

  const [users, setUsers] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("");
  const token = localStorage.getItem("token");

  // FETCH USERS

  const fetchUsers = useCallback(async () => {

    const res = await axios.get(
  `${process.env.REACT_APP_API_URL}/api/admin/users`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setUsers(res.data);

  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // FILTER BY MONTH

  const filteredUsers = users.filter((user) => {

    if (!selectedMonth) return true;

    const month = new Date(user.createdAt).getMonth() + 1;

    return month === parseInt(selectedMonth);

  });

  // DELETE USER

  const deleteUser = async (id) => {

    const confirm = window.confirm("Delete this user?");

    if (!confirm) return;

    await axios.delete(
  `${process.env.REACT_APP_API_URL}/api/admin/users/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    fetchUsers();
  };

  // CHANGE ROLE

  const changeRole = async (id, newRole) => {

    await axios.put(
  `${process.env.REACT_APP_API_URL}/api/admin/users/${id}/role`,
      { role: newRole },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    fetchUsers();
  };

  // DOWNLOAD REPORT

  const downloadReport = () => {

    const headers = ["Name", "Email", "Role", "Created"];

    const rows = filteredUsers.map(u => [
      u.name,
      u.email,
      u.role,
      new Date(u.createdAt).toLocaleDateString()
    ]);

    const csv =
      [headers, ...rows].map(e => e.join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv" });

    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;
    a.download = "users_report.csv";

    a.click();
  };

  return (

    <div className="manage-container">

      <div className="manage-header">

        <h2>Manage Users</h2>

        <div className="manage-actions">

          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >

            <option value="">All Months</option>
            <option value="1">January</option>
            <option value="2">February</option>
            <option value="3">March</option>
            <option value="4">April</option>
            <option value="5">May</option>
            <option value="6">June</option>
            <option value="7">July</option>
            <option value="8">August</option>
            <option value="9">September</option>
            <option value="10">October</option>
            <option value="11">November</option>
            <option value="12">December</option>

          </select>

          <button
            className="download-btn"
            onClick={downloadReport}
          >
            Download Report
          </button>

        </div>

      </div>

      <div className="table-wrapper">

        <table>

          <thead>

            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Created</th>
              <th>Action</th>
            </tr>

          </thead>

          <tbody>

            {filteredUsers.map((user) => (

              <tr key={user._id}>

                <td data-label="Name">
                  {user.name}
                </td>

                <td data-label="Email">
                  {user.email}
                </td>

                <td data-label="Role">

                  <select
                    className="role-select"
                    value={user.role}
                    onChange={(e) =>
                      changeRole(user._id, e.target.value)
                    }
                  >

                    <option value="learner">Learner</option>
                    <option value="provider">Provider</option>
                    <option value="admin">Admin</option>

                  </select>

                </td>

                <td data-label="Created">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>

                <td data-label="Action">

                  <button
  style={{background:"red", color:"white", padding:"0px"}}
  onClick={() => deleteUser(user._id)}
>
  DELETE
</button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>

  );
};

export default ManageUsers;