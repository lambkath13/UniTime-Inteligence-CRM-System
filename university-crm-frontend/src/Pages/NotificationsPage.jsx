import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import API from "../Api/Api";
import NotificationsList from "../Components/NotificationsList";
import styles from "./NotificationsPage.module.css";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const { data } = await API.get("/notifications");
      setNotifications(data || []);
    } catch (e) {
      console.error(e);
      alert("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // useEffect теперь ДЕЙСТВИТЕЛЬНО используется
    loadNotifications();
  }, []);

  const markAllAsRead = async () => {
    try {
      setLoading(true);
      await API.post("/notifications/mark-all-read");
      await loadNotifications(); // перезагружаем список после обновления
    } catch (e) {
      console.error(e);
      alert("Failed to update notifications");
    } finally {
      setLoading(false);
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

      {loading && (
        <div className={styles.info}>Loading notifications…</div>
      )}

      <div className={styles.card}>
        <NotificationsList items={notifications} />
      </div>
    </div>
  );
}
