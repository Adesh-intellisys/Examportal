
import React from "react";
import "../../styles/admin-header.css";
import { Bell, ShieldCheck } from "lucide-react";

export default function Header() {
  return (
     
   <header className="topHeader">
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
