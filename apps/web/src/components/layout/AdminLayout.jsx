import { useState } from "react";
import { Outlet } from "react-router-dom";
import Topbar from "./Topbar.jsx";
import Sidebar from "./Sidebar.jsx";

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="admin-shell">
      <Topbar onMenuClick={() => setMenuOpen(true)} />
      <div className="admin-body">
        <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}