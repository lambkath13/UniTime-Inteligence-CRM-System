import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import API from "./Api/Api";

// Страницы
import LoginPage from "./Pages/LoginPage";
import RegisterPage from "./Pages/RegisterPage";
import Dashboard from "./Pages/Dashboard";
import CoursePage from "./Pages/CoursePage";
import SchedulePage from "./Pages/SchedulePage";
import StudentsPage from "./Pages/StudentPage";
import InstructorPage from "./Pages/InstructorPage";
import RoomPage from "./Pages/RoomPage";
import GradebookPage from "./Pages/GradebookPage";
import AnalyticsPage from "./Pages/AnalyticsPage";
import NotificationsPage from "./Pages/Notificationspage";
import GroupSchedulePage from "./Pages/GroupSchedulePage";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (token) {
      API.get("/auth/me")
        .then((res) => setUser(res.data))
        .catch(() => {
          setUser(null);
          setToken(null);
          localStorage.removeItem("token");
        });
    }
  }, [token]);

  const handleLogin = (newToken) => {
    setToken(newToken);
    localStorage.setItem("token", newToken);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
  };

  if (!token) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
          <Route
            path="/register"
            element={<RegisterPage onRegisterSuccess={() => (window.location.href = "/login")} />}
          />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    );
  }

  return (
    <Router>
      <Dashboard onLogout={handleLogout} user={user}>
        <Routes>
          <Route path="/courses" element={<CoursePage user={user} />} />
          <Route path="/schedule" element={<SchedulePage user={user} />} />
          <Route
            path="/group-schedule"
            element={<GroupSchedulePage user={user} />}
          />
          <Route path="/students" element={<StudentsPage user={user} />} />
          <Route path="/instructors" element={<InstructorPage user={user} />} />
          <Route path="/rooms" element={<RoomPage user={user} />} />
          <Route path="/gradebook" element={<GradebookPage user={user} />} />
          <Route path="/analytics" element={<AnalyticsPage user={user} />} />
          <Route path="/notifications" element={<NotificationsPage user={user} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Dashboard>
    </Router>
  );
}
