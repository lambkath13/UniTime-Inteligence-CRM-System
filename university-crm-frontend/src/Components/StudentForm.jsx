import { useState, useEffect } from "react";
import API from "../Api/Api";
import styles from "./StudentForm.module.css";

export default function StudentForm({ student, onSaved }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [groupName, setGroupName] = useState("");

  useEffect(() => {
    if (student) {
      setFullName(student.fullName);
      setEmail(student.email);
      setGroupName(student.groupName || "");
    } else {
      setFullName("");
      setEmail("");
      setGroupName("");
    }
  }, [student]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (student) {
        await API.put(`/students/${student.id}`, { fullName, email, groupName });
        alert("Student updated!");
      } else {
        await API.post("/students", { fullName, email, groupName });
        alert("Student added!");
      }
      onSaved();
    } catch (err) {
      console.error("Error saving student:", err);
      alert("Could not save student");
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h3 className={styles.title}>
        {student ? "Edit Student" : "Add Student"}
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
        placeholder="Group"
        value={groupName}
        onChange={(e) => setGroupName(e.target.value)}
        className={styles.input}
      />
      <button type="submit" className={styles.button}>
        {student ? "Save" : "Add"}
      </button>
    </form>
  );
}
