
import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../../styles/StudentNavigation.css";

export function StudentSidebar() {
  return (
    <aside className="student-sidebar">
      <div className="student-brand">
        <span className="student-brand-icon">✦</span>
        <div>
          <strong>EXAM HUB</strong>
          <small>YOUR EXAM PARTNER</small>
        </div>
      </div>

      <nav className="student-side-links">
        <NavLink to="/student/dashboard">
          <span>⌂</span> Dashboard
        </NavLink>

        <NavLink to="/schedule-exam.html">
          <span>🗓</span> Schedule Exam
        </NavLink>

        <NavLink to="/my-schedule.html">
          <span>📅</span> My Schedule
        </NavLink>
      </nav>
    </aside>
  );
}

export function StudentHeader({
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const goTo = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <header className="student-header">
      <div className="student-header-search">
        <input
          type="search"
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          value={searchValue}
          onChange={(event) => onSearchChange?.(event.target.value)}
        />
        <span>⌕</span>
      </div>

      <div className="student-header-right">
        <button
          className="student-notification"
          type="button"
          aria-label="Notifications"
        >
          ♧
        </button>

        <div className="student-profile-wrapper">
          <button
            type="button"
            className="student-profile-button"
            aria-expanded={menuOpen}
            aria-haspopup="true"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="student-avatar">A</span>
            <strong>Akash</strong>
            <span className={`student-arrow ${menuOpen ? "rotate" : ""}`}>
              ⌄
            </span>
          </button>

          {menuOpen && (
            <>
              <button
                className="student-menu-backdrop"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
              />

              <div className="student-profile-dropdown">
                <div className="student-dropdown-heading">
                  <span className="student-avatar">A</span>
                  <div>
                    <strong>Akash</strong>
                    <small>Student Account</small>
                  </div>
                </div>

                <div className="student-dropdown-divider" />

                <button onClick={() => goTo("/student/dashboard")}>
                  <span>⌂</span>
                  Dashboard
                </button>

                <button onClick={() => goTo("/schedule-exam.html")}>
                  <span>🗓</span>
                  Schedule Exam
                </button>

                <button onClick={() => goTo("/my-schedule.html")}>
                  <span>📅</span>
                  My Schedule
                </button>

                <button onClick={() => goTo("/student/profile")}>
                  <span>👤</span>
                  My Profile
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
