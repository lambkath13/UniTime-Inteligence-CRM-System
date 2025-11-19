import React, { useState } from "react";
import styles from "./GradeForm.module.css";
import API from "../Api/Api";

export default function GradeForm({ studentId, onSaved }) {
  const [grade, setGrade] = useState("");
  const [attendance, setAttendance] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // 1. Сохраняем грейд
    await API.post("/grades", {
      userId: studentId,
      value: parseInt(grade),
      date: new Date().toISOString(),
      courseId: 1 // пример, можешь выбрать из селектора
    });
    // 2. Сохраняем attendance
    await API.post("/attendances", {
      userId: studentId,
      isPresent: attendance,
      date: new Date().toISOString(),
      scheduleId: 1 // пример, можешь выбрать из селектора
    });
    setGrade("");
    setAttendance(false);
    if (onSaved) onSaved();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label>
        Оценка:
        <input
          type="number"
          value={grade}
          min={1}
          max={100}
          onChange={e => setGrade(e.target.value)}
        />
      </label>
      <label>
        Присутствовал:
        <input
          type="checkbox"
          checked={attendance}
          onChange={e => setAttendance(e.target.checked)}
        />
      </label>
      <button className={styles.btn} type="submit">Сохранить</button>
    </form>
  );
}
