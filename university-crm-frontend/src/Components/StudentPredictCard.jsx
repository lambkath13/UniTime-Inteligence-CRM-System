import React, { useState } from "react";
import styles from "./StudentPredictCard.module.css";
import API from "../Api/Api"; // или замени на твой путь

export default function StudentPredictCard() {
  const [form, setForm] = useState({
    attendance: "",
    quiz1: "",
    midterm: "",
    quiz2: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePredict = async (e) => {
  e.preventDefault();
  setResult(null);
  setLoading(true);
  try {
    const res = await API.post("/ml/predict", {
      attendance: parseFloat(form.attendance),
      quiz1: parseFloat(form.quiz1),
      midterm: parseFloat(form.midterm),
      quiz2: parseFloat(form.quiz2),
    });
    setResult(res.data.predicted_final_exam);
  } catch {
    setResult("Ошибка!");
  }
  setLoading(false);
};

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>Final Grade Prediction (ML.NET)</h3>
      <form className={styles.form} onSubmit={handlePredict}>
        <div className={styles.fields}>
          <label>
            Attendance (%):
            <input
              name="attendance"
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={form.attendance}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Quiz 1:
            <input
              name="quiz1"
              type="number"
              min="0"
              max="100"
              value={form.quiz1}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Midterm:
            <input
              name="midterm"
              type="number"
              min="0"
              max="100"
              value={form.midterm}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Quiz 2:
            <input
              name="quiz2"
              type="number"
              min="0"
              max="100"
              value={form.quiz2}
              onChange={handleChange}
              required
            />
          </label>
        </div>
        <button className={styles.btn} disabled={loading}>
          {loading ? "Predicting..." : "Predict Final Grade"}
        </button>
      </form>
      {result !== null && (
        <div className={styles.result}>
          <span>Predicted Final Exam: </span>
          <strong>{typeof result === "number" ? result.toFixed(2) : result}</strong>
        </div>
      )}
    </div>
  );
}
