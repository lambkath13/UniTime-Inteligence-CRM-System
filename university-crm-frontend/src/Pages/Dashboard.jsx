// src/Pages/Dashboard.jsx
import { useState, useEffect } from "react";
import { Users, BookOpen, User, Building } from "lucide-react";
import Sidebar from "../Components/Sidebar";
import StatCard from "../Components/Statcard";
import AgentWidget from "../Components/AgentWidget";
import API from "../Api/Api";
import styles from "./Dashboard.module.css";

export default function Dashboard({ onLogout, user, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [stats, setStats] = useState({
    students: 0,
    courses: 0,
    instructors: 0,
    rooms: 0,
  });
  const [loadingStats, setLoadingStats] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.role !== "Admin") return; // статистика только админу
    loadStats();
  }, [user]);

  const loadStats = async () => {
    setLoadingStats(true);
    try {
      const [studentsRes, coursesRes, instructorsRes, roomsRes] =
        await Promise.allSettled([
          API.get("/students"),
          API.get("/courses"),
          API.get("/instructors"),
          API.get("/rooms"),
        ]);

      setStats({
        students:
          studentsRes.status === "fulfilled"
            ? (studentsRes.value.data || []).length
            : 0,
        courses:
          coursesRes.status === "fulfilled"
            ? (coursesRes.value.data || []).length
            : 0,
        instructors:
          instructorsRes.status === "fulfilled"
            ? (instructorsRes.value.data || []).length
            : 0,
        rooms:
          roomsRes.status === "fulfilled"
            ? (roomsRes.value.data || []).length
            : 0,
      });
    } catch (e) {
      console.error("Error loading dashboard stats:", e);
    } finally {
      setLoadingStats(false);
    }
  };

  const formatValue = (value) =>
    loadingStats ? "…" : value.toString();

  return (
    <div className={styles.container}>
      {/* Sidebar */}
      <Sidebar
        role={user?.role}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main layout */}
      <div className={styles.main}>
        {/* Navbar */}
        <nav className={styles.navbar}>
          <div className={styles.leftSection}>
            <button
              className={styles.menuButton}
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              ☰
            </button>
            <h1 className={styles.logo}>🎓 UniTime CRM</h1>
          </div>

          <div className={styles.userInfo}>
            {user && <span className={styles.userName}>{user.fullName}</span>}
            <button onClick={onLogout} className={styles.logout}>
              Logout
            </button>
          </div>
        </nav>

        {/* Dashboard header (Admin statistics) */}
        {user?.role === "Admin" && (
          <div className={styles.statsGrid}>
            <StatCard
              title="Students"
              value={formatValue(stats.students)}
              icon={<Users size={28} />}
            />
            <StatCard
              title="Courses"
              value={formatValue(stats.courses)}
              icon={<BookOpen size={28} />}
            />
            <StatCard
              title="Instructors"
              value={formatValue(stats.instructors)}
              icon={<User size={28} />}
            />
            <StatCard
              title="Rooms"
              value={formatValue(stats.rooms)}
              icon={<Building size={28} />}
            />
          </div>
        )}

        {/* Dynamic content */}
        <main className={styles.content}>{children}</main>
        <AgentWidget user={user} />
      </div>
    </div>
  );
}
