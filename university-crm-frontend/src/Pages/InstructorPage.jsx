import { useEffect, useState } from "react";
import API from "../Api/Api";
import styles from "./InstructorPage.module.css";
import GradeForm from "../Components/GradeForm.jsx";

export default function InstructorsPage({ user }) {
  const [instructors, setInstructors] = useState([]);
  const [search, setSearch] = useState("");
  const [gradeModalInstructorId, setGradeModalInstructorId] = useState(null);

  const loadInstructors = async () => {
    try {
      const res = await API.get("/instructors");
      setInstructors(res.data || []);
    } catch (err) {
      console.error("Error loading instructors:", err);
      alert("Error loading instructors");
    }
  };

  useEffect(() => {
    loadInstructors();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this instructor?")) return;
    try {
      await API.delete(`/instructors/${id}`);
      loadInstructors();
    } catch (err) {
      console.error("Error deleting instructor:", err);
      alert("Error deleting instructor");
    }
  };

  const filtered = instructors.filter((i) => {
    const name = (i.fullName || i.user?.fullName || "").toLowerCase();
    const email = (i.email || i.user?.email || "").toLowerCase();
    const q = search.toLowerCase();
    return name.includes(q) || email.includes(q);
  });

  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.title}>👨‍🏫 Instructors</h2>
          <p className={styles.subtitle}>
            Manage instructors, departments and academic activity.
          </p>
        </div>
        <input
          type="text"
          placeholder="Search by name or email…"
          className={styles.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className={styles.cardsGrid}>
        {filtered.map((i) => {
          const name = i.fullName || i.user?.fullName || "-";
          const email = i.email || i.user?.email || "-";
          const dept = i.department || i.user?.department || "-";

          const isFormOpen = gradeModalInstructorId === i.id;

          return (
            <article
              key={i.id}
              className={`${styles.card} ${isFormOpen ? styles.cardActive : ""}`}
            >
              <div className={styles.cardMain}>
                <div className={styles.avatarWrapper}>
                  <div className={styles.avatarCircle}>
                    {name.charAt(0).toUpperCase()}
                  </div>
                </div>
                <div className={styles.cardText}>
                  <h3 className={styles.cardName}>{name}</h3>
                  <p className={styles.cardEmail}>{email}</p>
                  <p className={styles.cardDeptLabel}>Department</p>
                  <p className={styles.cardDept}>{dept}</p>
                </div>
              </div>

              <div className={styles.cardBottom}>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() =>
                    setGradeModalInstructorId(isFormOpen ? null : i.id)
                  }
                >
                  {isFormOpen ? "Close panel" : "Add grade / attendance"}
                </button>

                {user?.role === "Admin" && (
                  <div className={styles.iconActions}>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.iconEdit}`}
                      title="Edit"
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.iconDelete}`}
                      title="Delete"
                      onClick={() => handleDelete(i.id)}
                    >
                      🗑
                    </button>
                  </div>
                )}
              </div>

              <div
                className={`${styles.slidePanel} ${
                  isFormOpen ? styles.slidePanelOpen : ""
                }`}
              >
                <GradeForm
                  studentId={i.id}
                  onSaved={() => {
                    setGradeModalInstructorId(null);
                    loadInstructors();
                  }}
                />
              </div>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className={styles.emptyState}>
            No instructors found. Try another query.
          </div>
        )}
      </div>
    </div>
  );
}
