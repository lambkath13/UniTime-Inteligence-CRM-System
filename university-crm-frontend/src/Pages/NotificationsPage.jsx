import { useState } from "react";
import { Bell, Plus } from "lucide-react";
import API from "../Api/Api";
import NotificationsList from "../Components/NotificationsList";
import styles from "./NotificationsPage.module.css";

export default function NotificationsPage() {
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");

  const markAllAsRead = async () => {
    try {
      setLoading(true);
      await API.post("/notifications/mark-all-read");
    } catch (e) {
      console.error(e);
      alert("Failed to update notifications");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    try {
      setCreating(true);
      await API.post("/notifications", {
        message,
        userId: null,
      });
      setMessage("");
    } catch (e) {
      console.error(e);
      alert("Failed to create notification");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Notifications</h2>
          <p className={styles.subtitle}>
            System messages, schedule changes and reminders for users.
          </p>
        </div>

        <button
          className={styles.primaryButton}
          onClick={markAllAsRead}
          disabled={loading}
        >
          <Bell size={18} />
          <span>{loading ? "Updating…" : "Mark all as read"}</span>
        </button>
      </header>

      <section className={styles.composeCard}>
        <div className={styles.composeHeader}>
          <div className={styles.composeTitle}>
            <Plus size={16} />
            <span>Create notification</span>
          </div>
          <span className={styles.composeHint}>
            Send important updates to your account.
          </span>
        </div>

        <form className={styles.composeForm} onSubmit={handleCreate}>
          <div className={styles.composeRow}>
            <textarea
              className={styles.textarea}
              rows={2}
              placeholder="Notification message…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button
              type="submit"
              className={styles.createButton}
              disabled={creating || !message.trim()}
            >
              {creating ? "Sending…" : "Send"}
            </button>
          </div>
        </form>
      </section>

      {loading && (
        <div className={styles.info}>Loading notifications…</div>
      )}

      <section className={styles.card}>
        <NotificationsList user={null} />
      </section>
    </div>
  );
}
