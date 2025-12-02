import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../Api/Api";
import styles from "./SchedulePage.module.css";
import ScheduleCalendar from "../Components/ScheduleCalendar";

export default function SchedulePage({ user }) {
  const [schedule, setSchedule] = useState([]);
  const googleAccessToken = window.localStorage.getItem("google_access_token");
  const navigate = useNavigate();

  const loadSchedule = async () => {
    try {
      const res = await API.get("/schedule");
      setSchedule(res.data);
    } catch (err) {
      console.error("Error loading schedule:", err);
      alert("Error loading schedule");
    }
  };

  useEffect(() => {
    loadSchedule();
  }, []);

  const handleSyncAllToGoogle = async () => {
    if (!googleAccessToken) {
      alert("Google account is not connected.");
      return;
    }
    try {
      await Promise.all(
        schedule.map((s) =>
          API.post("/schedule/sync-google", {
            scheduleId: s.id,
            accessToken: googleAccessToken,
          })
        )
      );
      alert("Schedule synced with Google Calendar.");
    } catch (e) {
      console.error(e);
      alert("Failed to sync with Google Calendar.");
    }
  };

  const handleImportFromGoogle = async () => {
    if (!googleAccessToken) {
      alert("Google account is not connected.");
      return;
    }
    const start = new Date();
    const end = new Date();
    end.setMonth(end.getMonth() + 1);

    try {
      await API.post("/schedule/import-google", {
        accessToken: googleAccessToken,
        start,
        end,
      });
      await loadSchedule();
      alert("Imported events from Google Calendar.");
    } catch (e) {
      console.error(e);
      alert("Failed to import from Google Calendar.");
    }
  };

  const goToGroupSchedule = () => {
    navigate("/group-schedule");
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>📅 Schedule</h2>
          <p className={styles.subtitle}>
            Google Calendar for events and smart timetable for student groups.
          </p>
        </div>

        <div className={styles.actionsRow}>
          {(user?.role === "Admin" || user?.role === "Instructor") && (
            <>
              <button
                className={styles.secondaryBtn}
                onClick={handleSyncAllToGoogle}
              >
                Sync with Google
              </button>
              <button
                className={styles.secondaryBtn}
                onClick={handleImportFromGoogle}
              >
                Import from Google
              </button>
              {/* 🔹 новая кнопка для перехода к расписаниям групп */}
              <button
                className={styles.primaryBtn}
                onClick={goToGroupSchedule}
              >
                Open group timetables
              </button>
            </>
          )}
        </div>
      </div>

      <ScheduleCalendar user={user} />
    </div>
  );
}
