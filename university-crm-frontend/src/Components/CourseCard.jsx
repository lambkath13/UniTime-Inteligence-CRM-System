import styles from "./CourseCard.module.css";

export default function CourseCard({ course, user, onEdit, onDelete }) {
  return (
    <div className={styles.card}>
      <div>
        <h3 className={styles.title}>{course.name}</h3>
        <p className={styles.desc}>{course.description}</p>
      </div>

      {(user?.role === "Admin" || user?.role === "Instructor") && (
        <div className={styles.actions}>
          <button onClick={() => onEdit(course)} className={`${styles.button} ${styles.edit}`}>
            ✏️ Edit
          </button>
          {user?.role === "Admin" && (
            <button onClick={() => onDelete(course.id)} className={`${styles.button} ${styles.delete}`}>
              ❌ Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
