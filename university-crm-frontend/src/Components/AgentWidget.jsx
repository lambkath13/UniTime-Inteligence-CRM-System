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

  const toggleOpen = () => {
    setIsOpen((prev) => !prev);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    setMessages((prev) => [...prev, { from: "user", text: trimmed }]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await API.post("/agent/ask", { question: trimmed });
      const answer = res.data?.answer || "Unable to receive response. 😔";

      setMessages((prev) => [
        ...prev,
        { from: "bot", text: answer },
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          from: "bot",
          text: "There was an error accessing the bot. Please try again later.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Кнопка запуска бота */}
      <button
        type="button"
        className={styles.launcher}
        onClick={toggleOpen}
      >
        {isOpen ? "×" : "ChatBot"}
      </button>

      {/* Окно чата */}
      {isOpen && (
        <div className={styles.chatWindow}>
          <div className={styles.header}>
            <span>UniTime ChatBot</span>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={toggleOpen}
            >
              ×
            </button>
          </div>

          <div className={styles.chatBody}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`${styles.message} ${
                  m.from === "user" ? styles.user : styles.bot
                }`}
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
            />
            <button
              type="submit"
              className={styles.sendBtn}
              disabled={isLoading || !input.trim()}
            >
              ➤
            </button>
          </form>
        </div>
      )}
    </>
  );
}
