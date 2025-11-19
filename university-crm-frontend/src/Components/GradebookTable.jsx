import { useEffect, useState } from "react";
import API from "../Api/Api";
import styles from "./GradebookTable.module.css";

export default function GradebookTable({ user }) {
  const [grades, setGrades] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");

  // === Загрузка оценок и курсов ===
  const loadData = async () => {
    try {
      const resGrades = await API.get("/gradebook");
      const resCourses = await API.get("/courses");
      setGrades(resGrades.data);
      setCourses(resCourses.data);
    } catch (error) {
      console.error("Error loading gradebook:", error);
      alert("Failed to load gradebook data");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // === Изменение оценки ===
  const handleGradeChange = async (studentId, courseId, value) => {
    if (user?.role === "Student") return;

    try {
      await API.put(`/gradebook/${studentId}/${courseId}`, { grade: value });
      setGrades((prev) =>
        prev.map((g) =>
          g.studentId === studentId && g.courseId === courseId
            ? { ...g, grade: value }
            : g
        )
      );
    } catch (error) {
      console.error("Error updating grade:", error);
      alert("Failed to update grade");
    }
  };

  const filteredGrades = selectedCourse
    ? grades.filter((g) => g.courseName === selectedCourse)
    : grades;

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Gradebook</h2>

      {/* Фильтр по курсу */}
      <div className={styles.filter}>
        <label>Filter by Course:</label>
        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className={styles.select}
        >
          <option value="">All</option>
          {courses.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Таблица */}
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Student</th>
            <th>Course</th>
            <th>Grade</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {filteredGrades.map((g) => (
            <tr key={`${g.studentId}-${g.courseId}`}>
              <td>{g.studentName}</td>
              <td>{g.courseName}</td>
              <td>
                {user?.role === "Admin" || user?.role === "Instructor" ? (
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={g.grade}
                    onChange={(e) =>
                      handleGradeChange(g.studentId, g.courseId, e.target.value)
                    }
                    className={styles.input}
                  />
                ) : (
                  g.grade
                )}
              </td>
              <td
                className={
                  g.grade >= 90
                    ? styles.excellent
                    : g.grade >= 75
                    ? styles.good
                    : g.grade >= 60
                    ? styles.ok
                    : styles.bad
                }
              >
                {g.grade >= 90
                  ? "Excellent"
                  : g.grade >= 75
                  ? "Good"
                  : g.grade >= 60
                  ? "Pass"
                  : "Fail"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
