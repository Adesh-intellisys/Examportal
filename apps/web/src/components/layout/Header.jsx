
import React from "react";
import "../../styles/admin-header.css";
import { Bell, ShieldCheck } from "lucide-react";
import { Menu } from "lucide-react";

export default function Header({ onMenuClick = () => {} }) {
  return (
     
   <header className="topHeader">
  <button type="button" className="admin-mobile-menu" onClick={onMenuClick} aria-label="Open navigation">
    <Menu size={21} />
  </button>
  <h2>Welcome to Admin Dashboard</h2>

  <div className="headerRight">
    <button
      type="button"
      className="notificationButton"
      aria-label="Notifications"
    >
      <Bell size={21} />
    </button>

    <div className="avatar">
      <ShieldCheck size={22} />
    </div>

    <div className="profileName">
      <strong>Admin</strong>
      <span>Administrator</span>
    </div>
  </div>
</header>
  );
}
