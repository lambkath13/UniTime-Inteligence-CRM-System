// src/Components/CourseFilters.jsx
import { useEffect, useState } from "react";
import { Funnel } from "lucide-react";
import API from "../Api/Api";
import styles from "./CourseFilters.module.css";

export default function CourseFilters({ onChange }) {
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [groups, setGroups] = useState([]);
  const [years, setYears] = useState([]);

  const [filters, setFilters] = useState({
    facultyId: "",
    departmentId: "",
    year: "",
    groupId: "",
  });

  // ---------- загрузка справочников ----------
  useEffect(() => {
    const load = async () => {
      try {
        const [facRes, depRes, grpRes] = await Promise.all([
          API.get("/faculty"),
          API.get("/department"),
          API.get("/groups"),
        ]);

        const fac = facRes.data || [];
        const deps = depRes.data || [];
        const grps = grpRes.data || [];

        setFaculties(fac);
        setDepartments(deps);
        setGroups(grps);

        // годы обучения из групп
        const uniqueYears = Array.from(
          new Set(grps.map((g) => g.year).filter((y) => y != null))
        ).sort((a, b) => a - b);

        setYears(uniqueYears);
      } catch (e) {
        console.error("Error loading filter data:", e);
      }
    };

    load();
  }, []);

  // ---------- изменение одного поля фильтра ----------
  const handleChange = (field, value) => {
    setFilters((prev) => {
      const next = { ...prev, [field]: value };

      if (field === "departmentId") {
        const dep = departments.find((d) => String(d.id) === String(value));
        if (dep && dep.facultyId != null) {
          next.facultyId = String(dep.facultyId);
        } else {
          next.facultyId = "";
        }
        next.year = "";
        next.groupId = "";
      }

      if (field === "facultyId") {
        next.year = "";
        next.groupId = "";
      }

      if (field === "year") {
        next.groupId = "";
      }

      return next;
    });
  };

  // ---------- пробрасываем наверх ----------
  useEffect(() => {
    if (onChange) onChange(filters);
  }, [filters, onChange]);

  const handleReset = () => {
    const reset = {
      facultyId: "",
      departmentId: "",
      year: "",
      groupId: "",
    };
    setFilters(reset);
    if (onChange) onChange(reset);
  };

  // ---------- зависимые списки ----------
  let visibleFaculties = faculties;
  if (filters.departmentId) {
    const dep = departments.find(
      (d) => String(d.id) === String(filters.departmentId)
    );
    if (dep && dep.facultyId != null) {
      visibleFaculties = faculties.filter(
        (f) => String(f.id) === String(dep.facultyId)
      );
    } else {
      visibleFaculties = [];
    }
  }

  const visibleGroups = filters.year
    ? groups.filter((g) => String(g.year) === String(filters.year))
    : [];

  const facultySelected = !!filters.facultyId;
  const yearSelected = !!filters.year;

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Funnel size={18} />
          <span>Filter students</span>
        </div>
        <button type="button" className={styles.resetBtn} onClick={handleReset}>
          Reset
        </button>
      </div>

      <div className={styles.row}>
        {/* Department */}
        <div className={styles.field}>
          <label>Department</label>
          <select
            value={filters.departmentId}
            onChange={(e) => handleChange("departmentId", e.target.value)}
          >
            <option value="">All</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name || d.title || `Department #${d.id}`}
              </option>
            ))}
          </select>
        </div>

        {/* Faculty */}
        <div className={styles.field}>
          <label>Faculty</label>
          <select
            value={filters.facultyId}
            onChange={(e) => handleChange("facultyId", e.target.value)}
            disabled={!filters.departmentId || visibleFaculties.length === 0}
          >
            <option value="">All</option>
            {visibleFaculties.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name || f.title || `Faculty #${f.id}`}
              </option>
            ))}
          </select>
        </div>

        {/* Year */}
        <div className={styles.field}>
          <label>Year</label>
          <select
            value={filters.year}
            onChange={(e) => handleChange("year", e.target.value)}
            disabled={!facultySelected || years.length === 0}
          >
            <option value="">All</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        {/* Group */}
        <div className={styles.field}>
          <label>Group</label>
          <select
            value={filters.groupId}
            onChange={(e) => handleChange("groupId", e.target.value)}
            disabled={!yearSelected || visibleGroups.length === 0}
          >
            <option value="">All</option>
            {visibleGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name || `Group #${g.id}`}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
