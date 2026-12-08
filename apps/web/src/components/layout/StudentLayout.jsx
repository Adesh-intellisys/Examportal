import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./StudentLayout.css";

const navigationItems = [
  { label: "Dashboard", icon: "🏠", path: "/student/dashboard" },
  { label: "Profile", icon: "👤", path: "/student/profile" },
  { label: "Select Exam", icon: "🎓", path: "/student/exam-selection" },
  { label: "JEE Preparation", icon: "📘", path: "/student/jee" },
  { label: "NEET Preparation", icon: "🩺", path: "/student/neet" },
  { label: "CET Preparation", icon: "🏆", path: "/student/cet" },
  { label: "Subject Tests", icon: "📚", path: "/student/subject-tests" },
  { label: "Mock Tests", icon: "📝", path: "/student/mock-tests" },
  { label: "Practice Questions", icon: "❓", path: "/student/practice" },
  { label: "Online Exam", icon: "💻", path: "/student/online-exam" },
  { label: "Results", icon: "📊", path: "/student/results" },
  { label: "History", icon: "🕒", path: "/student/history" },
  { label: "Bookmarks", icon: "🔖", path: "/student/bookmarks" },
  { label: "Settings", icon: "⚙️", path: "/student/settings" },
];

export default function StudentLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Connect this to your existing authentication logout logic.
    navigate("/login");
  };

  return (
    <div className="student-layout">
      <aside className="student-sidebar">
        <div className="student-brand">
          <span className="student-brand-icon">🎓</span>
          <span>Exam Hub</span>
        </div>

        <div className="student-sidebar-label">STUDENT MENU</div>

        <nav className="student-navigation">
          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/student/dashboard"}
              className={({ isActive }) =>
                `student-nav-link${isActive ? " active" : ""}`
              }
            >
              <span className="student-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="student-logout-button"
          onClick={handleLogout}
        >
          <span className="student-nav-icon">🚪</span>
          <span>Logout</span>
        </button>
      </aside>

      <div className="student-main">
        <header className="student-topbar">
          <div>
            <h2>Student Portal</h2>
            <p>Learn, practice, and prepare for your exams.</p>
          </div>

          <button
            type="button"
            className="student-profile-button"
            onClick={() => navigate("/student/profile")}
          >
            <span className="student-avatar">S</span>
            <span>Student</span>
          </button>
        </header>

        <main className="student-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
