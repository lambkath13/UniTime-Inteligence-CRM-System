import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../Api/Api";
import styles from "./LoginPage.module.css";
import GoogleAuth from "../Components/GoogleAuth"; 

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/auth/login", { email, password });
      onLogin(res.data.token);
    } catch (err) {
      console.error("Login error:", err);
      alert("Login failed. Please check your credentials.");
    }
  };

  return (
    <div className={styles.container}>
        <div className={styles.videoBackground}>
        <video
          src="/login-bg.mp4"
          autoPlay
          loop
          muted
          playsInline
        />
      </div>
      <div className={styles.card}>
        <h2 className={styles.title}>Login to UniTime CRM</h2>
        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            type="email"
            placeholder="Email"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className={styles.input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className={styles.button}>
            Login
          </button>
        </form>
      
        <div style={{ marginTop: 20 }}>
          <GoogleAuth onLogin={onLogin} />
        </div>

        <p className={styles.text}>
          Don’t have an account?{" "}
          <Link to="/register" className={styles.link}>
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
