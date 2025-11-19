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
import styles from "./AnalyticsCharts.module.css";

export default function AnalyticsCharts() {
  const [performance, setPerformance] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [workload, setWorkload] = useState([]);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const [resPerformance, resAttendance, resWorkload] = await Promise.all([
        API.get("/analytics/performance"),
        API.get("/analytics/attendance"),
        API.get("/analytics/workload"),
      ]);

      setPerformance(resPerformance.data);
      setAttendance(resAttendance.data);
      setWorkload(resWorkload.data);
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
        {/* --- 1. Средний балл студентов --- */}
        <div className={styles.card}>
          <h3 className={styles.chartTitle}>Average Grades by Course</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={performance} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="course" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="averageGrade" fill="#4F46E5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* --- 2. Посещаемость студентов --- */}
        <div className={styles.card}>
          <h3 className={styles.chartTitle}>Attendance Rate</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={attendance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="attendance"
                stroke="#6366F1"
                strokeWidth={3}
                dot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* --- 3. Загрузка преподавателей --- */}
        <div className={styles.card}>
          <h3 className={styles.chartTitle}>Instructor Workload Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={workload}
                dataKey="hours"
                nameKey="instructor"
                outerRadius={100}
                label
              >
                {workload.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
