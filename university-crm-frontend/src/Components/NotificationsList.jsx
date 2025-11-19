import { useEffect, useState } from "react";
import API from "../Api/Api";
import styles from "./NotificationsList.module.css";
import { Bell, CheckCircle, Trash2 } from "lucide-react";

export default function NotificationsList({ user }) {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await API.get("/notifications");
      setNotifications(res.data);
    } catch (error) {
      console.error("Error loading notifications:", error);
      alert("Failed to load notifications.");
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this notification?")) return;
    try {
      await API.delete(`/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>
        <Bell className={styles.icon} /> Notifications
      </h2>

      {notifications.length === 0 ? (
        <p className={styles.empty}>No notifications yet 🎉</p>
      ) : (
        <ul className={styles.list}>
          {notifications.map((note) => (
            <li
              key={note.id}
              className={`${styles.item} ${
                note.isRead ? styles.read : styles.unread
              }`}
            >
              <div className={styles.content}>
                <h4 className={styles.noteTitle}>{note.title}</h4>
                <p className={styles.message}>{note.message}</p>
                <p className={styles.date}>
                  {new Date(note.date).toLocaleString()}
                </p>
              </div>

              <div className={styles.actions}>
                {!note.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(note.id)}
                    className={styles.readBtn}
                  >
                    <CheckCircle size={18} />
                    Mark as Read
                  </button>
                )}
                {user?.role === "Admin" && (
                  <button
                    onClick={() => handleDelete(note.id)}
                    className={styles.deleteBtn}
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
