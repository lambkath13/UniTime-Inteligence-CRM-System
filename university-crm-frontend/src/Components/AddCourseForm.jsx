import { useState } from "react";
import API from "../Api/Api";
import styles from "./AddCourseForm.module.css";

export default function AddCourseForm({ onCourseAdded }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/courses", { name, description });
      alert("Course added!");
      setName("");
      setDescription("");
      if (onCourseAdded) onCourseAdded();
    } catch (err) {
      console.error("Error adding course:", err);
      alert("Error adding course.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h3 className={styles.title}>➕ Add new course</h3>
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
      <button type="submit" className={styles.button}>
        Save course
      </button>
    </form>
  );
}
