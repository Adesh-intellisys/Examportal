
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  FileText,
  CircleHelp,
  CreditCard,
  Gift,
  WalletCards,
  TicketPercent,
  BarChart3,
  Bell,
  Settings,
  LogOut,
  GraduationCap,
  ChevronRight,
} from "lucide-react";

import "../../styles/admin-sidebar.css";

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
  { label: "Users", icon: Users, path: "/admin/users" },
  { label: "Exams", icon: FileText, path: "/admin/exams" },
  { label: "Questions", icon: CircleHelp, path: "/admin/questions" },
  { label: "Subscriptions", icon: CreditCard, path: "/admin/subscriptions" },
  { label: "Offer", icon: Gift, path: "/admin/offer" },
  { label: "Orders & Payments", icon: WalletCards, path: "/admin/orders" },
  { label: "Coupons", icon: TicketPercent, path: "/admin/coupons" },
  { label: "Reports", icon: BarChart3, path: "/admin/reports" },
  { label: "Notifications", icon: Bell, path: "/admin/notifications" },
  { label: "Settings & Support", icon: Settings, path: "/admin/settings" },
];

export default function Sidebar({ mobileOpen = false, onNavigate = () => {} }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    if (confirmLogout) {
      localStorage.removeItem("examportal_admin_logged_in");
      navigate("/admin/login", { replace: true });
    }
  };

  return (
    <aside className={`admin-sidebar${mobileOpen ? " mobile-open" : ""}`}>

      <div className="sidebar-brand">
        <div className="brand-logo">
          <GraduationCap size={29} />
        </div>

        <div className="brand-info">
          <div className="brand-name">
            <span>Exam</span>
            <span className="brand-purple">Hub</span>
          </div>

          <span className="brand-subtitle">Admin Panel</span>
        </div>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          const active =
            location.pathname === item.path ||
            location.pathname.startsWith(`${item.path}/`);

          return (
            <button
              key={item.label}
              type="button"
              className={`sidebar-item ${
                active ? "sidebar-item-active" : ""
              }`}
              onClick={() => {
                navigate(item.path);
                onNavigate();
              }}
            >
              <span className="sidebar-item-icon">
                <Icon size={20} strokeWidth={1.8} />
              </span>

              <span className="sidebar-item-label">
                {item.label}
              </span>

              {!active && (
                <ChevronRight
                  className="sidebar-chevron"
                  size={17}
                />
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-logout">
        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
        >
          <span className="logout-icon">
            <LogOut size={20} />
          </span>

          <span>Logout</span>

          <ChevronRight size={17} />
        </button>
      </div>

    </aside>
  );
}
