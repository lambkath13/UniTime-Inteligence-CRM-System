import {
  Home,
  Calendar,
  BookOpen,
  Users,
  User,
  Building,
  BarChart2,
  Bell,
  Menu,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import styles from "./Sidebar.module.css";

export default function Sidebar({ role, isOpen, setIsOpen }) {
  const menu = [
    { name: "Dashboard", icon: <Home size={18} />, path: "/" },
    { name: "Schedule", icon: <Calendar size={18} />, path: "/schedule", roles: ["Admin", "Instructor", "Student"] },
    { name: "Courses", icon: <BookOpen size={18} />, path: "/courses", roles: ["Admin", "Instructor", "Student"] },
    { name: "Students", icon: <Users size={18} />, path: "/students", roles: ["Admin", "Instructor"] },
    { name: "Instructors", icon: <User size={18} />, path: "/instructors", roles: ["Admin"] },
    { name: "Rooms", icon: <Building size={18} />, path: "/rooms", roles: ["Admin", "Instructor"] },
    { name: "Gradebook", icon: <BookOpen size={18} />, path: "/gradebook", roles: ["Admin", "Instructor", "Student"] },
    { name: "Analytics", icon: <BarChart2 size={18} />, path: "/analytics", roles: ["Admin", "Instructor"] },
    { name: "Notifications", icon: <Bell size={18} />, path: "/notifications", roles: ["Admin", "Instructor", "Student"] },
  ];

  return (
    <>
      {/* Мобильная кнопка открытия */}
      <button className={styles.toggle} onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Сайдбар */}
      <aside className={`${styles.sidebar} ${isOpen ? styles.open : styles.closed}`}>
        <div className={styles.header}>
          <h1 className={styles.logo}>🎓 UniTime</h1>
        </div>

        <nav className={styles.nav}>
          <ul>
            {menu.map(
              (item, idx) =>
                (!item.roles || item.roles.includes(role)) && (
                  <li key={idx}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `${styles.link} ${isActive ? styles.active : ""}`
                      }
                      onClick={() => window.innerWidth < 1024 && setIsOpen(false)} // закрываем на мобилках
                    >
                      <span className={styles.icon}>{item.icon}</span>
                      <span className={styles.text}>{item.name}</span>
                    </NavLink>
                  </li>
                )
            )}
          </ul>
        </nav>
      </aside>
    </>
  );
}
