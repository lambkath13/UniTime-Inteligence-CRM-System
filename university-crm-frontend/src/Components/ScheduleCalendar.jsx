import { useEffect, useState, useMemo } from "react";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale";
import API from "../Api/Api";
import styles from "./ScheduleCalendar.module.css";
import "react-big-calendar/lib/css/react-big-calendar.css";

// Локализация
const locales = { "en-US": enUS };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales,
});

export default function ScheduleCalendar({ user }) {
  const [events, setEvents] = useState([]);

  // === Загрузка данных из API ===
  const loadSchedule = async () => {
    try {
      const res = await API.get("/schedule");
      const formatted = res.data.map((lesson) => ({
        id: lesson.id,
        title: `${lesson.courseName} — ${lesson.roomName}`,
        start: new Date(lesson.startTime),
        end: new Date(lesson.endTime),
        allDay: false,
      }));
      setEvents(formatted);
    } catch (error) {
      console.error("❌ Error loading schedule:", error);
      alert("Failed to load schedule from server.");
    }
  };

  useEffect(() => {
    loadSchedule();
  }, []);

  // === Добавление занятия ===
  const handleSelectSlot = async ({ start, end }) => {
    if (user?.role !== "Admin" && user?.role !== "Instructor") return;

    const courseName = prompt("Enter course name:");
    if (!courseName) return;

    try {
      await API.post("/schedule", {
        courseName,
        roomName: "Room A-101",
        startTime: start,
        endTime: end,
      });
      await loadSchedule();
    } catch (error) {
      console.error("❌ Error adding class:", error);
      alert("Failed to add class.");
    }
  };

  // === Удаление занятия ===
  const handleSelectEvent = async (event) => {
    if (!window.confirm(`Delete class "${event.title}"?`)) return;
    try {
      await API.delete(`/schedule/${event.id}`);
      await loadSchedule();
    } catch (error) {
      console.error("❌ Error deleting class:", error);
      alert("Failed to delete class.");
    }
  };

  const messages = useMemo(
    () => ({
      next: "Next",
      previous: "Back",
      today: "Today",
      month: "Month",
      week: "Week",
      day: "Day",
      agenda: "Agenda",
    }),
    []
  );

  return (
    <div className={styles.calendarContainer}>
      <h2 className={styles.title}>Class Schedule</h2>
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height: "80vh" }}
        selectable={user?.role === "Admin" || user?.role === "Instructor"}
        onSelectSlot={handleSelectSlot}
        onSelectEvent={handleSelectEvent}
        messages={messages}
        popup
        className={styles.calendar}
      />
    </div>
  );
}
