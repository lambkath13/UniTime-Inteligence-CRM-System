// src/Pages/CoursePage.jsx
import { useEffect, useState } from "react";
import API from "../Api/Api";
import styles from "./CoursePage.module.css";

export default function CoursesPage({ user }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState(null);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const res = await API.get("/courses"); // без фильтров, берём всё
      const data = res.data || [];
      setCourses(data);
      if (!selectedCourse && data.length > 0) {
        setSelectedCourse(data[0]);
      }
    } catch (err) {
      console.error("Error loading courses:", err);
      alert("Error loading courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    try {
      await API.delete(`/courses/${id}`);
      if (selectedCourse?.id === id) {
        setSelectedCourse(null);
      }
      loadCourses();
    } catch (err) {
      console.error("Error deleting course:", err);
      alert("Error deleting course");
    }
  };

  const filtered = courses.filter((c) => {
    const q = search.toLowerCase();
    if (!q) return true;
    return (
      c.name?.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q)
    );
  });

  const handleSelectCourse = (course) => {
    setSelectedCourse(course);
  };

  // Получаем преподавателей из UserCourses
  const getInstructorsFromCourse = (course) => {
    if (!course) return [];
    const userCourses = course.userCourses || course.UserCourses || [];
    return userCourses
      .filter(
        (uc) =>
          (uc.roleInCourse || uc.RoleInCourse || "").toLowerCase() ===
          "instructor"
      )
      .map((uc) => uc.user || uc.User)
      .filter(Boolean);
  };

  const instructors = getInstructorsFromCourse(selectedCourse);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Courses</h2>
          <p className={styles.subtitle}>
            Browse all courses and see detailed information about each one.
          </p>
        </div>
      </header>

      <div className={styles.layout}>
        {/* Левая колонка – список курсов */}
        <section className={styles.listSection}>
          <div className={styles.listHeader}>
            <h3 className={styles.listTitle}>All courses</h3>
            <input
              type="text"
              placeholder="Search by course name..."
              className={styles.search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading && <div className={styles.info}>Loading courses…</div>}

          {!loading && filtered.length === 0 && (
            <div className={styles.info}>No courses found.</div>
          )}

          <ul className={styles.courseList}>
            {filtered.map((course) => (
              <li
                key={course.id}
                className={
                  selectedCourse?.id === course.id
                    ? `${styles.courseItem} ${styles.courseItemActive}`
                    : styles.courseItem
                }
                onClick={() => handleSelectCourse(course)}
              >
                <div className={styles.courseName}>{course.name}</div>
                <div className={styles.courseMeta}>
                  {course.discipline?.name ||
                    course.department?.name ||
                    "General course"}
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Правая колонка – детали курса */}
        <section className={styles.detailSection}>
          {selectedCourse ? (
            <div className={styles.detailCard}>
              <div className={styles.detailHeader}>
                <h3 className={styles.detailTitle}>{selectedCourse.name}</h3>
                {user?.role === "Admin" && (
                  <button
                    className={styles.deleteBtn}
                    onClick={() => handleDelete(selectedCourse.id)}
                  >
                    Delete
                  </button>
                )}
              </div>

              <p className={styles.detailDescription}>
                {selectedCourse.description || "No description provided."}
              </p>

              <div className={styles.detailBlock}>
                <h4 className={styles.blockTitle}>Discipline & Department</h4>
                <p className={styles.blockText}>
                  Discipline:{" "}
                  <strong>
                    {selectedCourse.discipline?.name || "—"}
                  </strong>
                  <br />
                  Department:{" "}
                  <strong>
                    {selectedCourse.department?.name || "—"}
                  </strong>
                </p>
              </div>

              <div className={styles.detailBlock}>
                <h4 className={styles.blockTitle}>Instructors</h4>
                {instructors.length === 0 ? (
                  <p className={styles.blockText}>
                    No instructors assigned to this course yet.
                  </p>
                ) : (
                  <ul className={styles.instructorList}>
                    {instructors.map((inst) => (
                      <li key={inst.id} className={styles.instructorItem}>
                        <div className={styles.instructorName}>
                          {inst.fullName}
                        </div>
                        <div className={styles.instructorMeta}>
                          {inst.email}
                          {inst.department && ` • ${inst.department}`}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <div className={styles.detailPlaceholder}>
              Select a course from the list to see details.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
