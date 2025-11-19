import { useEffect, useState } from "react";
import API from "../Api/Api";
import styles from "./InstructorPage.module.css";
import GradeForm from "../Components/GradeForm.jsx";

export default function InstructorsPage({ user }) {
  const [instructors, setInstructors] = useState([]);
  const [search, setSearch] = useState("");
  const [gradeModalStudentId, setGradeModalStudentId] = useState(null);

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
    const name =
      (i.fullName || i.user?.fullName || "").toLowerCase();
    const email =
      (i.email || i.user?.email || "").toLowerCase();
    const q = search.toLowerCase();
    return name.includes(q) || email.includes(q);
  });

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>👨‍🏫 Instructors</h2>
      <input
        type="text"
        placeholder="Search by name or email..."
        className={styles.search}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((i) => {
              const name = i.fullName || i.user?.fullName || "-";
              const email = i.email || i.user?.email || "-";
              const dept =
                i.department || i.user?.department || "-";

              return (
                <tr key={i.id}>
                  <td>{name}</td>
                  <td>{email}</td>
                  <td>{dept}</td>
                  <td>
                    <button
                      className={styles.btn}
                      onClick={() => setGradeModalStudentId(i.id)}
                    >
                      Добавить грейд/аттенденс
                    </button>
                    {user?.role === "Admin" && (
                      <>
                        <button className={`${styles.btn} ${styles.edit}`}>
                          Edit
                        </button>
                        <button
                          className={`${styles.btn} ${styles.delete}`}
                          onClick={() => handleDelete(i.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                    {gradeModalStudentId === i.id && (
                      <GradeForm
                        studentId={i.id}
                        onSaved={() => {
                          setGradeModalStudentId(null);
                          loadInstructors();
                        }}
                      />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
