import React from "react";
import { NavLink } from "react-router-dom";
import { bottomNavItems } from "../../utils/studentNavigation";
import "../../styles/MobileNavigation.css";

export default function MobileNavigation({ onMenuClick }) {
  return (
    <nav className="student-bottom-nav" aria-label="Quick navigation">
      {bottomNavItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === "/student/dashboard"}
          className={({ isActive }) => `student-bottom-link${isActive ? " active" : ""}`}
        >
          <span className="student-bottom-icon">{item.icon}</span>
          <span>{item.label}</span>
        </NavLink>
      ))}

      <button type="button" className="student-bottom-link" onClick={onMenuClick}>
        <span className="student-bottom-icon">☰</span>
        <span>Menu</span>
      </button>
    </nav>
  );
}