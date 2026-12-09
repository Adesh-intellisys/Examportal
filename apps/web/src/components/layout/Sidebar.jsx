import React from "react";
<<<<<<< Updated upstream
import { useLocation, useNavigate } from "react-router-dom";
import "../../styles/admin-dashboard.css";

const menuItems = [
  { label: "Dashboard", path: "/", icon: "dashboard" },
  { label: "Users", icon: "users" },
  { label: "Exams", icon: "file" },
  { label: "Questions", path: "/admin/questions", icon: "help" },
  { label: "Subscriptions", icon: "card" },
  { label: "Offer", icon: "gift" },
  { label: "Orders & Payments", icon: "wallet" },
  { label: "Coupons", icon: "ticket" },
  { label: "Reports", icon: "chart" },
  { label: "Notifications", path: "/admin/notifications", icon: "bell" },
  { label: "Settings & Support", icon: "settings" },
];

function SidebarIcon({ name, size = 20 }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  const shapes = {
    dashboard: <><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></>,
    help: <><circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.7 1.2c-.9 1.1-2.3 1.3-2.3 3M12 17h.01"/></>,
    card: <><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M7 15h3"/></>,
    gift: <><rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M12 9v12M2 5h20v4H2zM12 5H8.5a2.5 2.5 0 1 1 2.5-2.5V5Zm0 0h3.5A2.5 2.5 0 1 0 13 2.5V5Z"/></>,
    wallet: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M7 5V3h11v2M16 14h2"/></>,
    ticket: <><path d="M3 8a2 2 0 0 0 0 4v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4a2 2 0 0 1 0-4V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"/><path d="m9 14 6-6M9 8h.01M15 14h.01"/></>,
    chart: <><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-5 5"/><path d="M15 9h4v4"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z" transform="translate(-1 -1)"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>,
    cap: <><path d="m2 10 10-5 10 5-10 5-10-5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5M22 10v6"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
  };
  return <svg {...common}>{shapes[name]}</svg>;
}

export default function Sidebar({ activePage, onPageChange }) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPage = activePage || menuItems.find((item) => item.path === location.pathname)?.label;

  const selectPage = (item) => {
    if (onPageChange) onPageChange(item.label);
    else if (item.path) navigate(item.path);
  };

  const handleLogout = () => {
    if (!window.confirm("Are you sure you want to logout?")) return;
    localStorage.removeItem("examportal_admin_logged_in");
    navigate("/", { replace: true });
  };

  return (
    <aside className="admin-sidebar" aria-label="Admin navigation">
      <a className="sidebar-brand" href="/" aria-label="Exam Hub admin home">
        <span className="brand-logo"><SidebarIcon name="cap" size={26}/></span>
        <span className="brand-info">
          <span className="brand-name"><span>Exam</span><span className="brand-purple">Hub</span></span>
          <span className="brand-subtitle">Admin workspace</span>
        </span>
      </a>

      <nav className="sidebar-menu" aria-label="Admin pages">
        {menuItems.map((item) => {
          const active = currentPage === item.label;
          return (
            <button
              key={item.label}
              type="button"
              className={`sidebar-item${active ? " sidebar-item-active" : ""}`}
              aria-current={active ? "page" : undefined}
              aria-disabled={!item.path}
              title={!item.path ? `${item.label} page is not available yet` : item.label}
              onClick={() => selectPage(item)}
            >
              <span className="sidebar-item-icon"><SidebarIcon name={item.icon}/></span>
              <span className="sidebar-item-label">{item.label}</span>
              {!active && <span className="sidebar-chevron"><SidebarIcon name="chevron" size={16}/></span>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-logout">
        <button type="button" className="logout-button" onClick={handleLogout} aria-label="Logout">
          <span className="logout-icon"><SidebarIcon name="logout"/></span>
          <span className="logout-label">Logout</span>
          <span className="logout-chevron"><SidebarIcon name="chevron" size={16}/></span>
        </button>
      </div>
=======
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
>>>>>>> Stashed changes
    </aside>
  );
}
