import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import ProvideSkill from "./pages/ProvideSkill";
import LearnSkill from "./pages/LearnSkill";
import Requests from "./pages/Requests";
import Chat from "./pages/Chat";
import Feedback from "./pages/Feedback";
import ForgetPassword from "./pages/ForgetPassword";
import ResetPassword from "./pages/ResetPassword";
import UploadLesson from "./pages/UploadLesson";
import SubmitWork from "./pages/SubmitWork";
import ViewSubmissions from "./pages/ViewSubmissions";
import SkillPlayground from "./pages/SkillPlayground";

import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/AdminDashboard";
import ManageUsers from "./pages/ManageUsers";
import AdminFeedback from "./pages/AdminFeedback";


function App() {
  const user = JSON.parse(localStorage.getItem("user"));
  const isAdmin = user?.role === "admin";

  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* 🌍 Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />        
        <Route path="/forgot-password" element={<ForgetPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/register" element={<Register />} />
        <Route path="/provide" element={<ProvideSkill />} />
        <Route path="/learn" element={<LearnSkill />} />
        <Route path="/requests" element={<Requests />} />

        <Route path="/upload-lesson" element={<UploadLesson />} />
        <Route path="/submit-work" element={<SubmitWork />} />
<Route path="/view-submissions" element={<ViewSubmissions />} />
        <Route path="/chat/:userId/:skillId" element={<Chat />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/skill-playground" element={<SkillPlayground />} />



        {/* 🔒 Protected User Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* 👑 Admin Routes (With Sidebar Layout) */}
        <Route
          path="/admin"
          element={
            isAdmin ? <AdminLayout /> : <Navigate to="/" replace />
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<ManageUsers />} />
            <Route path="feedback" element={<AdminFeedback />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
