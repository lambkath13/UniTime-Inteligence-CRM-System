import React, { useState } from "react";
import styles from "./GradeForm.module.css";
import API from "../Api/Api";

export default function GradeForm({ studentId, onSaved }) {
  const [grade, setGrade] = useState("");
  const [attendance, setAttendance] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!grade) return;

    setSaving(true);
    try {
      const now = new Date().toISOString();

      await API.post("/grades", {
        userId: studentId,
        value: parseInt(grade, 10),
        date: now,
        courseId: 1,
      });

      await API.post("/attendances", {
        userId: studentId,
        isPresent: attendance,
        date: now,
        scheduleId: 1,
      });

      setGrade("");
      setAttendance(false);
      if (onSaved) onSaved();
    } catch (err) {
      console.error("Error saving grade/attendance:", err);
      alert("Failed to save grade or attendance");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.fieldGroup}>
        <label className={styles.label}>
          Grade
          <input
            type="number"
            min={1}
            max={100}
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className={styles.input}
            placeholder="0–100"
          />
        </label>
      </div>

      <div className={styles.fieldInline}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={attendance}
            onChange={(e) => setAttendance(e.target.checked)}
          />
          <span>Present</span>
        </label>

        <button
          className={styles.btn}
          type="submit"
          disabled={saving || !grade}
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
