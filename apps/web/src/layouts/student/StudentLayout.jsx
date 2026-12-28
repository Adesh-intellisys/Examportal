import React, { useContext, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, BarChart3, Bell, BookOpenCheck, CalendarCheck2, CalendarPlus, ChevronDown, GraduationCap, House, LogOut, Menu, Play, Search, Settings, UserRound, X } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";
import "../../styles/StudentLayout.css";

/* Sidebar menu. Change the paths if your routes are different. */
export const MENU = [
  { label: "Dashboard", path: "/student/dashboard", icon: House },
  { label: "Profile", path: "/student/profile", icon: UserRound },
  { label: "Notifications", path: "/student/notifications", icon: Bell },
  { label: "Schedule Exam", path: "/student/schedule-exam", icon: CalendarPlus },
  { label: "My Schedule", path: "/student/my-schedule", icon: CalendarCheck2 },
  { label: "Exams", path: "/student/exams", icon: BookOpenCheck },
  { label: "Mock Test", path: "/student/mock-tests", icon: Play },
  { label: "Results", path: "/student/results", icon: BarChart3 },
  { label: "Settings", path: "/student/settings", icon: Settings },
];

const BOTTOM = [
  { label: "Home", path: "/student/dashboard", icon: House },
  { label: "Exams", path: "/student/exams", icon: BookOpenCheck },
  { label: "Schedule", path: "/student/my-schedule", icon: CalendarCheck2 },
  { label: "Results", path: "/student/results", icon: BarChart3 },
];

const SEARCH_ITEMS = [
  { title: "JEE", description: "JEE Main & Advanced Online Exam", path: "/student/exams" },
  { title: "NEET", description: "NEET Online Examination", path: "/student/exams" },
  { title: "CET", description: "CET Online Examination", path: "/student/exams" },
  { title: "FMGE", description: "FMGE Online Examination", path: "/student/exams" },
  { title: "Mock Test", description: "Attempt Online Mock Tests", path: "/student/mock-tests" },
  { title: "Results", description: "View Exam Results", path: "/student/results" },
  { title: "My Schedule", description: "View Scheduled Exams", path: "/student/my-schedule" },
  { title: "Schedule Exam", description: "Book an Online Exam", path: "/student/schedule-exam" },
  { title: "Profile", description: "Manage Student Profile", path: "/student/profile" },
];

export default function StudentLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext) || {};
  const { notifications, unreadCount, markRead } = useNotifications();
  const userName = user?.name || "Vedika Sapkal";
  const [drawer, setDrawer] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [searchQuery, setSearchQuery] = useState(() => new URLSearchParams(location.search).get("dashboardSearch") || "");
const [searchOpen, setSearchOpen] = useState(false);
const searchRef = useRef(null);

const searchResults = SEARCH_ITEMS.filter((item) =>
  `${item.title} ${item.description}`
    .toLowerCase()
    .includes(searchQuery.trim().toLowerCase())
);

const handleSearchSelect = (path) => {
  navigate(path);
  setSearchQuery("");
  setSearchOpen(false);
};
  const notifRef = useRef(null);

  const pageSegment = location.pathname.replace(/^\/student\/?/, "").split("/")[0] || "dashboard";
  const pageTitle = pageSegment
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  const isDashboard = location.pathname === "/student/dashboard";
  const isProfile = location.pathname === "/student/profile";
