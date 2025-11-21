// src/Pages/Dashboard.jsx
import { useState, useEffect } from "react";
import { Users, BookOpen, User, Building } from "lucide-react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";
import { useNavigate, useLocation } from "react-router-dom";

import Sidebar from "../Components/Sidebar";
import StatCard from "../Components/Statcard";
import AgentWidget from "../Components/AgentWidget";
import API from "../Api/Api";
import styles from "./Dashboard.module.css";

export default function Dashboard({ onLogout, user, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const [stats, setStats] = useState({
    students: 0,
    courses: 0,
    instructors: 0,
    rooms: 0,
  });
  const [loadingStats, setLoadingStats] = useState(false);

  const [coursesByDept, setCoursesByDept] = useState([]);
  const [ratios, setRatios] = useState({
    studentsPerCourse: 0,
    studentsPerInstructor: 0,
    studentsPerRoom: 0,
  });

  const isAdmin = user?.role === "Admin";
  const isDashboardRoute =
    location.pathname === "/" || location.pathname === "/dashboard";

  useEffect(() => {
    if (!user) return;
    if (!isAdmin) return;
    loadStats();
  }, [user, isAdmin]);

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

      const studentsArr =
        studentsRes.status === "fulfilled"
          ? studentsRes.value.data || []
          : [];
      const coursesArr =
        coursesRes.status === "fulfilled"
          ? coursesRes.value.data || []
          : [];
      const instructorsArr =
        instructorsRes.status === "fulfilled"
          ? instructorsRes.value.data || []
          : [];
      const roomsArr =
        roomsRes.status === "fulfilled"
          ? roomsRes.value.data || []
          : [];

      const studentsCount = studentsArr.length;
      const coursesCount = coursesArr.length;
      const instructorsCount = instructorsArr.length;
      const roomsCount = roomsArr.length;

      setStats({
        students: studentsCount,
        courses: coursesCount,
        instructors: instructorsCount,
        rooms: roomsCount,
      });

      setRatios({
        studentsPerCourse:
          coursesCount > 0
            ? Math.round(studentsCount / coursesCount)
            : 0,
        studentsPerInstructor:
          instructorsCount > 0
            ? Math.round(studentsCount / instructorsCount)
            : 0,
        studentsPerRoom:
          roomsCount > 0
            ? Math.round(studentsCount / roomsCount)
            : 0,
      });

      const deptMap = {};
      coursesArr.forEach((c) => {
        const depName =
          c.department?.name ||
          c.Department?.Name ||
          "No department";
        deptMap[depName] = (deptMap[depName] || 0) + 1;
      });

      const radarData = Object.entries(deptMap).map(
        ([name, value]) => ({ name, value })
      );
      setCoursesByDept(radarData);
    } catch (e) {
      console.error("Error loading dashboard stats:", e);
    } finally {
      setLoadingStats(false);
    }
  };

  const formatValue = (value) =>
    loadingStats ? "…" : value.toString();

  // процент загрузки преподов (примерная цель 20 студентов на препода)
  const instructorLoadPct = ratios.studentsPerInstructor
    ? Math.max(
        0,
        Math.min(
          140,
          Math.round((ratios.studentsPerInstructor / 20) * 100)
        )
      )
    : 0;

  return (
    <div className={styles.container}>
      <Sidebar
        role={user?.role}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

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
            {user && (
              <span className={styles.userName}>{user.fullName}</span>
            )}
            <button onClick={onLogout} className={styles.logout}>
              Logout
            </button>
          </div>
        </nav>

        {/* КРАСИВЫЙ ДАШБОРД — только на / или /dashboard */}
        {isAdmin && isDashboardRoute && (
          <>
            {/* Верхние карточки */}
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

            {/* Радар + Today’s overview */}
            <div className={styles.dashboardRow}>
              <section className={styles.chartCard}>
                <div className={styles.chartHeader}>
                  <div>
                    <h2 className={styles.chartTitle}>
                      Courses by department
                    </h2>
                    <p className={styles.chartSubtitle}>
                      How your curriculum is distributed across faculties.
                    </p>
                  </div>
                  <span className={styles.chartBadge}>
                    Curriculum map
                  </span>
                </div>

                {coursesByDept.length === 0 ? (
                  <div className={styles.chartEmpty}>
                    No courses yet — create a course to see distribution
                    by department.
                  </div>
                ) : (
                  <div className={styles.chartBody}>
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={coursesByDept}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="name" />
                        <PolarRadiusAxis angle={45} />
                        <Radar
                          dataKey="value"
                          stroke="#4f46e5"
                          fill="#818cf8"
                          fillOpacity={0.55}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </section>

              <section className={styles.sidePanel}>
                <div>
                  <h2 className={styles.panelTitle}>
                    Today’s overview
                  </h2>
                  <p className={styles.panelSubtitle}>
                    Quick health-check of your university workload.
                  </p>

                  <ul className={styles.metricList}>
                    <li>
                      <span className={styles.metricLabel}>
                        Students per course
                      </span>
                      <span className={styles.metricValue}>
                        {ratios.studentsPerCourse || "—"}
                      </span>
                    </li>
                    <li>
                      <span className={styles.metricLabel}>
                        Students per instructor
                      </span>
                      <span className={styles.metricValue}>
                        {ratios.studentsPerInstructor || "—"}
                      </span>
                    </li>
                    <li>
                      <span className={styles.metricLabel}>
                        Students per room
                      </span>
                      <span className={styles.metricValue}>
                        {ratios.studentsPerRoom || "—"}
                      </span>
                    </li>
                  </ul>

                  <div className={styles.highlight}>
                    {stats.courses === 0
                      ? "No courses yet — start by creating your first curriculum."
                      : ratios.studentsPerInstructor > 25
                      ? "Instructor load is high. Consider opening new groups or hiring more staff."
                      : "Instructor load looks balanced. Great job keeping schedules healthy."}
                  </div>

                  {/* Новый интересный блок — индикатор загрузки преподов */}
                  <div className={styles.utilBlock}>
                    <div className={styles.utilHeader}>
                      <span>Instructor workload</span>
                      <span className={styles.utilPercent}>
                        {ratios.studentsPerInstructor
                          ? `${instructorLoadPct}%`
                          : "—"}
                      </span>
                    </div>
                    <div className={styles.utilBar}>
                      <div
                        className={styles.utilBarFill}
                        style={{
                          width: ratios.studentsPerInstructor
                            ? `${instructorLoadPct}%`
                            : "0%",
                        }}
                      />
                    </div>
                    <span className={styles.utilHint}>
                      Target: ~18–22 students per instructor.
                    </span>
                  </div>
                </div>

                <div className={styles.quickActions}>
                  <button
                    type="button"
                    className={styles.quickButton}
                    onClick={() => navigate("/students")}
                  >
                    Open students
                  </button>
                  <button
                    type="button"
                    className={styles.quickButton}
                    onClick={() => navigate("/courses")}
                  >
                    Manage courses
                  </button>
                  <button
                    type="button"
                    className={styles.quickButton}
                    onClick={() => navigate("/analytics")}
                  >
                    View analytics
                  </button>
                  <button
                    type="button"
                    className={styles.quickButton}
                    onClick={loadStats}
                  >
                    Refresh stats
                  </button>
                </div>
              </section>
            </div>

            {/* Нижние инсайты */}
            <div className={styles.insightsRow}>
              <div className={styles.insightCard}>
                <h3>Capacity snapshot</h3>
                <p>
                  Approx.{" "}
                  <strong>
                    {ratios.studentsPerRoom || "—"} students
                  </strong>{" "}
                  per room.
                </p>
                <span className={styles.insightNote}>
                  Helps you see if classrooms are overloaded.
                </span>
              </div>

              <div className={styles.insightCard}>
                <h3>Curriculum coverage</h3>
                <p>
                  <strong>{coursesByDept.length}</strong> active
                  departments with courses.
                </p>
                <span className={styles.insightNote}>
                  Aim for a balanced number of courses per department.
                </span>
              </div>

              <div className={styles.insightCard}>
                <h3>Quick tip</h3>
                <p>
                  Use <strong>Analytics</strong> to check average
                  grades and attendance before scheduling new groups.
                </p>
                <span className={styles.insightNote}>
                  Data-driven planning keeps both students and staff
                  happier.
                </span>
              </div>
            </div>
          </>
        )}

        {/* Контент других страниц (analytics, courses и т.д.) */}
        <main className={styles.content}>{children}</main>

        <AgentWidget user={user} />
      </div>
    </div>
  );
}
