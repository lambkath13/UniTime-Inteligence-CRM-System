import { useState, useEffect } from "react";
import API from "../Api/Api";
import styles from "./EditCourseModal.module.css";

export default function EditCourseModal({ course, onClose, onSaved }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (course) {
      setName(course.name);
      setDescription(course.description);
    }
  }, [course]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/courses/${course.id}`, { name, description });
      alert("Course updated!");
      onSaved();
      onClose();
    } catch (err) {
      console.error("Error updating course:", err);
      alert("Error updating course");
    }
  };

  if (!course) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h3 className={styles.title}>Edit course</h3>
        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            type="text"
            placeholder="Course name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={styles.input}
          />
          <textarea
            placeholder="Course description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className={styles.textarea}
          />
          <div className={styles.actions}>
            <button type="button" onClick={onClose} className={styles.cancel}>
              Cancel
            </button>
            <button type="submit" className={styles.save}>
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
