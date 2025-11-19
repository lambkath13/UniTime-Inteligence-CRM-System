// src/Components/CourseFilters.jsx
import { useEffect, useState } from "react";
import { Funnel, Search } from "lucide-react";
import API from "../Api/Api";
import styles from "./CourseFilters.module.css";

export default function CourseFilters({ onChange }) {
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [groups, setGroups] = useState([]);
  const [disciplines, setDisciplines] = useState([]);
  const [years, setYears] = useState([]);

  const [filters, setFilters] = useState({
    facultyId: "",
    departmentId: "",
    year: "",
    groupId: "",
    disciplineId: "",
    search: "",
  });

  // Загружаем справочники
  useEffect(() => {
    const load = async () => {
      try {
        const [facRes, grpRes, discRes] = await Promise.all([
          API.get("/faculty"),
          API.get("/groups"),
          API.get("/discipline"),
        ]);

        setFaculties(facRes.data || []);
        setGroups(grpRes.data || []);
        setDisciplines(discRes.data || []);

        // Формируем список лет на основе групп
        const uniqueYears = Array.from(
          new Set((grpRes.data || []).map((g) => g.year))
        )
          .filter((y) => y != null)
          .sort((a, b) => a - b);
        setYears(uniqueYears);
      } catch (e) {
        console.error("Error loading filter data:", e);
      }
    };

    load();
  }, []);

  // Загрузка департаментов при выборе факультета
  useEffect(() => {
    const loadDepartments = async () => {
      if (!filters.facultyId) {
        setDepartments([]);
        return;
      }
      try {
        const { data } = await API.get(
          `/department/faculty/${filters.facultyId}`
        );
        setDepartments(data || []);
      } catch (e) {
        console.error("Error loading departments:", e);
      }
    };

    loadDepartments();
  }, [filters.facultyId]);

  // Проброс изменений наверх
  useEffect(() => {
    if (onChange) {
      onChange(filters);
    }
  }, [filters, onChange]);

  const handleChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
      // если меняем faculty — сбрасываем department
      ...(field === "facultyId" ? { departmentId: "" } : {}),
    }));
  };

  const handleReset = () => {
    const reset = {
      facultyId: "",
      departmentId: "",
      year: "",
      groupId: "",
      disciplineId: "",
      search: "",
    };
    setFilters(reset);
    if (onChange) onChange(reset);
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Funnel size={18} />
          <span>Filter courses</span>
        </div>
        <button type="button" className={styles.resetBtn} onClick={handleReset}>
          Reset
        </button>
      </div>

      <div className={styles.row}>
        {/* Faculty */}
        <div className={styles.field}>
          <label>Faculty</label>
          <select
            value={filters.facultyId}
            onChange={(e) => handleChange("facultyId", e.target.value)}
          >
            <option value="">All</option>
            {faculties.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name || f.title || `Faculty #${f.id}`}
              </option>
            ))}
          </select>
        </div>

        {/* Department */}
        <div className={styles.field}>
          <label>Department</label>
          <select
            value={filters.departmentId}
            onChange={(e) => handleChange("departmentId", e.target.value)}
            disabled={!filters.facultyId || departments.length === 0}
          >
            <option value="">All</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name || d.title || `Department #${d.id}`}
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
          >
            <option value="">All</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name || `Group #${g.id}`}
              </option>
            ))}
          </select>
        </div>

        {/* Discipline */}
        <div className={styles.field}>
          <label>Discipline</label>
          <select
            value={filters.disciplineId}
            onChange={(e) => handleChange("disciplineId", e.target.value)}
          >
            <option value="">All</option>
            {disciplines.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name || d.title || `Discipline #${d.id}`}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
