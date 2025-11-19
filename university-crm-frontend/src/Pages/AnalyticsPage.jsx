import { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import API from "../Api/Api";
import styles from "./AnalyticsPage.module.css";

export default function AnalyticsCharts() {
  const [performance, setPerformance] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [workload, setWorkload] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [loading, setLoading] = useState(false);

useEffect(() => {
  loadAnalytics();
}, []);

const loadAnalytics = async () => {
  setLoading(true);
  try {
    const [perf, att, work, room] = await Promise.allSettled([
      API.get("/analytics/performance"),
      API.get("/analytics/attendance"),
      API.get("/analytics/workload"),
      API.get("/analytics/rooms"),
    ]);

    if (perf.status === "fulfilled") {
      setPerformance(perf.value.data || []);
    }
    if (att.status === "fulfilled") {
      setAttendance(att.value.data || []);
    }
    if (work.status === "fulfilled") {
      setWorkload(work.value.data || []);
    }
    if (room.status === "fulfilled") {
      setRooms(room.value.data || []);
    }
  } catch (err) {
    console.error("Error loading analytics:", err);
  } finally {
    setLoading(false);
  }
};

const performanceOptions = {
  chart: { type: "bar", toolbar: { show: false } },
  plotOptions: { bar: { borderRadius: 6, columnWidth: "50%" } },
  dataLabels: { enabled: false },
  xaxis: {
    categories: performance.map((p) => p.courseName || "Course"),
    labels: { rotate: -30 },
  },
  yaxis: { title: { text: "Average grade" }, max: 100 },
  tooltip: { y: { formatter: (val) => `${val.toFixed(1)}%` } },
};

const performanceSeries = [
  {
    name: "Average grade",
    data: performance.map((p) => p.averageGrade ?? 0),
  },
];


// =============== 2. Посещаемость по месяцам (Line) ===============
const attendanceOptions = {
  chart: { type: "line", toolbar: { show: false } },
  stroke: { curve: "smooth", width: 3 },
  dataLabels: { enabled: false },
  xaxis: {
    categories: attendance.map((a) => {
      if (!a.date) return "";
      const d = new Date(a.date);
      // красивый формат, типа "Feb 1"
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }),
  },
  yaxis: {
    min: 0,
    max: 100,
    title: { text: "Attendance (%)" },
  },
  tooltip: {
    y: { formatter: (val) => `${val.toFixed(1)}%` },
  },
};

const attendanceSeries = [
  {
    name: "Attendance",
    data: attendance.map((a) => a.presentRate ?? 0),
  },
];



const workloadOptions = {
  chart: { type: "donut" },
  labels: workload.map((w) => w.label || w.name || "Course"),
  legend: {
    position: "bottom",
    fontSize: "12px",
  },
  dataLabels: {
    enabled: true,
    formatter: (val) => `${val.toFixed(1)}%`,
  },
};

const workloadSeries = workload.map((w) => w.sessions ?? w.value ?? 0);


const roomsOptions = {
  chart: {
    type: "bar",
    toolbar: { show: false },
  },
  plotOptions: {
    bar: {
      horizontal: true,
      borderRadius: 6,
      barHeight: "60%",
    },
  },
  dataLabels: { enabled: false },
  xaxis: {
    max: 100,
    title: { text: "Utilization (%)" },
  },
  yaxis: {
    labels: {
      style: { fontSize: "11px" },
    },
  },
  tooltip: {
    y: { formatter: (val) => `${val.toFixed(1)}%` },
  },
};

const roomsCategories = rooms.map(
  (r) => r.roomName || r.name || r.code || "Room"
);

const roomsSeries = [
  {
    name: "Utilization",
    data: rooms.map((r) =>
      r.utilization != null ? r.utilization * 100 : 0
    ),
  },
];

const roomsOptionsWithCategories = {
  ...roomsOptions,
  yaxis: { ...roomsOptions.yaxis, categories: roomsCategories },
};


  return (
    <div className={styles.container}>
      {loading && <div className={styles.info}>Loading analytics…</div>}

      <div className={styles.grid}>
        {/* 1. Средний балл по курсам */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Average Grades by Course</h3>
            <span className={styles.badge}>Academic</span>
          </div>

          {performance.length === 0 ? (
            <p className={styles.empty}>No performance data yet.</p>
          ) : (
            <Chart
              options={performanceOptions}
              series={performanceSeries}
              type="bar"
              height={300}
            />
          )}
        </div>

        {/* 2. Тренд посещаемости */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Attendance Trend</h3>
            <span className={styles.badgeBlue}>Engagement</span>
          </div>

          {attendance.length === 0 ? (
            <p className={styles.empty}>No attendance data yet.</p>
          ) : (
            <Chart
              options={attendanceOptions}
              series={attendanceSeries}
              type="line"
              height={300}
            />
          )}
        </div>

        {/* 3. Нагрузка преподавателей */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Instructor Workload</h3>
            <span className={styles.badgePurple}>Staff</span>
          </div>

          {workload.length === 0 ? (
            <p className={styles.empty}>No workload data yet.</p>
          ) : (
            <Chart
              options={workloadOptions}
              series={workloadSeries}
              type="donut"
              height={300}
            />
          )}
        </div>

        {/* 4. Загруженность аудиторий */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Room Utilization</h3>
            <span className={styles.badgeGreen}>Infrastructure</span>
          </div>

          {rooms.length === 0 ? (
            <p className={styles.empty}>No room utilization data yet.</p>
          ) : (
            <Chart
              options={roomsOptionsWithCategories}
              series={roomsSeries}
              type="bar"
              height={300}
            />
          )}
        </div>
      </div>
    </div>
  );
}
