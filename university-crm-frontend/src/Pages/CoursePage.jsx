// src/Pages/CoursePage.jsx
import { useEffect, useState } from "react";
import API from "../Api/Api";
import styles from "./CoursePage.module.css";

export default function CoursesPage({ user }) {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [disciplines, setDisciplines] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  // --- модалка создания/редактирования ---
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState("create"); // "create" | "edit"
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [formValues, setFormValues] = useState({
    name: "",
    description: "",
    departmentId: "",
    disciplineId: "",
    instructorId: "",
    roomId: "",
  });
  const [saving, setSaving] = useState(false);

  // === Загрузка курсов + справочников ===
  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [coursesRes, depRes, discRes, instrRes, roomRes] =
        await Promise.all([
          API.get("/courses"),
          API.get("/department"),
          API.get("/disciplines"),
          API.get("/instructors"),
          API.get("/rooms"),
        ]);

      setCourses(coursesRes.data || []);
      setDepartments(depRes.data || []);
      setDisciplines(discRes.data || []);

      // инструктор может приходить разными формами, приведём к одному виду
      const instrData = (instrRes.data || []).map((i) => ({
        id: i.id ?? i.Id,
        fullName:
          i.fullName ??
          i.FullName ??
          i.user?.fullName ??
          i.User?.fullName ??
          "Instructor",
        email: i.email ?? i.Email ?? i.user?.email ?? i.User?.email ?? "",
      }));
      setInstructors(instrData);

      const roomData = (roomRes.data || []).map((r) => ({
        id: r.id ?? r.Id,
        name: r.name ?? r.Name ?? "Room",
        capacity: r.capacity ?? r.Capacity ?? null,
      }));
      setRooms(roomData);
    } catch (err) {
      console.error("Error loading courses:", err);
      alert("Error loading courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    try {
      await API.delete(`/courses/${id}`);
      setCourses((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error("Error deleting course:", err);
      alert("Error deleting course");
    }
  };

  const filtered = courses.filter((c) => {
    const q = search.toLowerCase();
    if (!q) return true;
    return (
      c.name?.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q)
    );
  });

  // Преподаватели из UserCourses
  const getInstructorsFromCourse = (course) => {
    if (!course) return [];
    const userCourses = course.userCourses || course.UserCourses || [];
    return userCourses
      .filter(
        (uc) =>
          (uc.roleInCourse || uc.RoleInCourse || "").toLowerCase() ===
          "instructor"
      )
      .map((uc) => uc.user || uc.User)
      .filter(Boolean);
  };

  // Комнаты из расписаний
  const getRoomsFromCourse = (course) => {
    if (!course) return [];
    const schedules = course.schedules || course.Schedules || [];
    const roomsRaw = schedules
      .map((s) => s.room || s.Room)
      .filter(Boolean);

    const seen = new Set();
    const uniqueRooms = [];
    for (const r of roomsRaw) {
      const key = r.id || r.Id || r.name || r.Name;
      if (!key || seen.has(key)) continue;
      seen.add(key);
      uniqueRooms.push(r);
    }
    return uniqueRooms;
  };

  // ---------- модалка: открыть создание ----------
  const openCreateForm = () => {
    setFormMode("create");
    setEditingCourseId(null);
    setFormValues({
      name: "",
      description: "",
      departmentId: departments[0]?.id?.toString() ?? "",
      disciplineId: disciplines[0]?.id?.toString() ?? "",
      instructorId: instructors[0]?.id?.toString() ?? "",
      roomId: rooms[0]?.id?.toString() ?? "",
    });
    setIsFormOpen(true);
  };

  // ---------- модалка: открыть редактирование ----------
  const openEditForm = (course) => {
    setFormMode("edit");
    setEditingCourseId(course.id);

    const deptId =
      course.departmentId ?? course.DepartmentId ?? departments[0]?.id ?? "";
    const discId =
      course.disciplineId ?? course.DisciplineId ?? disciplines[0]?.id ?? "";

    // достаём первого инструктора из UserCourses
    const userCourses = course.userCourses || course.UserCourses || [];
    const instructorUC = userCourses.find(
      (uc) =>
        (uc.roleInCourse || uc.RoleInCourse || "").toLowerCase() ===
        "instructor"
    );
    const instrId =
      instructorUC?.userId ??
      instructorUC?.UserId ??
      instructors[0]?.id ??
      "";

    const roomsFromCourse = getRoomsFromCourse(course);
    const room = roomsFromCourse[0];
    const roomId =
      room?.id ?? room?.Id ?? rooms[0]?.id ?? "";

    setFormValues({
      name: course.name || "",
      description: course.description || "",
      departmentId: deptId.toString(),
      disciplineId: discId.toString(),
      instructorId: instrId ? instrId.toString() : "",
      roomId: roomId ? roomId.toString() : "",
    });
    setIsFormOpen(true);
  };

  const handleFormChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formValues.name.trim()) {
      alert("Course name is required");
      return;
    }
    if (!formValues.departmentId || !formValues.disciplineId) {
      alert("Please select department and discipline");
      return;
    }
    if (!formValues.instructorId) {
      alert("Please select instructor");
      return;
    }
    if (!formValues.roomId) {
      alert("Please select room");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: formValues.name.trim(),
        description: formValues.description.trim(),
        departmentId: Number(formValues.departmentId),
        disciplineId: Number(formValues.disciplineId),
        instructorId: Number(formValues.instructorId),
        roomId: Number(formValues.roomId),
      };

      if (formMode === "create") {
        await API.post("/courses", payload);
      } else if (formMode === "edit" && editingCourseId != null) {
        await API.put(`/courses/${editingCourseId}`, {
          id: editingCourseId,
          ...payload,
        });
      }

      // после create/update перезагружаем курсы с навигациями
      await loadInitialData();

      setIsFormOpen(false);
    } catch (err) {
      console.error("Error saving course:", err);
      alert("Failed to save course");
    } finally {
      setSaving(false);
    }
  };

  const closeForm = () => {
    if (saving) return;
    setIsFormOpen(false);
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Courses</h2>
          <p className={styles.subtitle}>
            Browse all courses with instructors and rooms at a glance.
          </p>
        </div>

        <div className={styles.headerRight}>
          <input
            type="text"
            placeholder="Search by course name or description…"
            className={styles.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {user?.role === "Admin" && (
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={openCreateForm}
            >
              + New course
            </button>
          )}
        </div>
      </header>

      {loading && <div className={styles.info}>Loading courses…</div>}

      {!loading && filtered.length === 0 && (
        <div className={styles.info}>No courses found.</div>
      )}

      <div className={styles.grid}>
        {filtered.map((course, index) => {
          const instructorsFromCourse = getInstructorsFromCourse(course);
          const roomsFromCourse = getRoomsFromCourse(course);

          return (
            <article
              key={course.id}
              className={styles.card}
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <div className={styles.cardInner}>
                <div className={styles.cardBadgeRow}>
                  <span className={styles.badge}>
                    {course.discipline?.name ||
                      course.department?.name ||
                      "General course"}
                  </span>

                  {user?.role === "Admin" && (
                    <div className={styles.cardActions}>
                      <button
                        type="button"
                        className={styles.ghostBtn}
                        onClick={() => openEditForm(course)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className={styles.deleteBtn}
                        onClick={() => handleDelete(course.id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                <h3 className={styles.cardTitle}>{course.name}</h3>

                <p className={styles.cardDescription}>
                  {course.description || "No description provided."}
                </p>

                <div className={styles.metaRow}>
                  <div className={styles.metaBlock}>
                    <h4 className={styles.metaTitle}>Department</h4>
                    <p className={styles.metaText}>
                      {course.department?.name ||
                        departments.find(
                          (d) =>
                            d.id ===
                            (course.departmentId ?? course.DepartmentId)
                        )?.name ||
                        "—"}
                    </p>
                  </div>

                  <div className={styles.metaBlock}>
                    <h4 className={styles.metaTitle}>Discipline</h4>
                    <p className={styles.metaText}>
                      {course.discipline?.name ||
                        disciplines.find(
                          (d) =>
                            d.id ===
                            (course.disciplineId ?? course.DisciplineId)
                        )?.name ||
                        "—"}
                    </p>
                  </div>
                </div>

                <div className={styles.section}>
                  <h4 className={styles.sectionTitle}>Instructors</h4>
                  {instructorsFromCourse.length === 0 ? (
                    <p className={styles.sectionText}>
                      No instructors assigned yet.
                    </p>
                  ) : (
                    <ul className={styles.chipList}>
                      {instructorsFromCourse.map((inst) => (
                        <li key={inst.id} className={styles.chip}>
                          <span className={styles.chipName}>
                            {inst.fullName}
                          </span>
                          {inst.email && (
                            <span className={styles.chipSecondary}>
                              {inst.email}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className={styles.section}>
                  <h4 className={styles.sectionTitle}>Rooms</h4>
                  {roomsFromCourse.length === 0 ? (
                    <p className={styles.sectionText}>
                      No rooms scheduled for this course yet.
                    </p>
                  ) : (
                    <ul className={styles.roomList}>
                      {roomsFromCourse.map((room) => (
                        <li
                          key={room.id || room.Id}
                          className={styles.roomItem}
                        >
                          <span className={styles.roomName}>
                            {room.name || room.Name}
                          </span>
                          {room.capacity && (
                            <span className={styles.roomCapacity}>
                              {room.capacity} seats
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Модалка создания/редактирования курса */}
      {isFormOpen && (
        <div className={styles.modalOverlay} onClick={closeForm}>
          <div
            className={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {formMode === "create" ? "Create course" : "Update course"}
              </h3>
              <button
                type="button"
                className={styles.modalClose}
                onClick={closeForm}
                disabled={saving}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className={styles.modalBody}>
              <label className={styles.modalField}>
                <span>Course name</span>
                <input
                  type="text"
                  value={formValues.name}
                  onChange={(e) =>
                    handleFormChange("name", e.target.value)
                  }
                  placeholder="Enter course name"
                  required
                />
              </label>

              <label className={styles.modalField}>
                <span>Description</span>
                <textarea
                  rows={3}
                  value={formValues.description}
                  onChange={(e) =>
                    handleFormChange("description", e.target.value)
                  }
                  placeholder="Short description for this course"
                />
              </label>

              <label className={styles.modalField}>
                <span>Department</span>
                <select
                  value={formValues.departmentId}
                  onChange={(e) =>
                    handleFormChange("departmentId", e.target.value)
                  }
                  required
                >
                  {departments.length === 0 && (
                    <option value="">No departments</option>
                  )}
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.modalField}>
                <span>Discipline</span>
                <select
                  value={formValues.disciplineId}
                  onChange={(e) =>
                    handleFormChange("disciplineId", e.target.value)
                  }
                  required
                >
                  {disciplines.length === 0 && (
                    <option value="">No disciplines</option>
                  )}
                  {disciplines.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.modalField}>
                <span>Instructor</span>
                <select
                  value={formValues.instructorId}
                  onChange={(e) =>
                    handleFormChange("instructorId", e.target.value)
                  }
                  required
                >
                  <option value="">Select instructor</option>
                  {instructors.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.fullName}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.modalField}>
                <span>Room</span>
                <select
                  value={formValues.roomId}
                  onChange={(e) =>
                    handleFormChange("roomId", e.target.value)
                  }
                  required
                >
                  <option value="">Select room</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}{" "}
                      {r.capacity ? `(${r.capacity} seats)` : ""}
                    </option>
                  ))}
                </select>
              </label>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.modalSecondary}
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.modalPrimary}
                  disabled={saving}
                >
                  {saving
                    ? "Saving…"
                    : formMode === "create"
                    ? "Create"
                    : "Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
