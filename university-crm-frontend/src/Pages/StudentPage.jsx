import React, { useEffect, useState } from "react";
import API from "../Api/Api";
import styles from "./StudentPage.module.css";
import CourseFilters from "../Components/CourseFilters";

export default function StudentsPage({ user }) {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [predictions, setPredictions] = useState({});
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    facultyId: "",
    departmentId: "",
    year: "",
    groupId: "",
    disciplineId: "",
    search: "",
  });

  const loadStudents = async () => {
    try {
      const res = await API.get("/students");
      const data = res.data || [];
      setStudents(data);

      const preds = {};
      for (const student of data) {
        try {
          const predRes = await API.get(`/prediction/student/${student.id}`);
          preds[student.id] = predRes.data.predicted;
        } catch (e) {
          console.error(
            `Error loading prediction for student ${student.id}:`,
            e
          );
          preds[student.id] = null;
        }
      }
      setPredictions(preds);
    } catch (e) {
      console.error("Error loading students:", e);
      alert("Error loading students");
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    try {
      await API.delete(`/students/${id}`);
      loadStudents();
    } catch (e) {
      console.error("Error deleting student:", e);
      alert("Error deleting student");
    }
  };

  const handleFiltersChange = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  // --- вспомогалки по связям ---

  const getCoursesFromStudent = (s) => {
    if (Array.isArray(s.courses)) return s.courses;
    if (Array.isArray(s.Courses)) return s.Courses;
    if (Array.isArray(s.userCourses)) {
      return s.userCourses
        .map((uc) => uc.course || uc.Course)
        .filter(Boolean);
    }
    return [];
  };

  const matchFiltersByCourse = (s) => {
    const courses = getCoursesFromStudent(s);

    if (filters.facultyId || filters.departmentId || filters.disciplineId) {
      const facultyId = filters.facultyId ? Number(filters.facultyId) : null;
      const departmentId = filters.departmentId
        ? Number(filters.departmentId)
        : null;
      const disciplineId = filters.disciplineId
        ? Number(filters.disciplineId)
        : null;

      const hasMatch = courses.some((c) => {
        const dep = c.department || c.Department;
        const fac = dep?.faculty || dep?.Faculty;
        const disc = c.discipline || c.Discipline;

        if (facultyId && fac?.id !== facultyId) return false;
        if (departmentId && dep?.id !== departmentId) return false;
        if (disciplineId && disc?.id !== disciplineId) return false;

        return true;
      });

      if (!hasMatch) return false;
    }

    if (filters.year) {
      const year = Number(filters.year);
      const y =
        s.yearOfStudy ??
        s.YearOfStudy ??
        s.group?.year ??
        s.group?.Year ??
        s.user?.group?.year ??
        null;
      if (!y || y !== year) return false;
    }

    if (filters.groupId) {
      const gId = Number(filters.groupId);
      const gid =
        s.groupId ??
        s.GroupId ??
        s.group?.id ??
        s.group?.Id ??
        s.user?.groupId ??
        s.user?.GroupId ??
        null;
      if (!gid || gid !== gId) return false;
    }

    return true;
  };

  // поиск + фильтры
  const filtered = students.filter((s) => {
    const name = (s.fullName || s.user?.fullName || "").toLowerCase();
    const email = (s.email || s.user?.email || "").toLowerCase();
    const q = search.toLowerCase();

    if (q && !name.includes(q) && !email.includes(q)) return false;
    if (!matchFiltersByCourse(s)) return false;

    return true;
  });

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>👩‍🎓 Students</h2>

      {/* верхняя панель: поиск + кнопка фильтра */}
      <div className={styles.topBar}>
        <input
          type="text"
          placeholder="Search by name or email..."
          className={styles.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          type="button"
          className={styles.filterButton}
          onClick={() => setShowFilters((v) => !v)}
        >
          {showFilters ? "Hide filters" : "Filters"}
        </button>
      </div>

      {/* выпадающая панель фильтров по курсам/факультетам */}
      {showFilters && (
        <div className={styles.filtersCard}>
          <CourseFilters onChange={handleFiltersChange} />
        </div>
      )}

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Group</th>
              <th>ML.NET prediction</th>
              {user?.role === "Admin" && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => {
              const name = s.fullName || s.user?.fullName || "-";
              const email = s.email || s.user?.email || "-";
              const group =
                s.group || s.groupName || s.user?.group?.name || "-";

              return (
                <tr key={s.id}>
                  <td>{name}</td>
                  <td>{email}</td>
                  <td>{group}</td>
                  <td>
                    {predictions[s.id] !== undefined
                      ? predictions[s.id] ?? "Error"
                      : "Loading..."}
                  </td>
                  {user?.role === "Admin" && (
                    <td>
                      <button className={`${styles.btn} ${styles.edit}`}>
                        Edit
                      </button>
                      <button
                        className={`${styles.btn} ${styles.delete}`}
                        onClick={() => handleDelete(s.id)}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={user?.role === "Admin" ? 5 : 4}>
                  No students match current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
