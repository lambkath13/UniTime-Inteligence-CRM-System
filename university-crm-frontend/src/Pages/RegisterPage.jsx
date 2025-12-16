import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../Api/Api";
import styles from "./RegisterPage.module.css";

export default function RegisterPage({ onRegisterSuccess }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Student");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      alert("Passwords do not match!");
      return;
    }

    try {
      await API.post("/auth/register", {
        fullName,
        email,
        password,
        role,
      });
      alert("Registration successful!");
      onRegisterSuccess();
    } catch (err) {
      console.error("Register error:", err.response?.data || err);
      alert(err.response?.data?.error || "Error registering user.");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.videoBackground}>
        <video src="/login-bg.mp4" autoPlay loop muted playsInline />
      </div>

      <div className={styles.card}>
        <h2 className={styles.title}>Register</h2>
        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            type="text"
            placeholder="Full name"
            className={styles.input}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <select
            className={styles.input}
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="Student">Student</option>
            <option value="Instructor">Instructor</option>
            <option value="Admin">Admin</option>
          </select>
          <input
            type="password"
            placeholder="Password"
            className={styles.input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Confirm password"
            className={styles.input}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
          <button type="submit" className={styles.button}>
            Register
          </button>
        </form>

        <p className={styles.text}>
          Already have an account?{" "}
          <Link to="/login" className={styles.link}>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
