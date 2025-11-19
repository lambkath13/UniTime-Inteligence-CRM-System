import { useState, useEffect } from "react";
import API from "../Api/Api";
import styles from "./RoomForm.module.css";

export default function RoomForm({ room, onSaved }) {
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [type, setType] = useState("Lecture Hall");

  useEffect(() => {
    if (room) {
      setName(room.name);
      setCapacity(room.capacity || "");
      setType(room.type || "Lecture Hall");
    } else {
      setName("");
      setCapacity("");
      setType("Lecture Hall");
    }
  }, [room]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (room) {
        await API.put(`/rooms/${room.id}`, { name, capacity, type });
        alert("Room updated!");
      } else {
        await API.post("/rooms", { name, capacity, type });
        alert("Room added!");
      }
      onSaved();
    } catch (err) {
      console.error("Error saving room:", err);
      alert("Could not save room");
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h3 className={styles.title}>
        {room ? "Edit Room" : "Add Room"}
      </h3>
      <input
        type="text"
        placeholder="Room name (e.g. A-101)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        className={styles.input}
      />
      <input
        type="number"
        placeholder="Capacity"
        value={capacity}
        onChange={(e) => setCapacity(e.target.value)}
        required
        className={styles.input}
      />
      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
        className={styles.input}
      >
        <option value="Lecture Hall">Lecture Hall</option>
        <option value="Lab">Lab</option>
        <option value="Seminar Room">Seminar Room</option>
        <option value="Gym">Gym</option>
      </select>
      <button type="submit" className={styles.button}>
        {room ? "Save" : "Add"}
      </button>
    </form>
  );
}
