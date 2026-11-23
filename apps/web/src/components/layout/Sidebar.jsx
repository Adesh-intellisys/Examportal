import { NavLink } from "react-router-dom";
import { X } from "lucide-react";

const links = [
  { to: "/admin/exams", label: "Exams" },
  { to: "/admin/subscriptions", label: "Subscription" },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <div className={`sidebar-overlay ${open ? "show" : ""}`} onClick={onClose} />
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar__head">
          <span>Menu</span>
          <button onClick={onClose} aria-label="Close menu"><X size={22} /></button>
        </div>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            onClick={onClose}
            className={({ isActive }) => `sidebar__link ${isActive ? "active" : ""}`}
          >
            {l.label}
          </NavLink>
        ))}
      </aside>
    </>
  );
}