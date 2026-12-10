import React, { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import "../../styles/Studentnotification.css";

const initialNotifications = [
  { id: 1, kind: "reminder", title: "NEET Exam Reminder", detail: "Your NEET mock exam is coming up. Review your schedule and get ready!", category: "Exam reminder", time: "10 min ago", unread: true },
  { id: 2, kind: "schedule", title: "Exam Schedule Confirmed", detail: "Your JEE Main exam schedule has been confirmed.", category: "Schedule update", time: "1 hour ago", unread: true },
  { id: 3, kind: "result", title: "CET Result Published", detail: "Your examination result is now available to view.", category: "Result", time: "3 hours ago", unread: true },
  { id: 4, kind: "subscription", title: "Subscription Activated", detail: "Your Premium plan is now active.", category: "Subscription", time: "5 hours ago", unread: false },
  { id: 5, kind: "payment", title: "Payment Successful", detail: "Your subscription payment has been verified successfully.", category: "Payment", time: "Yesterday", unread: false },
  { id: 6, kind: "announcement", title: "New Exam Announcement", detail: "A new JEE mock test is now available.", category: "Announcement", time: "Oct 17", unread: false },
  { id: 7, kind: "coupon", title: "Coupon Available", detail: "A discount coupon is available for your account.", category: "Coupon", time: "Oct 18", unread: false },
  { id: 8, kind: "system", title: "System Announcement", detail: "Read the latest update from the ExamPrep team.", category: "System", time: "Oct 5", unread: false },
];

const filters = ["all", "unread", "read"];

const menu = [
  { label: "Dashboard", to: "/dashboard", d: "M3 11l9-8 9 8v10H3zM9 21v-6h6v6" },
  { label: "My Exams", to: "/my-exams", d: "M6 3h9l4 4v14H6zM9 12h7M9 16h7" },
  { label: "Schedule Exam", to: "/schedule-exam", d: "M3.5 5h17v16h-17zM7 3v4M17 3v4M3.5 10h17" },
  { label: "My Results", to: "/results", d: "M8 4h8v5a4 4 0 0 1-8 0zM12 13v4M8 21h8M4 5h4M16 5h4" },
  { label: "Subscriptions", to: "/subscriptions", d: "M3 8l4 4 5-7 5 7 4-4-2 11H5z" },
  { label: "Notifications", to: "/notifications", d: "M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4", badge: true },
  { label: "Profile", to: "/profile", d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6" },
  { label: "Settings", to: "/settings", d: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-2-4-2 1-2-1-1-2h-4l-1 2-2 1-2-1-2 4 2 1v2l-2 1 2 4 2-1 2 1 1 2h4l1-2 2-1 2 1 2-4-2-1z" },
];

const footerMenu = [
  {
    label: "Help & Support",
    to: "/help",
    d: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 17v.01",
  },
  {
    label: "Logout",
    to: "/logout",
    d: "M9 4H5v16h4M16 8l4 4-4 4M20 12H9",
    danger: true,
  },
];

function NotificationIcon({ kind }) {
  const icon = {
    reminder: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />,
    schedule: (
      <>
        <rect x="3.5" y="5" width="17" height="16" rx="2" />
        <path d="M7 3v4M17 3v4M3.5 10h17" />
      </>
    ),
    result: (
      <>
        <path d="M4 5h16v15H4zM8 9h8M8 12h8M8 15h5" />
        <path d="m8 3 4 2 4-2" />
      </>
    ),
    subscription: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M8 9h8M8 12h8M8 15h5" />
      </>
    ),
    payment: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 10h18M7 15h4" />
      </>
    ),
    offer: (
      <>
        <path d="M5 8h14l-1 13H6L5 8ZM3 5h18v4H3zM12 5v16" />
        <path d="M12 5H8.5a2 2 0 1 1 2-2c0 1.1 1.5 2 1.5 2ZM12 5h3.5a2 2 0 1 0-2-2c0 1.1-1.5 2-1.5 2Z" />
      </>
    ),
    coupon: (
      <>
        <path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4V5Z" />
        <path d="M13 8v2M13 14v2" />
      </>
    ),
    announcement: (
      <>
        <path d="M3 11v2a2 2 0 0 0 2 2h2l9 5V4l-9 5H5a2 2 0 0 0-2 2ZM7 15l2 6" />
        <path d="M19 9a4 4 0 0 1 0 6" />
      </>
    ),
    system: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v6M12 16.5v.5" />
      </>
    ),
  }[kind];

  return (
    <span className={`sn-icon k-${kind}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">{icon}</svg>
    </span>
  );
}

function Sidebar({ unreadCount }) {
  return (
    <aside className="sn-sidebar">
      <NavLink className="sn-brand" to="/" aria-label="ExamPrep home">
        <span className="sn-brand-mark">E</span>
        <span className="sn-brand-text">
          <strong>
            Exam<em>Prep</em>
          </strong>
          <small>Manage. Serve. Succeed.</small>
        </span>
      </NavLink>

      <nav className="sn-nav" aria-label="Student navigation">
        {menu.map((m) => (
          <NavLink
            key={m.label}
            to={m.to}
            className={`sn-nav-link${m.badge ? " is-active" : ""}`}
            aria-current={m.badge ? "page" : undefined}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d={m.d} />
            </svg>
            <span className="sn-nav-text">{m.label}</span>
            {m.badge && unreadCount > 0 && <b className="sn-nav-badge">{unreadCount}</b>}
          </NavLink>
        ))}
      </nav>

      <div className="sn-sidebar-bottom">
        {footerMenu.map((m) => (
          <NavLink
            key={m.label}
            to={m.to}
            className={`sn-nav-link${m.danger ? " is-danger" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d={m.d} />
            </svg>
            <span className="sn-nav-text">{m.label}</span>
          </NavLink>
        ))}
      </div>
    </aside>
  );
}

