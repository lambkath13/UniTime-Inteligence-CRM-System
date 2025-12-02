import { useEffect, useState, useCallback } from "react";
import API from "../Api/Api";
import styles from "./GroupSchedulePage.module.css";

export default function GroupSchedulePage({ user }) {
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formValues, setFormValues] = useState({
    courseId: "",
    roomId: "",
    startTime: "",
    endTime: "",
    type: "Lecture",
  });

  const isAdmin = user?.role === "Admin";

  // загрузка групп (one schedule per group)
  const loadGroups = useCallback(async () => {
    try {
      const res = await API.get("/groups");
      setGroups(res.data || []);
      if (!selectedGroupId && res.data?.length) {
        setSelectedGroupId(res.data[0].id);
      }
    } catch (e) {
      console.error("Error loading groups:", e);
    }
  }, [selectedGroupId]);

  const loadSchedules = async (groupId) => {
    if (!groupId) return;
    setLoading(true);
    try {
      const res = await API.get(`/schedule/group/${groupId}`);
      setSchedules(res.data || []);
    } catch (e) {
      console.error("Error loading group schedules:", e);
      setSchedules([]);
    } finally {
      setLoading(false);
    }
  };


const loadCoursesAndRooms = useCallback(async () => {
  try {
    const [coursesRes, roomsRes] = await Promise.all([
      API.get("/courses"),
      API.get("/rooms"),
    ]);
    setCourses(coursesRes.data || []);
    setRooms(roomsRes.data || []);
  } catch (e) {
    console.error("Error loading courses/rooms:", e);
  }
}, []);

useEffect(() => {
  loadGroups();
  loadCoursesAndRooms();
}, [loadGroups, loadCoursesAndRooms]);


  useEffect(() => {
    if (selectedGroupId) loadSchedules(selectedGroupId);
  }, [selectedGroupId]);

  const openCreateForm = () => {
    setEditingId(null);
    setFormValues({
      courseId: "",
      roomId: "",
      startTime: "",
      endTime: "",
      type: "Lecture",
    });
    setIsFormOpen(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    setFormValues({
      courseId: item.courseId ?? "",
      roomId: item.roomId ?? "",
      startTime: item.startTime?.slice(0, 16) ?? "",
      endTime: item.endTime?.slice(0, 16) ?? "",
      type: item.type ?? "Lecture",
    });
    setIsFormOpen(true);
  };

  const handleFormChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedGroupId) {
      alert("Select group first");
      return;
    }

const instructorId = user?.instructorId ?? 1;

const payload = {
  groupId: selectedGroupId,
  courseId: Number(formValues.courseId),
  roomId: Number(formValues.roomId),
  startTime: formValues.startTime,
  endTime: formValues.endTime,
  type: formValues.type,
  instructorId: instructorId,
};

    try {
      if (editingId) {
        await API.put(`/schedule/${editingId}`, payload);
      } else {
        await API.post("/schedule", payload);
      }
      await loadSchedules(selectedGroupId);
      setIsFormOpen(false);
    } catch (e) {
      console.error("Error saving schedule:", e);
      alert("Failed to save schedule");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this lesson?")) return;
    try {
      await API.delete(`/schedule/${id}`);
      await loadSchedules(selectedGroupId);
    } catch (e) {
      console.error("Error deleting schedule:", e);
      alert("Failed to delete schedule");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.title}>📘 Group timetables</h2>
          <p className={styles.subtitle}>
            Manage weekly lessons for each student group.
          </p>
        </div>

        <div className={styles.controls}>
          <select
            className={styles.groupSelect}
            value={selectedGroupId || ""}
            onChange={(e) => setSelectedGroupId(Number(e.target.value))}
          >
            {groups.length === 0 && <option>No groups</option>}
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>

          {isAdmin && (
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={openCreateForm}
            >
              + Add lesson
            </button>
          )}
        </div>
      </div>

      <div className={styles.card}>
        {loading ? (
          <div className={styles.info}>Loading timetable…</div>
        ) : schedules.length === 0 ? (
          <div className={styles.info}>
            No lessons for this group yet. Add the first one.
          </div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Course</th>
                <th>Room</th>
                <th>Start</th>
                <th>End</th>
                <th>Type</th>
                {isAdmin && <th></th>}
              </tr>
            </thead>
            <tbody>
              {schedules.map((s) => (
                <tr key={s.id}>
                  <td>{s.course?.name || s.courseName || "—"}</td>
                  <td>{s.room?.name || s.roomName || "—"}</td>
                  <td>
                    {s.startTime
                      ? new Date(s.startTime).toLocaleString()
                      : "—"}
                  </td>
                  <td>
                    {s.endTime ? new Date(s.endTime).toLocaleString() : "—"}
                  </td>
                  <td>{s.type || "—"}</td>
                  {isAdmin && (
                    <td className={styles.actionsCell}>
                      <button
                        type="button"
                        className={styles.ghostBtn}
                        onClick={() => openEditForm(s)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className={styles.deleteBtn}
                        onClick={() => handleDelete(s.id)}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isFormOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsFormOpen(false)}>
          <div
            className={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {editingId ? "Update lesson" : "Add lesson"}
              </h3>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setIsFormOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className={styles.modalBody}>
<label className={styles.field}>
  <span>Course</span>
  <select
    value={formValues.courseId}
    onChange={(e) => handleFormChange("courseId", e.target.value)}
    required
  >
    <option value="">Select course</option>
    {courses.map(c => (
      <option key={c.id} value={c.id}>
        {c.name}
      </option>
    ))}
  </select>
</label>

<label className={styles.field}>
  <span>Room</span>
  <select
    value={formValues.roomId}
    onChange={(e) => handleFormChange("roomId", e.target.value)}
    required
  >
    <option value="">Select room</option>
    {rooms.map(r => (
      <option key={r.id} value={r.id}>
        {r.name}
      </option>
    ))}
  </select>
</label>

              <label className={styles.field}>
                <span>Start time</span>
                <input
                  type="datetime-local"
                  value={formValues.startTime}
                  onChange={(e) =>
                    handleFormChange("startTime", e.target.value)
                  }
                  required
                />
              </label>

              <label className={styles.field}>
                <span>End time</span>
                <input
                  type="datetime-local"
                  value={formValues.endTime}
                  onChange={(e) =>
                    handleFormChange("endTime", e.target.value)
                  }
                  required
                />
              </label>

              <label className={styles.field}>
                <span>Type</span>
                <select
                  value={formValues.type}
                  onChange={(e) =>
                    handleFormChange("type", e.target.value)
                  }
                >
                  <option value="Lecture">Lecture</option>
                  <option value="Lab">Lab</option>
                  <option value="Seminar">Seminar</option>
                </select>
              </label>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.modalSecondary}
                  onClick={() => setIsFormOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.modalPrimary}>
                  {editingId ? "Save changes" : "Create lesson"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
