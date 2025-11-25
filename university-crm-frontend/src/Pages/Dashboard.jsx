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

  // ====== основные цифры ======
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

  // ====== данные для schedule-блока ======
  const [upcomingLesson, setUpcomingLesson] = useState(null);
  const [scheduleHeatmap, setScheduleHeatmap] = useState([]);

  const isAdmin = user?.role === "Admin";
  const isDashboardRoute =
    location.pathname === "/" || location.pathname === "/dashboard";

  // --- загрузка базовой статистики ---
  useEffect(() => {
    if (!user || !isAdmin) return;
    loadStats();
  }, [user, isAdmin]);

  // --- загрузка расписания для нижних блоков ---
  useEffect(() => {
    if (!user || !isAdmin) return;
    loadScheduleOverview();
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

      // данные для радара "Courses by department"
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

  // ---- загрузка /schedule для будущего и heatmap ----
  const loadScheduleOverview = async () => {
    try {
      const res = await API.get("/schedule");
      const items = res.data || [];
      if (!items.length) {
        setUpcomingLesson(null);
        setScheduleHeatmap([]);
        return;
      }

      // --- находим ближайшее занятие от "сейчас" ---
      const now = new Date();
      let best = null;

      const normalizeDate = (item) => {
        const dayRaw = item.day || item.Day;
        if (!dayRaw) return null;
        const d = new Date(dayRaw);
        if (Number.isNaN(d.getTime())) return null;

        const startRaw = item.start || item.Start;
        if (startRaw) {
          const [h, m] = startRaw.toString().split(":");
          d.setHours(Number(h) || 0, Number(m) || 0, 0, 0);
        } else {
          d.setHours(8, 0, 0, 0);
        }
        return d;
      };

      items.forEach((s) => {
        const dt = normalizeDate(s);
        if (!dt) return;
        if (dt >= now && (!best || dt < best._date)) {
          best = { ...s, _date: dt };
        }
      });

      setUpcomingLesson(best);

      // --- heatmap за последние 4 недели ---
      const weeks = Array.from({ length: 4 }, (_, i) => ({
        label: `W${4 - i}`,
        counts: Array(7).fill(0),
      }));

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const msPerDay = 24 * 60 * 60 * 1000;

      items.forEach((s) => {
        const dayRaw = s.day || s.Day;
        if (!dayRaw) return;
        const d = new Date(dayRaw);
        if (Number.isNaN(d.getTime())) return;

        const dayOnly = new Date(
          d.getFullYear(),
          d.getMonth(),
          d.getDate()
        );
        const diffDays = Math.floor(
          (today.getTime() - dayOnly.getTime()) / msPerDay
        );
        if (diffDays < 0 || diffDays >= 28) return;

        const pastWeekIndex = Math.floor(diffDays / 7); // 0 = эта неделя
        const arrIndex = 3 - pastWeekIndex; // W4 = самая старая, W1 = текущая
        const dayOfWeek = (dayOnly.getDay() + 6) % 7; // Mon=0..Sun=6
        weeks[arrIndex].counts[dayOfWeek] += 1;
      });

      const maxCount = Math.max(
        1,
        ...weeks.flatMap((w) => w.counts)
      );

      const normalized = weeks.map((w) => ({
        label: w.label,
        cells: w.counts.map((c) => (maxCount ? c / maxCount : 0)),
      }));

      setScheduleHeatmap(normalized);
    } catch (e) {
      console.error("Error loading schedule overview:", e);
      setUpcomingLesson(null);
      setScheduleHeatmap([]);
    }
  };

  const formatValue = (value) =>
    loadingStats ? "…" : value.toString();

  // процент загрузки преподавателей (цель ~20 студентов)
  const instructorLoadPct = ratios.studentsPerInstructor
    ? Math.max(
        0,
        Math.min(
          140,
          Math.round((ratios.studentsPerInstructor / 20) * 100)
        )
      )
    : 0;

  const formatUpcomingDateLabel = (lesson) => {
    if (!lesson?._date) return "Soon";
    const d = new Date(lesson._date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const justDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const diff =
      (justDate.getTime() - today.getTime()) /
      (24 * 60 * 60 * 1000);

    if (diff === 0) return "Today";
    if (diff === 1) return "Tomorrow";

    const weekday = d.toLocaleDateString(undefined, {
      weekday: "short",
    });
    const dateStr = d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
    return `${weekday}, ${dateStr}`;
  };

  const formatLessonTime = (lesson) => {
    const start = lesson?.start || lesson?.Start;
    const end = lesson?.end || lesson?.End;
    if (!start && !end) return "";
    if (!end) return start;
    return `${start} – ${end}`;
  };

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

        {/* КРАСИВЫЙ ДАШБОРД — только для Admin на / или /dashboard */}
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
                      How your curriculum is distributed across
                      faculties.
                    </p>
                  </div>
                  <span className={styles.chartBadge}>
                    Curriculum map
                  </span>
                </div>

                {coursesByDept.length === 0 ? (
                  <div className={styles.chartEmpty}>
                    No courses yet — create a course to see
                    distribution by department.
                  </div>
                ) : (
                  <div className={styles.chartBody}>
<ResponsiveContainer width="100%" height={210}>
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

                  {/* Индикатор загрузки преподов */}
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

            {/* Инсайты */}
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
                  Aim for a balanced number of courses per
                  department.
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

            {/* НОВЫЙ НИЖНИЙ БЛОК: ближайшее занятие + heatmap */}
            <section className={styles.scheduleRow}>
              {/* Upcoming schedule */}
              <div className={styles.upcomingCard}>
                <div className={styles.upcomingHeader}>
                  <div>
                    <h3 className={styles.upcomingTitle}>
                      Upcoming schedule
                    </h3>
                    <p className={styles.upcomingSubtitle}>
                      What’s happening in the next few days.
                    </p>
                  </div>
                </div>

                {!upcomingLesson ? (
                  <div className={styles.upcomingEmpty}>
                    No upcoming classes in the schedule.
                  </div>
                ) : (
                  <div className={styles.upcomingBody}>
                    <div className={styles.upcomingTagRow}>
                      <span className={styles.upcomingTag}>
                        {formatUpcomingDateLabel(upcomingLesson)}
                      </span>
                      <span className={styles.upcomingTime}>
                        {formatLessonTime(upcomingLesson)}
                      </span>
                    </div>
                    <div className={styles.upcomingMain}>
                      <div className={styles.upcomingCourse}>
                        {upcomingLesson.course?.name ||
                          upcomingLesson.Course?.Name ||
                          "Course"}
                      </div>
                      <div className={styles.upcomingMeta}>
                        <span>
                          {upcomingLesson.group?.name ||
                            upcomingLesson.Group?.Name ||
                            "General group"}
                        </span>
                        <span className={styles.dot}>•</span>
                        <span>
                          {upcomingLesson.room?.name ||
                            upcomingLesson.Room?.Name ||
                            "Room"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Heatmap */}
              <div className={styles.heatmapCard}>
                <div className={styles.heatmapHeader}>
                  <div>
                    <h3 className={styles.heatmapTitle}>
                      Weekly activity heatmap
                    </h3>
                    <p className={styles.heatmapSubtitle}>
                      How busy your schedule was across the last 4
                      weeks.
                    </p>
                  </div>
                </div>

                {scheduleHeatmap.length === 0 ? (
                  <div className={styles.heatmapEmpty}>
                    Not enough data yet. Once you add more lessons to
                    the schedule, this heatmap will light up.
                  </div>
                ) : (
                  <div className={styles.heatmapBody}>
                    <div className={styles.heatmapDays}>
                      <span></span>
                      <span>Mon</span>
                      <span>Tue</span>
                      <span>Wed</span>
                      <span>Thu</span>
                      <span>Fri</span>
                      <span>Sat</span>
                      <span>Sun</span>
                    </div>
                    <div className={styles.heatmapGrid}>
                      {scheduleHeatmap.map((week) => (
                        <div
                          key={week.label}
                          className={styles.heatmapRow}
                        >
                          <span
                            className={styles.heatmapWeekLabel}
                          >
                            {week.label}
                          </span>
                          {week.cells.map((val, di) => (
                            <div
                              key={di}
                              className={styles.heatmapCell}
                              style={{
                                opacity: 0.1 + val * 0.9,
                              }}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                    <div className={styles.heatmapLegend}>
                      <span>Less busy</span>
                      <div className={styles.heatmapLegendBar} />
                      <span>More busy</span>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* Контент других страниц (analytics, courses и т.д.) */}
        <main className={styles.content}>{children}</main>

        <AgentWidget user={user} />
      </div>
    </div>
  );
}