export default function StudentNotification() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState("all");

  const unreadCount = notifications.filter((n) => n.unread).length;
  const counts = {
    all: notifications.length,
    unread: unreadCount,
    read: notifications.length - unreadCount,
  };
  const items = useMemo(
    () =>
      notifications.filter((n) =>
        filter === "all" ? true : filter === "unread" ? n.unread : !n.unread,
      ),
    [filter, notifications],
  );

  const markAllAsRead = () =>
    setNotifications((cur) => cur.map((n) => ({ ...n, unread: false })));
  const markAsRead = (id) =>
    setNotifications((cur) => cur.map((n) => (n.id === id ? { ...n, unread: false } : n)));

  return (
    <div className="sn-shell">
      <Sidebar unreadCount={unreadCount} />

      <main className="sn-main">
        <header className="sn-header">
          <span className="sn-head-icon">
            <NotificationIcon kind="reminder" />
            {unreadCount > 0 && <b className="sn-head-badge">{unreadCount}</b>}
          </span>
          <div className="sn-heading">
            <h1>Notifications</h1>
            <p>Stay updated with exam reminders, results and important announcements.</p>
          </div>
          <div className="sn-profile">
            <span className="sn-avatar">G</span>
            <span>
              <strong>Gayatri Gadbail</strong>
              <small>Student</small>
            </span>
          </div>
        </header>

        <section className="sn-panel" aria-label="Student notifications">
          {/* Banner now at the top */}
          <div className="sn-banner">
            <span className="sn-banner-left">
              <b>i</b>
              {unreadCount === 0
                ? "You're all caught up"
                : `You have ${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`}
            </span>
            <button type="button" onClick={() => setFilter("all")}>
              View all notifications →
            </button>
          </div>

          <div className="sn-toolbar">
            <div className="sn-tabs" role="group" aria-label="Filter notifications">
              {filters.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={filter === value ? "is-selected" : ""}
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                >
                  {value[0].toUpperCase() + value.slice(1)} ({counts[value]})
                </button>
              ))}
            </div>
            <button
              className="sn-mark-read"
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              ✓ Mark all as read
            </button>
          </div>

          {items.length > 0 ? (
            /* key={filter} remounts the list so the one-by-one animation replays on every tab change */
            <div className="sn-list" key={filter}>
              {items.map((item, index) => (
                <article
                  key={item.id}
                  className={`sn-row k-${item.kind}${item.unread ? " is-unread" : ""}`}
                  style={{ "--i": index }}
                >
                  <NotificationIcon kind={item.kind} />
                  <div className="sn-copy">
                    <strong>
                      {item.title}
                      {item.unread && <i className="sn-new-dot" aria-hidden="true" />}
                    </strong>
                    <small>{item.detail}</small>
                    <div className="sn-mobile-meta">
                      <span className="sn-tag">{item.category}</span>
                      <time>{item.time}</time>
                    </div>
                  </div>
                  <span className="sn-tag sn-desktop-tag">{item.category}</span>
                  <time className="sn-time">
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                    {item.time}
                  </time>
                  {item.unread ? (
                    <button
                      className="sn-state is-unread"
                      type="button"
                      onClick={() => markAsRead(item.id)}
                      aria-label={`Mark ${item.title} as read`}
                    >
                      <i aria-hidden="true" />
                      Unread
                    </button>
                  ) : (
                    <span className="sn-state">
                      <i aria-hidden="true" />
                      Read
                    </span>
                  )}
                  <svg className="sn-chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="m9 5 7 7-7 7" />
                  </svg>
                </article>
              ))}
            </div>
          ) : (
            <p className="sn-empty">There are no {filter} notifications.</p>
          )}
        </section>
      </main>
    </div>
  );
}