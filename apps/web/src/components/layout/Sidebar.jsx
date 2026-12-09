import { NavLink } from "react-router-dom";
import { navigationItems } from "../../utils/studentNavigation";
import "../../styles/sidebar.css";

export default function Sidebar({ open, onClose, onLogout }) {
  return (
    <aside className={`student-sidebar${open ? " open" : ""}`}>
      <div className="student-brand">
        <img
          className="student-brand-logo"
          src={`${import.meta.env.BASE_URL}exam-hub-logo.png`}
          alt="Exam Hub"
        />

        <button
          type="button"
          className="student-drawer-close"
          onClick={onClose}
          aria-label="Close menu"
        >
          ✕
        </button>
      </div>

      <nav className="student-navigation" aria-label="Student menu">
        {navigationItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.path}
            end={item.path === "/student/dashboard"}
            className={({ isActive }) => `student-nav-link${isActive ? " active" : ""}`}
          >
            <span className="student-nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}

        <button type="button" className="student-logout-button" onClick={onLogout}>
          <span className="student-nav-icon" aria-hidden="true">⇥</span>
          <span>Logout</span>
        </button>
      </nav>
      <div className="student-sidebar-promo">
        <span aria-hidden="true">♛</span>
        <strong>Dream Big...<br />Achieve Bigger!</strong>
        <a href="/student/subscriptions">Upgrade Plan →</a>
      </div>
    </aside>
  );
}
