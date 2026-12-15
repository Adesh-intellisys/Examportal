import React, { useContext, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "../../styles/StudentLayout.css";

/* Sidebar menu. Change the paths if your routes are different. */
export const MENU = [
  { label: "Dashboard", path: "/student/dashboard", icon: "⌂" },
  { label: "Profile", path: "/student/profile", icon: "♙" },
  { label: "Notifications", path: "/student/notifications", icon: "♧" },
  { label: "Schedule Exam", path: "/student/schedule-exam", icon: "▦" },
  { label: "My Schedule", path: "/student/my-schedule", icon: "▣" },
  { label: "Exams", path: "/student/exams", icon: "▣" },
  { label: "Mock Test", path: "/student/mock-tests", icon: "▤" },
  { label: "Results", path: "/student/results", icon: "▥" },
  { label: "Bookmarks", path: "/student/bookmarks", icon: "◆" },
  { label: "Settings", path: "/student/settings", icon: "⚙" },
];

const BOTTOM = [
  { label: "Home", path: "/student/dashboard", icon: "⌂" },
  { label: "Exams", path: "/student/exams", icon: "🎓" },
  { label: "Schedule", path: "/student/my-schedule", icon: "🗓️" },
  { label: "Results", path: "/student/results", icon: "📊" },
];

const NOTES = [
  { id: 1, icon: "📝", title: "Mock test reminder", text: "NEET Mock Test starts tomorrow 9:00 AM", time: "2h ago" },
  { id: 2, icon: "🏆", title: "Result published", text: "Your JEE practice result is ready", time: "1d ago" },
  { id: 3, icon: "👑", title: "Go Premium", text: "Unlock unlimited mock tests", time: "2d ago" },
];

export default function StudentLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext) || {};
  const userName = user?.name || "Vedika Sapkal";

  const [drawer, setDrawer] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const notifRef = useRef(null);

  const pageSegment = location.pathname.replace(/^\/student\/?/, "").split("/")[0] || "dashboard";
  const pageTitle = pageSegment
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  const isDashboard = location.pathname === "/student/dashboard";

  useEffect(() => {
    setDrawer(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const close = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const logout = () => {
    if (!window.confirm("Are you sure you want to log out?")) return;
    localStorage.removeItem("examportal_student_logged_in");
    navigate("/", { replace: true });
  };

  return (
    <div className="xh-shell">
      {/* ---------- SIDEBAR ---------- */}
      <aside className={`xh-side${drawer ? " open" : ""}`} aria-label="Student navigation">
        <div className="xh-brand">
          <span className="xh-brand-logo">🎓</span>
          <span className="xh-brand-name">Exam<b>Hub</b></span>
          <button type="button" className="xh-close" onClick={() => setDrawer(false)} aria-label="Close menu">✕</button>
        </div>

        <nav className="xh-menu">
          {MENU.map((m) => (
            <NavLink key={m.path} to={m.path} className={({ isActive }) => `xh-item${isActive ? " active" : ""}`}>
              <span className="xh-item-icon">{m.icon}</span>
              <span>{m.label}</span>
            </NavLink>
          ))}
        </nav>

        <button type="button" className="xh-logout" onClick={logout}>
          <span className="xh-item-icon">⇥</span>
          <span>Logout</span>
        </button>
      </aside>
      {drawer && <div className="xh-overlay" onClick={() => setDrawer(false)} />}

      {/* ---------- MAIN ---------- */}
      <div className="xh-main">
        {/* TOP BAR */}
        {isDashboard && (
        <header className="xh-top">
          <button type="button" className="xh-icon-btn xh-burger" onClick={() => setDrawer(true)} aria-label="Open menu">☰</button>

          <div className="xh-top-title">
            <h2>{pageTitle}</h2>
            <p>Learn, practice, and prepare for your exams.</p>
          </div>

          <div className="xh-search">
            <span className="xh-search-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#5B3CF0" strokeWidth="2.4" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <line x1="16.5" y1="16.5" x2="21" y2="21" />
              </svg>
            </span>
            <input type="search" placeholder="Search exams, tests, topics..." aria-label="Search" />
          </div>

          <div className="xh-dd" ref={notifRef}>
            <button type="button" className="xh-icon-btn" onClick={() => setNotifOpen((v) => !v)} aria-label="Notifications">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>
              <span className="xh-badge">{NOTES.length}</span>
            </button>
            {notifOpen && (
              <div className="xh-panel">
                <div className="xh-panel-head">Notifications</div>
                {NOTES.map((n) => (
                  <div className="xh-note" key={n.id}>
                    <span>{n.icon}</span>
                    <div>
                      <strong>{n.title}</strong>
                      <p>{n.text}</p>
                      <small>{n.time}</small>
                    </div>
                  </div>
                ))}
                <button type="button" className="xh-panel-foot" onClick={() => navigate("/student/notifications")}>
                  View all notifications →
                </button>
              </div>
            )}
          </div>

          <button type="button" className="xh-profile" onClick={() => navigate("/student/profile")}>
            <span className="xh-avatar">
              {photoFailed ? (
                userName.charAt(0).toUpperCase()
              ) : (
                <img src={user?.avatar || `${import.meta.env.BASE_URL}vedika.jpg`} alt="" onError={() => setPhotoFailed(true)} />
              )}
            </span>
            <span className="xh-profile-name">{userName}</span>
            <span className="xh-caret">▾</span>
          </button>
        </header>
        )}

        {/* PAGE CONTENT */}
        <main className="xh-content">
          <Outlet />
        </main>

        {/* FOOTER */}
        <footer className="xh-footer">
          <span>© {new Date().getFullYear()} Exam Hub. All rights reserved.</span>
          <span className="xh-footer-links">
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="/support">Support</a>
          </span>
        </footer>
      </div>

      {/* BOTTOM TAB BAR (phone only) */}
      <nav className="xh-bottom" aria-label="Quick navigation">
        {BOTTOM.map((b) => (
          <NavLink key={b.path} to={b.path} className={({ isActive }) => `xh-tab${isActive ? " active" : ""}`}>
            <span>{b.icon}</span>
            {b.label}
          </NavLink>
        ))}
        <button type="button" className="xh-tab" onClick={() => setDrawer(true)}>
          <span>☰</span>
          Menu
        </button>
      </nav>
    </div>
  );
}
