import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";
import API from "../Api/Api";
import styles from "./AnalyticsPage.module.css";

export default function AnalyticsCharts() {
  const [performance, setPerformance] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [workload, setWorkload] = useState([]);
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const [resPerformance, resAttendance, resWorkload, resRooms] =
        await Promise.all([
          API.get("/analytics/performance"),
          API.get("/analytics/attendance"),
          API.get("/analytics/workload"),
          API.get("/analytics/rooms"),
        ]);

      const perfData = (resPerformance.data || []).map((p) => ({
        courseName: p.courseName,
        averageGrade: Number(p.averageGrade?.toFixed?.(1) ?? p.averageGrade),
      }));

      const attData = (resAttendance.data || []).map((a) => {
        const d = new Date(a.date);
        const label = d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
        return {
          dateLabel: label,
          attendance: Number(a.presentRate?.toFixed?.(1) ?? a.presentRate),
        };
      });

      const workloadData = (resWorkload.data || []).map((w) => ({
        label: w.label,
        sessions: w.sessions,
      }));

      const roomsData = (resRooms.data || []).map((r) => ({
        roomName: r.roomName,
        utilizationPercent: Number(
          r.utilizationPercent?.toFixed?.(1) ?? r.utilizationPercent
        ),
      }));

      setPerformance(perfData);
      setAttendance(attData);
      setWorkload(workloadData);
      setRooms(roomsData);
    } catch (error) {
      console.error("Error loading analytics:", error);
      alert("Failed to load analytics data.");
    }
  };

  const COLORS = ["#4F46E5", "#6366F1", "#818CF8", "#A5B4FC", "#C7D2FE"];

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>📊 University Analytics Dashboard</h2>

      <div className={styles.chartsGrid}>
        {/* --- 1. Средний балл по курсам --- */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.chartTitle}>Average Grades by Course</h3>
            <span className={styles.badge}>Academic</span>
          </div>
<ResponsiveContainer width="100%" height={250}>
  <BarChart
    data={performance}
    margin={{ top: 16, right: 16, left: 0, bottom: 32 }}
  >
    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
    <XAxis
      dataKey="courseName"
      interval={0}
      angle={-25}
      textAnchor="end"
      height={50}
    />
    <YAxis domain={[0, 100]} tickFormatter={(v) => v.toFixed(0)} />
    <Tooltip
      formatter={(value) => [
        `${Number(value).toFixed(1)}`,
        "Average grade",
      ]}
    />
    <Bar
      dataKey="averageGrade"
      radius={[8, 8, 0, 0]}
      fill="#4F46E5"
    />
  </BarChart>
</ResponsiveContainer>

        </div>

        {/* --- 2. Посещаемость --- */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.chartTitle}>Attendance Trend</h3>
            <span className={styles.badge}>Engagement</span>
          </div>
<ResponsiveContainer width="100%" height={240}>
  <LineChart data={attendance}>
    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
    <XAxis dataKey="dateLabel" />
    <YAxis
      domain={[0, 100]}
      tickFormatter={(v) => `${v.toFixed(0)}%`}
    />
    <Tooltip
      formatter={(value) => [
        `${Number(value).toFixed(1)}%`,
        "Attendance",
      ]}
    />
    <Line
      type="monotone"
      dataKey="attendance"
      stroke="#6366F1"
      strokeWidth={3}
      dot={{ r: 4, stroke: "#6366F1", fill: "#EEF2FF" }}
      activeDot={{ r: 6 }}
    />
  </LineChart>
</ResponsiveContainer>
        </div>

        {/* --- 3. Нагрузка преподавателей --- */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.chartTitle}>Instructor Workload</h3>
            <span className={styles.badge}>Staff</span>
          </div>
<ResponsiveContainer width="100%" height={280}>
  <PieChart>
    <Pie
      data={workload}
      dataKey="sessions"
      nameKey="label"
      innerRadius={70}
      outerRadius={105}
      paddingAngle={2}
      labelLine={false}
      label={(entry) => `${entry.label} (${entry.sessions})`}
    >
      {workload.map((entry, index) => (
        <Cell
          key={`cell-${index}`}
          fill={COLORS[index % COLORS.length]}
        />
      ))}
    </Pie>
    <Tooltip formatter={(value) => [`${value}`, "Sessions"]} />
    <Legend
      layout="horizontal"
      verticalAlign="bottom"
      iconSize={10}
      wrapperStyle={{ fontSize: "12px" }}
    />
  </PieChart>
</ResponsiveContainer>
        </div>

        {/* --- 4. Загруженность аудиторий --- */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.chartTitle}>Room Utilization</h3>
            <span className={styles.badge}>Infrastructure</span>
          </div>
<ResponsiveContainer width="100%" height={240}>
  <BarChart
    data={rooms}
    layout="vertical"
    margin={{ top: 16, right: 16, left: 40, bottom: 0 }}
  >
    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
    <XAxis
      type="number"
      domain={[0, 100]}
      tickFormatter={(v) => `${v.toFixed(0)}%`}
    />
    <YAxis type="category" dataKey="roomName" width={80} />
    <Tooltip
      formatter={(value) => [
        `${Number(value).toFixed(1)}%`,
        "Utilization",
      ]}
    />
    <Bar
      dataKey="utilizationPercent"
      radius={[0, 8, 8, 0]}
      fill="#22C55E"
    />
  </BarChart>
</ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
