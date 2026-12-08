import React, { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import Topbar from "../../components/layout/Topbar";
import MobileNavigation from "../../components/layout/MobileNavigation";
import LogoutConfirmation from "../../components/common/LogoutConfirmation";
import "../../styles/layout.css";

export default function StudentLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  // Close the drawer whenever the route changes
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  // Escape closes the drawer
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setLogoutOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Lock page scroll while the drawer is open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const handleLogout = () => setLogoutOpen(true);

  return (
    <div className="student-layout">
      <div
        className={`student-overlay${drawerOpen ? " show" : ""}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      <Sidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} onLogout={handleLogout} />

      <div className="student-main">
        <Topbar onMenuClick={() => setDrawerOpen(true)} onLogout={handleLogout} />

        <main className="student-content">
          <div className="student-page" key={location.pathname}>
            <Outlet context={{ onLogout: handleLogout }} />
          </div>
        </main>
      </div>

      <MobileNavigation onMenuClick={() => setDrawerOpen(true)} />
      <LogoutConfirmation
        open={logoutOpen}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={() => navigate("/login")}
      />
    </div>
  );
}