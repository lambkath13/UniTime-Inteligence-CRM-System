import { useState, useEffect } from "react";
import API from "../Api/Api";
import styles from "./InstructorForm.module.css";

export default function InstructorForm({ instructor, onSaved }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");

  useEffect(() => {
    if (instructor) {
      setFullName(instructor.fullName);
      setEmail(instructor.email);
      setDepartment(instructor.department || "");
    } else {
      setFullName("");
      setEmail("");
      setDepartment("");
    }
  }, [instructor]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (instructor) {
        await API.put(`/instructors/${instructor.id}`, { fullName, email, department });
        alert("Instructor updated!");
      } else {
        await API.post("/instructors", { fullName, email, department });
        alert("Instructor added!");
      }
      onSaved();
    } catch (err) {
      console.error("Error saving instructor:", err);
      alert("Could not save instructor");
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h3 className={styles.title}>
        {instructor ? "Edit Instructor" : "Add Instructor"}
      </h3>
      <input
        type="text"
        placeholder="Full name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        required
        className={styles.input}
      />
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        className={styles.input}
      />
      <input
        type="text"
        placeholder="Department"
        value={department}
        onChange={(e) => setDepartment(e.target.value)}
        className={styles.input}
      />
      <button type="submit" className={styles.button}>
        {instructor ? "Save" : "Add"}
      </button>
    </form>
  );
}
