// src/Pages/StudentPage.jsx
import React, { useEffect, useState } from "react";
import API from "../Api/Api";
import CourseFilters from "../Components/CourseFilters.jsx";
import styles from "./StudentPage.module.css";

export default function StudentsPage({ user }) {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [courseFilters, setCourseFilters] = useState({
    facultyId: "",
    departmentId: "",
    year: "",
    groupId: "",
    disciplineId: "",
  });

  // ---- загрузка студентов ----
  const loadStudents = async () => {
    try {
      const res = await API.get("/students");
      const data = res.data || [];
      setStudents(data);
    } catch (e) {
      console.error("Error loading students:", e);
      alert("Error loading students");
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  // ---- фильтрация ----
  const filtered = students.filter((s) => {
    const name = s.user?.fullName || s.fullName || "";
    const email = s.user?.email || s.email || "";

    const q = search.toLowerCase().trim();
    if (
      q &&
      !name.toLowerCase().includes(q) &&
      !email.toLowerCase().includes(q)
    ) {
      return false;
    }

    if (courseFilters.departmentId) {
      const depId =
        s.departmentId ??
        s.DepartmentId ??
        s.department?.id ??
        s.department?.Id ??
        null;
      if (!depId || String(depId) !== String(courseFilters.departmentId)) {
        return false;
      }
    }

    if (courseFilters.facultyId) {
      const facId =
        s.facultyId ??
        s.FacultyId ??
        s.faculty?.id ??
        s.faculty?.Id ??
        null;
      if (!facId || String(facId) !== String(courseFilters.facultyId)) {
        return false;
      }
    }

    if (courseFilters.year) {
      const y = s.yearOfStudy ?? s.YearOfStudy ?? s.year ?? null;
      if (!y || String(y) !== String(courseFilters.year)) {
        return false;
      }
    }

    if (courseFilters.groupId) {
      const gid =
        s.groupId ?? s.GroupId ?? s.group?.id ?? s.group?.Id ?? null;
      if (!gid || String(gid) !== String(courseFilters.groupId)) {
        return false;
      }
    }

    if (courseFilters.disciplineId) {
      const discId =
        s.disciplineId ??
        s.DisciplineId ??
        s.discipline?.id ??
        s.discipline?.Id ??
        null;
      if (!discId || String(discId) !== String(courseFilters.disciplineId)) {
        return false;
      }
    }

    return true;
  });

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    try {
      await API.delete(`/students/${id}`);
      await loadStudents();
    } catch (e) {
      console.error("Error deleting student:", e);
      alert("Error deleting student");
    }
  };

  const getInitials = (name) => {
    if (!name || name === "-") return "?";
    return name
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>👩‍🎓 Students</h2>

      {/* верхняя панель: поиск */}
      <div className={styles.topBar}>
        <input
          type="text"
          placeholder="Search by name or email..."
          className={styles.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* фильтры слева */}
      <CourseFilters onChange={setCourseFilters} />

      {/* таблица-«карточка» */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>#</th>
              <th>Student</th>
              <th>Group / Year</th>
              {user?.role === "Admin" && (
                <th className={styles.actionsCol}>Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s, index) => {
              const name = s.user?.fullName || s.fullName || "-";
              const email = s.user?.email || s.email || "-";
              const group =
                s.groupName ??
                s.GroupName ??
                s.group?.name ??
                s.group?.Name ??
                "-";
              const year =
                s.yearOfStudy ?? s.YearOfStudy ?? s.year ?? "-";

              return (
                <tr key={s.id}>
                  <td>{index + 1}</td>

                  {/* Student cell: avatar + name + email */}
                  <td>
                    <div className={styles.studentCell}>
                      <div className={styles.avatar}>
                        {getInitials(name)}
                      </div>
                      <div>
                        <div className={styles.studentName}>{name}</div>
                        <div className={styles.studentEmail}>{email}</div>
                      </div>
                    </div>
                  </td>

                  {/* Group / Year badges */}
                  <td>
                    <div className={styles.badgeRow}>
                      <span className={styles.badgePrimary}>{group}</span>
                      <span className={styles.badgeGhost}>
                        {year === "-" ? "—" : `${year} year`}
                      </span>
                    </div>
                  </td>

                  {user?.role === "Admin" && (
                    <td className={styles.actionsCell}>
                      <button
                        className={`${styles.btn} ${styles.edit}`}
                      >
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
                <td
                  colSpan={user?.role === "Admin" ? 4 : 3}
                  className={styles.emptyRow}
                >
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