const isActiveMockTest =
  location.pathname === "/student/mock-tests" ||
  /^\/student\/mock-tests\/[^/]+\/?$/.test(location.pathname);

  useEffect(() => {
    setDrawer(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    setSearchQuery(location.pathname === "/student/dashboard"
      ? new URLSearchParams(location.search).get("dashboardSearch") || ""
      : "");
  }, [location.pathname, location.search]);

  const handleSearchChange = (value) => {
  setSearchQuery(value);

  if (location.pathname === "/student/dashboard") {
    const params = new URLSearchParams(location.search);

    if (value.trim()) {
      params.set("dashboardSearch", value);
    } else {
      params.delete("dashboardSearch");
    }

    navigate(
      {
        pathname: location.pathname,
        search: params.toString() ? `?${params.toString()}` : "",
      },
      { replace: true }
    );

    setSearchOpen(false);
  } else {
    setSearchOpen(true);
  }
};

useEffect(() => {
  const close = (e) => {
    if (notifRef.current && !notifRef.current.contains(e.target)) {
      setNotifOpen(false);
    }

    if (searchRef.current && !searchRef.current.contains(e.target)) {
      setSearchOpen(false);
    }
  };

  document.addEventListener("mousedown", close);

  return () => {
    document.removeEventListener("mousedown", close);
  };
}, []);

  const logout = () => {
    if (!window.confirm("Are you sure you want to log out?")) return;
    localStorage.removeItem("examportal_student_logged_in");
    navigate("/", { replace: true });
  };

  // Keep the student shell on the listing, verification, and instruction pages.
  // Only the active booking route renders as a full viewport examination.
  if (isActiveMockTest) return <Outlet />;

  return (
    <div className={`xh-shell${isProfile ? " profile-layout" : ""}`}>
      {/* ---------- SIDEBAR ---------- */}
      <aside className={`xh-side${drawer ? " open" : ""}`} aria-label="Student navigation">
        <div className="xh-brand">
          <span className="xh-brand-logo"><GraduationCap size={32} strokeWidth={1.9} aria-hidden="true" /></span>
          <span className="xh-brand-name">Exam<b>Hub</b></span>
          <button type="button" className="xh-close" onClick={() => setDrawer(false)} aria-label="Close menu"><X size={18} aria-hidden="true" /></button>
        </div>

        <nav className="xh-menu">
          {MENU.map((m) => (
            <NavLink key={m.path} to={m.path} className={({ isActive }) => `xh-item${isActive ? " active" : ""}`}>
              <span className="xh-item-icon"><m.icon size={19} strokeWidth={1.8} aria-hidden="true" /></span>
              <span>{m.label}</span>
            </NavLink>
          ))}
        </nav>

        <button type="button" className="xh-logout" onClick={logout}>
          <span className="xh-item-icon"><LogOut size={19} strokeWidth={1.8} aria-hidden="true" /></span>
          <span>Logout</span>
        </button>
      </aside>
      {drawer && <div className="xh-overlay" onClick={() => setDrawer(false)} />}

      {/* ---------- MAIN ---------- */}
      <div className="xh-main">
        {/* TOP BAR */}
        {isDashboard && (
        <header className="xh-top">

          <div className="xh-top-title">
            <h2>{pageTitle}</h2>
            <p>Learn, practice, and prepare for your exams.</p>
          </div>
<div className="xh-search-wrap" ref={searchRef}>
  <div className="xh-search">
    <span className="xh-search-icon" aria-hidden="true">
      <Search size={16} strokeWidth={2.4} />
    </span>

    <input
      type="search"
    placeholder="Search exams, mock tests, results..."
      aria-label="Search exams, tests and topics"
      value={searchQuery}
    onChange={(e) => handleSearchChange(e.target.value)}
      onFocus={() => setSearchOpen(true)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && searchResults.length > 0) {
          handleSearchSelect(searchResults[0].path);
        }
        if (e.key === "Escape") setSearchOpen(false);
      }}
    />

    {searchQuery && (
      <button
        type="button"
        className="xh-search-clear"
        onClick={() => {
          handleSearchChange("");
          setSearchOpen(false);
        }}
        aria-label="Clear search"
      >
        <X size={16} />
      </button>
    )}
  </div>

  {searchOpen && searchQuery.trim() && (
    <div className="xh-search-results">
      {searchResults.length > 0 ? (
        searchResults.map((item) => (
          <button
            type="button"
            className="xh-search-result"
            key={item.title}
            onClick={() => handleSearchSelect(item.path)}
          >
            <Search size={16} />
            <span>
              <strong>{item.title}</strong>
              <small>{item.description}</small>
            </span>
            <ArrowRight size={15} />
          </button>
        ))
      ) : (
        <div className="xh-search-empty">No results found</div>
      )}
    </div>
  )}
</div>

          <div className="xh-dd" ref={notifRef}>
            <button type="button" className="xh-icon-btn" onClick={() => setNotifOpen((v) => !v)} aria-label="Notifications">
              <Bell size={20} aria-hidden="true" />
           {unreadCount > 0 && (
  <span className="xh-badge">{unreadCount}</span>
)}
            </button>
            {notifOpen && (
              <div className="xh-panel">
                <div className="xh-panel-head">Notifications</div>
            {notifications.slice(0, 4).map((n) => (
  <button
    type="button"
    className={`xh-note ${n.read ? "read" : "unread"}`}
    key={n.id}
    onClick={() => {
      markRead(n.id);
      setNotifOpen(false);
      navigate(n.path);
    }}
  >
    <span className="xh-note-icon">
      <Bell size={19} aria-hidden="true" />
    </span>

    <span className="xh-note-content">
      <strong>{n.title}</strong>
      <span>{n.text}</span>
      <small>{n.time}</small>
    </span>

            {!n.read && (
      <span className="xh-note-dot" />
    )}
  </button>
))}
                <button type="button" className="xh-panel-foot" onClick={() => navigate("/student/notifications")}>
                  View all notifications <ArrowRight size={15} aria-hidden="true" />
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
            <ChevronDown className="xh-caret" size={16} aria-hidden="true" />
          </button>
        </header>
        )}

        {/* PAGE CONTENT */}
        <main className="xh-content" key={location.pathname}>
          <Outlet context={{ dashboardSearch: isDashboard ? searchQuery : "" }} />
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
            <span><b.icon size={18} strokeWidth={1.8} aria-hidden="true" /></span>
            {b.label}
          </NavLink>
        ))}
        <button type="button" className="xh-tab" onClick={() => setDrawer(true)}>
          <span><Menu size={18} aria-hidden="true" /></span>
          Menu
        </button>
      </nav>
    </div>
  );
}
