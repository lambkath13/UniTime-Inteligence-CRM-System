// src/Pages/GradebookPage.jsx
import { useEffect, useState } from "react";
import API from "../Api/Api";
import GradebookTable from "../Components/GradebookTable";
import StudentPredictCard from "../Components/StudentPredictCard";
import styles from "./GradebookPage.module.css";

export default function GradebookPage({ user }) {
  const [myGrades, setMyGrades] = useState([]);
  const [myLoading, setMyLoading] = useState(true);

  const isStudent = user?.role === "Student";

  // ===== Загрузка данных для STUDENT =====
  useEffect(() => {
    if (!isStudent || !user?.id) return;

    const loadMyGrades = async () => {
      setMyLoading(true);
      try {
        const { data } = await API.get(`/grades/${user.id}`);
        setMyGrades(
          (data || []).map((g) => ({
            id: g.id,
            courseName: g.course?.name || g.courseName || "Course",
            grade: g.value ?? g.grade ?? null,
            date: g.date || null,
          }))
        );
      } catch (e) {
        console.error("Error loading my grades:", e);
      } finally {
        setMyLoading(false);
      }
    };

    loadMyGrades();
  }, [isStudent, user]);

  // ================== РЕНДЕР ==================

  // ---- Вариант для STUDENT ----
  if (isStudent) {
    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h2 className={styles.title}>My Gradebook</h2>
            <p className={styles.subtitle}>
              Your grades and attendance for enrolled courses.
            </p>
          </div>
        </header>

        {myLoading && (
          <div className={styles.info}>Loading your grades…</div>
        )}

        {!myLoading && (
          <div className={styles.card}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Grade</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {myGrades.length === 0 ? (
                  <tr>
                    <td colSpan={3} className={styles.emptyRow}>
                      No grades yet.
                    </td>
                  </tr>
                ) : (
                  myGrades.map((g) => (
                    <tr key={g.id}>
                      <td>{g.courseName}</td>
                      <td>{g.grade ?? "—"}</td>
                      <td>
                        {g.date
                          ? new Date(g.date).toLocaleDateString()
                          : "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className={styles.predictionBlock}>
          <StudentPredictCard />
        </div>
      </div>
    );
  }

  // ---- Вариант для ADMIN / INSTRUCTOR ----
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* courseId больше не нужен – фильтр внутри таблицы */}
        <GradebookTable user={user} />
      </div>

      <div className={styles.predictionBlock}>
        <StudentPredictCard />
      </div>
    </div>
  );
}
