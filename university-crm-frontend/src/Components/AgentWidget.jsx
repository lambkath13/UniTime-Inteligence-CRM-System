import { useState } from "react";
import API from "../Api/Api";
import styles from "./AgentWidget.module.css";

export default function AgentWidget({ user }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: `Hi, ${user?.fullName || "student"}! I'm a UniTime assistant. How can I help?`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Toggle chat open/close
  const toggleOpen = () => setIsOpen((v) => !v);

  // Sending messages
  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    setMessages((prev) => [...prev, { from: "user", text: input.trim() }]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await API.post("/agent/ask", { question: input.trim() });
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: res.data?.answer || "Unable to receive response. 😔" },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: "There was an error accessing the bot. Please try again later." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Красивая кнопка запуска */}
<button
  type="button"
  className={`${styles.launcher} ${isOpen ? styles.launcherOpen : ""}`}
  onClick={toggleOpen}
  aria-label={isOpen ? "Close UniTime ChatBot" : "Open UniTime ChatBot"}
>
  <span className={styles.launcherText}>
    {isOpen ? "×" : "ChatBot"}
  </span>
</button>

      {/* Окно чата с плавной анимацией */}
      <div
        className={`${styles.overlay} ${isOpen ? styles.show : ""}`}
        onClick={toggleOpen}
        aria-hidden="true"
      />
      <div className={`${styles.chatWindow} ${isOpen ? styles.open : ""}`}>
        <div className={styles.header}>
          <span>UniTime ChatBot</span>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={toggleOpen}
            aria-label="Close ChatBot"
          >
            ×
          </button>
        </div>
        <div className={styles.chatBody}>
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`${styles.message} ${m.from === "user" ? styles.user : styles.bot}`}
            >
              <div className={styles.messageBubble}>{m.text}</div>
            </div>
          ))}
          {isLoading && (
            <div className={`${styles.message} ${styles.bot}`}>
              <div className={styles.messageBubble}>writing an answer…</div>
            </div>
          )}
        </div>
        <form className={styles.form} onSubmit={handleSend}>
          <input
            type="text"
            className={styles.input}
            placeholder="Ask a question…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoComplete="off"
          />
          <button
            type="submit"
            className={styles.sendBtn}
            disabled={isLoading || !input.trim()}
            aria-label="Send"
          >
            ➤
          </button>
        </form>
      </div>
    </>
  );
}
