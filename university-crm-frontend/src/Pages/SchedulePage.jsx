import { useEffect, useState } from "react";
import API from "../Api/Api";
import styles from "./SchedulePage.module.css";

export default function SchedulePage({ user }) {
  const [schedule, setSchedule] = useState([]);
  const [view, setView] = useState("week"); // week | month

  const loadSchedule = async () => {
    try {
      const res = await API.get("/schedule");
      setSchedule(res.data);
    } catch (err) {
      console.error("Error loading schedule:", err);
      alert("Error loading schedule");
    }
  };

  useEffect(() => {
    loadSchedule();
  }, []);

  return (
    <div className={styles.container}>
      {/* Header with view toggle */}
      <div className={styles.header}>
        <h2 className={styles.title}>📅 Schedule</h2>
        <div className={styles.toggle}>
          <button
            className={`${styles.toggleBtn} ${
              view === "week" ? styles.active : ""
            }`}
            onClick={() => setView("week")}
          >
            Week
          </button>
          <button
            className={`${styles.toggleBtn} ${
              view === "month" ? styles.active : ""
            }`}
            onClick={() => setView("month")}
          >
            Month
          </button>
        </div>
      </div>

      {/* Week view */}
      {view === "week" && (
        <div className={styles.calendar}>
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className={styles.column}>
              <h3 className={styles.day}>{day}</h3>
              <div className={styles.slots}>
                {schedule
                  .filter((s) => s.day === day)
                  .map((s, idx) => (
                    <div
                      key={idx}
                      className={`${styles.event} ${
                        s.type === "lecture"
                          ? styles.lecture
                          : s.type === "lab"
                          ? styles.lab
                          : styles.seminar
                      }`}
                    >
                      <p className={styles.course}>{s.courseName}</p>
                      <p className={styles.time}>
                        {s.start} - {s.end}
                      </p>
                      <p className={styles.room}>Room {s.room}</p>
                      {(user?.role === "Admin" ||
                        user?.role === "Instructor") && (
                        <button className={styles.editBtn}>✏</button>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Month view (пока список) */}
      {view === "month" && (
        <div className={styles.monthGrid}>
          {schedule.map((s, idx) => (
            <div
              key={idx}
              className={`${styles.event} ${
                s.type === "lecture"
                  ? styles.lecture
                  : s.type === "lab"
                  ? styles.lab
                  : styles.seminar
              }`}
            >
              <p className={styles.course}>{s.courseName}</p>
              <p className={styles.time}>
                {s.day} {s.start}-{s.end}
              </p>
              <p className={styles.room}>Room {s.room}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
