
import React, { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";

import "../../styles/AdminLayout.css";
import "../../styles/admin-single-shell.css";

function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="admin-layout">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onNavigate={() => setMobileMenuOpen(false)}
      />
      {mobileMenuOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div className="admin-main-content">

        <Header onMenuClick={() => setMobileMenuOpen((open) => !open)} />

        <main className="admin-page-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default AdminLayout;
