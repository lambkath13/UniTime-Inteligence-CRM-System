import { useEffect, useState } from "react";
import { Plus, Building2, Search, Loader2 } from "lucide-react";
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
    capacity: "",
    isAvailable: true,
  });
  const [search, setSearch] = useState("");

  const loadRooms = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await API.get("/rooms");
      setRooms(Array.isArray(data) ? data : []);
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
      capacity: "",
      isAvailable: true,
    });
    setShowForm(true);
  };

  const openEdit = (room) => {
    setFormValues({
      id: room.id,
      name: room.name ?? "",
      capacity: room.capacity ?? "",
      isAvailable: room.isAvailable ?? true,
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
      id: formValues.id ?? 0,
      name: formValues.name.trim(),
      capacity: Number(formValues.capacity) || 0,
      isAvailable: !!formValues.isAvailable,
    };

    try {
      if (formValues.id) {
        await API.put("/rooms", payload);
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
    const { name, value, type, checked } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const filteredRooms = rooms.filter((r) =>
    r.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>Resources · Campus</p>
          <h2 className={styles.title}>Rooms</h2>
          <p className={styles.subtitle}>
            Manage lecture halls, labs and other rooms across the campus.
          </p>
        </div>

        <div className={styles.headerRight}>
          <div className={styles.searchWrapper}>
            <Search size={16} className={styles.searchIcon} />
            <input
              className={styles.searchInput}
              placeholder="Search rooms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button className={styles.primaryButton} onClick={openCreate}>
            <Plus size={18} />
            <span>New room</span>
          </button>
        </div>
      </header>

      {loading && (
        <div className={styles.state}>
          <Loader2 className={styles.spinner} size={18} />
          <span>Loading rooms…</span>
        </div>
      )}

      {error && <div className={styles.error}>{error}</div>}

      {!loading && filteredRooms.length === 0 && (
        <div className={styles.empty}>
          <div>
            <h3 className={styles.emptyTitle}>No rooms yet</h3>
            <p className={styles.emptyText}>
              Start by adding lecture halls, labs or meeting spaces.
            </p>
          </div>
          <button className={styles.emptyButton} onClick={openCreate}>
            <Plus size={16} />
            <span>Add first room</span>
          </button>
        </div>
      ) }

      {!loading && filteredRooms.length > 0 && (
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>All rooms</h3>
            <span className={styles.cardMeta}>
              {filteredRooms.length} total
            </span>
          </div>

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Room</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredRooms.map((room, idx) => (
                  <tr key={room.id}>
                    <td>{idx + 1}</td>
                    <td className={styles.mainCell}>
                      <span className={styles.iconCircle}>
                        <Building2 size={18} />
                      </span>
                      <div className={styles.roomStack}>
                        <span className={styles.roomName}>{room.name}</span>
                        <span className={styles.roomSub}>
                          ID #{room.id}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={styles.capacityChip}>
                        {room.capacity} seats
                      </span>
                    </td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          room.isAvailable
                            ? styles.badgeAvailable
                            : styles.badgeBusy
                        }`}
                      >
                        {room.isAvailable ? "Available" : "Occupied"}
                      </span>
                    </td>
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
        </div>
      )}

      {showForm && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setShowForm(false)}
        >
          <div
            className={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <h3 className={styles.modalTitle}>
                  {formValues.id ? "Edit room" : "Add room"}
                </h3>
                <p className={styles.modalSubtitle}>
                  Define basic properties and status of the room.
                </p>
              </div>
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
                  placeholder="e.g. Physics Hall 101"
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
                  placeholder="Number of seats"
                />
              </label>

              <label className={styles.fieldInline}>
                <span>Status</span>
                <label className={styles.switchLabel}>
                  <input
                    type="checkbox"
                    name="isAvailable"
                    checked={formValues.isAvailable}
                    onChange={handleChange}
                  />
                  <span>Available for scheduling</span>
                </label>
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