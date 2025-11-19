// src/Pages/RoomsPage.jsx
import { useEffect, useState } from "react";
import { Plus, Building2 } from "lucide-react";
import API from "../Api/Api";
import styles from "./RoomPage.module.css";

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formValues, setFormValues] = useState({
    id: null,
    name: "",
    building: "",
    capacity: "",
    type: "",
  });

  const loadRooms = async () => {
    setLoading(true);
    setError("");
    try {
      // проверь на бэке путь, при необходимости поправь
      const { data } = await API.get("/rooms");
      setRooms(data || []);
    } catch (e) {
      console.error(e);
      setError("Failed to load rooms");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const openCreate = () => {
    setFormValues({
      id: null,
      name: "",
      building: "",
      capacity: "",
      type: "",
    });
    setShowForm(true);
  };

  const openEdit = (room) => {
    setFormValues({
      id: room.id,
      name: room.name ?? "",
      building: room.building ?? "",
      capacity: room.capacity ?? "",
      type: room.type ?? "",
    });
    setShowForm(true);
  };

  const onDelete = async (id) => {
    if (!window.confirm("Delete this room?")) return;
    try {
      await API.delete(`/rooms/${id}`);
      await loadRooms();
    } catch (e) {
      console.error(e);
      alert("Failed to delete room");
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: formValues.name,
      building: formValues.building,
      capacity: Number(formValues.capacity) || 0,
      type: formValues.type,
    };

    try {
      if (formValues.id) {
        await API.put(`/rooms/${formValues.id}`, payload);
      } else {
        await API.post("/rooms", payload);
      }
      setShowForm(false);
      await loadRooms();
    } catch (err) {
      console.error(err);
      alert("Failed to save room");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Rooms</h2>
          <p className={styles.subtitle}>
            Manage lecture halls, labs and other rooms.
          </p>
        </div>
        <button className={styles.primaryButton} onClick={openCreate}>
          <Plus size={18} />
          <span>Add room</span>
        </button>
      </header>

      {loading && <div className={styles.info}>Loading rooms…</div>}
      {error && <div className={styles.error}>{error}</div>}

      {!loading && rooms.length === 0 && (
        <div className={styles.info}>No rooms yet. Add the first one.</div>
      )}

      {!loading && rooms.length > 0 && (
        <div className={styles.card}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>Room</th>
                <th>Building</th>
                <th>Capacity</th>
                <th>Type</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((room, idx) => (
                <tr key={room.id}>
                  <td>{idx + 1}</td>
                  <td className={styles.mainCell}>
                    <span className={styles.iconCircle}>
                      <Building2 size={18} />
                    </span>
                    <span>{room.name}</span>
                  </td>
                  <td>{room.building ?? "-"}</td>
                  <td>{room.capacity ?? "-"}</td>
                  <td>{room.type ?? "-"}</td>
                  <td className={styles.actions}>
                    <button
                      className={styles.linkButton}
                      onClick={() => openEdit(room)}
                    >
                      Edit
                    </button>
                    <button
                      className={styles.dangerButton}
                      onClick={() => onDelete(room.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {formValues.id ? "Edit room" : "Add room"}
              </h3>
              <button
                className={styles.closeButton}
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <form className={styles.form} onSubmit={onSubmit}>
              <label className={styles.field}>
                <span>Name</span>
                <input
                  name="name"
                  value={formValues.name}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className={styles.field}>
                <span>Building</span>
                <input
                  name="building"
                  value={formValues.building}
                  onChange={handleChange}
                />
              </label>

              <label className={styles.field}>
                <span>Capacity</span>
                <input
                  type="number"
                  min="0"
                  name="capacity"
                  value={formValues.capacity}
                  onChange={handleChange}
                />
              </label>

              <label className={styles.field}>
                <span>Type</span>
                <input
                  name="type"
                  value={formValues.type}
                  onChange={handleChange}
                  placeholder="Lecture / Lab / Seminar…"
                />
              </label>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.primaryButton}>
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
