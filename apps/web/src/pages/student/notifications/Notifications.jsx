import React, { useMemo, useState } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import "../../../styles/Studentnotification.css";

const initialNotifications = [
  {
    id: 1,
    title: "NEET exam reminder",
    description: "You have an upcoming exam. Check your exam schedule and plan ahead.",
    category: "Exam reminder",
    kind: "reminder",
    exam: "NEET",
    time: "10 min ago",
    group: "Today",
    isRead: false,
  },
  {
    id: 2,
    title: "Exam schedule updated",
    description: "A schedule update is available for JEE Main.",
    category: "Schedule update",
    kind: "schedule",
    exam: "JEE",
    time: "1 hour ago",
    group: "Today",
    isRead: false,
  },
  {
    id: 3,
    title: "CET result notification",
    description: "A result update is available in your student portal.",
    category: "Result",
    kind: "result",
    exam: "CET",
    time: "3 hours ago",
    group: "Today",
    isRead: false,
  },
  {
    id: 4,
    title: "Subscription updated",
    description: "Your subscription information has changed.",
    category: "Subscription",
    kind: "subscription",
    time: "5 hours ago",
    group: "Today",
    isRead: false,
  },
  {
    id: 5,
    title: "Payment notification",
    description: "There is an update about a payment on your account.",
    category: "Payment",
    kind: "payment",
    time: "Yesterday",
    group: "Today",
    isRead: false,
  },
  {
    id: 6,
    title: "New student offer",
    description: "A new offer is available for your account.",
    category: "Offer",
    kind: "offer",
    time: "OCT 17",
    group: "Earlier",
    isRead: true,
  },
  {
    id: 7,
    title: "Coupon notification",
    description: "A coupon update is available for your account.",
    category: "Coupon",
    kind: "coupon",
    time: "OCT 18",
    group: "Earlier",
    isRead: true,
  },
  {
    id: 8,
    title: "General announcement",
    description: "Read the latest announcement from the Examportal team.",
    category: "Announcement",
    kind: "announcement",
    time: "OCT 5",
    group: "Earlier",
    isRead: true,
  },
  {
    id: 9,
    title: "FMGE exam schedule update",
    description: "Review the latest schedule information for the FMGE examination.",
    category: "Schedule update",
    kind: "schedule",
    exam: "FMGE",
    time: "Yesterday",
    group: "Earlier",
    isRead: false,
  },
];

const iconPaths = {
  reminder: (
    <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
  ),
  schedule: (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="2" />
      <path d="M7 3v4M17 3v4M3.5 10h17" />
    </>
  ),
  result: (
    <>
      <path d="M12 3 14.5 8l5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9L9.5 8 12 3Z" />
      <path d="m9.5 12.5 1.7 1.7 3.5-3.7" />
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
      <path d="M4 10h16v11H4zM2.5 6h19v4h-19zM12 6v15" />
      <path d="M12 6H8.5a2 2 0 1 1 2-2c0 1.1 1.5 2 1.5 2ZM12 6h3.5a2 2 0 1 0-2-2c0 1.1-1.5 2-1.5 2Z" />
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
};

function NotificationIcon({ kind }) {
  return (
    <span className={`notification-icon notification-icon-${kind}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        {iconPaths[kind]}
      </svg>
    </span>
  );
}

function NotificationSidebar() {
  return (
    <aside className="notifications-sidebar">
      <div className="notifications-brand">
        <span className="notifications-brand-mark" aria-hidden="true">E</span>
        <div className="notifications-brand-copy">
          <span className="notifications-brand-name">Examportal</span>
          <span className="notifications-brand-tagline">STUDENT PREPARATION</span>
        </div>
      </div>
      <nav className="notifications-nav" aria-label="Main navigation">
        <p className="notifications-nav-label">STUDENT MENU</p>
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `notifications-nav-link${isActive ? " active" : ""}`
          }
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m3.75 10.5 8.25-6.75 8.25 6.75v9a.75.75 0 0 1-.75.75h-5.25v-6h-4.5v6H4.5a.75.75 0 0 1-.75-.75v-9Z" />
          </svg>
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/notifications"
          end
          className={({ isActive }) =>
            `notifications-nav-link${isActive ? " active" : ""}`
          }
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
          </svg>
          <span>Notifications</span>
        </NavLink>
      </nav>
      <div className="notifications-sidebar-footer">
        Prepare with purpose.<br />Progress with confidence.
      </div>
    </aside>
  );
}

function NotificationDetailView({ notification }) {
  return (
    <>
      <Link className="notification-back" to="/notifications">
        <span aria-hidden="true">←</span> Back to notifications
      </Link>
      {notification ? (
        <article className="notification-detail-card">
          <div className="notification-detail-heading">
            <NotificationIcon kind={notification.kind} />
            <div>
              <span className={`notification-category category-${notification.kind}`}>
                {notification.category}
              </span>
              <h1>{notification.title}</h1>
              <time>{notification.time}</time>
            </div>
          </div>
          <p className="notification-detail-description">
            {notification.description}
          </p>
          <div className="notification-detail-meta">
            <div>
              <span>Category</span>
              <strong>{notification.category}</strong>
            </div>
            <div>
              <span>Examination</span>
              <strong>{notification.exam || "General"}</strong>
            </div>
            <div>
              <span>Received</span>
              <strong>{notification.time}</strong>
            </div>
          </div>
          <section className="notification-detail-note">
            <h2>Notification details</h2>
            <p>{notification.description}</p>
          </section>
        </article>
      ) : (
        <article className="notification-detail-card">
          <h1>Notification not found</h1>
          <p className="notification-detail-description">
            This notification may have been removed or is no longer available.
          </p>
        </article>
      )}
    </>
  );
}

export default function Notifications() {
  const { notificationId } = useParams();
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [exam, setExam] = useState("All Examinations");

  const unreadCount = notifications.filter((item) => !item.isRead).length;
  const readCount = notifications.length - unreadCount;
  const query = search.trim().toLowerCase();

  const visibleNotifications = useMemo(
    () => notifications.filter((item) => {
      const matchesSearch =
        !query ||
        `${item.title} ${item.description} ${item.category}`
          .toLowerCase()
          .includes(query);
      const matchesFilter =
        filter === "unread" ? !item.isRead :
        filter === "read" ? item.isRead :
        true;
      const matchesExam =
        exam === "All Examinations" || item.exam === exam;
      return matchesSearch && matchesFilter && matchesExam;
    }),
    [exam, filter, notifications, query],
  );

  const markAsRead = (id) => {
    setNotifications((items) =>
      items.map((item) => item.id === id ? { ...item, isRead: true } : item),
    );
  };

  const markAllAsRead = () => {
    setNotifications((items) =>
      items.map((item) => ({ ...item, isRead: true })),
    );
  };

  const groups = ["Today", "Earlier"];

  if (notificationId) {
    const notification = initialNotifications.find(
      (item) => item.id === Number(notificationId),
    );

    return (
      <div className="notifications-page">
        <NotificationSidebar />
        <main className="notifications-main">
          <header className="notifications-top-band">
            <span>STUDENT WORKSPACE</span>
          </header>
          <div className="notifications-content">
            <NotificationDetailView notification={notification} />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="notifications-page">
      <NotificationSidebar />

      <main className="notifications-main">
        <header className="notifications-top-band">
          <span>STUDENT WORKSPACE</span>
        </header>

        <div className="notifications-content">
          <header className="notifications-header">
            <div className="notifications-heading">
              <span className="notifications-heading-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
                </svg>
              </span>
              <div>
                <h1>Notifications</h1>
                <p>Stay up to date with reminders, results, account updates and announcements.</p>
              </div>
            </div>
            <button
              className="mark-all-button"
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              Mark all as read
            </button>
          </header>

          <section className="notifications-panel" aria-label="Your notifications">
            <div className="notification-tools">
              <label className="notification-exam-select">
                <select
                  value={exam}
                  onChange={(event) => setExam(event.target.value)}
                  aria-label="Filter notifications by examination"
                >
                  <option>All Examinations</option>
                  <option>NEET</option>
                  <option>CET</option>
                  <option>JEE</option>
                  <option>FMGE</option>
                </select>
              </label>
              <label className="notification-search">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 4.2 4.2" />
                </svg>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search notifications"
                  aria-label="Search notifications"
                />
                {search && (
                  <button
                    type="button"
                    className="notification-search-clear"
                    onClick={() => setSearch("")}
                    aria-label="Clear notification search"
                  >
                    ×
                  </button>
                )}
              </label>
            </div>
            <div className="notification-tabs" role="group" aria-label="Filter notifications">
              <button
                type="button"
                className={filter === "all" ? "selected" : ""}
                aria-pressed={filter === "all"}
                onClick={() => setFilter("all")}
              >
                All ({notifications.length})
              </button>
              <button
                type="button"
                className={filter === "unread" ? "selected" : ""}
                aria-pressed={filter === "unread"}
                onClick={() => setFilter("unread")}
              >
                Unread ({unreadCount})
              </button>
              <button
                type="button"
                className={filter === "read" ? "selected" : ""}
                aria-pressed={filter === "read"}
                onClick={() => setFilter("read")}
              >
                Read ({readCount})
              </button>
            </div>

            {groups.map((group) => {
              const groupItems = visibleNotifications.filter((item) => item.group === group);
              if (groupItems.length === 0) return null;

              return (
                <section className="notification-group" key={group} aria-label={group}>
                  <h2>{group}</h2>
                  {groupItems.map((item) => (
                    <article
                      className={`notification-row${item.isRead ? " is-read" : " is-unread"}`}
                      key={item.id}
                    >
                      <NotificationIcon kind={item.kind} />
                      <div className="notification-copy">
                        <h3>
                          <Link className="notification-title-link" to={`/notifications/${item.id}`}>
                            {item.title}
                          </Link>
                        </h3>
                        <p>{item.description}</p>
                      </div>
                      <Link
                        className={`notification-category category-${item.kind}`}
                        to={`/notifications/${item.id}`}
                      >
                        {item.category}
                      </Link>
                      <time className="notification-time">{item.time}</time>
                      {item.isRead ? (
                        <span className="notification-status read-status">
                          <span aria-hidden="true">✓</span> Read
                        </span>
                      ) : (
                        <button
                          className="notification-status unread-status"
                          type="button"
                          onClick={() => markAsRead(item.id)}
                          aria-label={`Mark ${item.title} as read`}
                        >
                          <span aria-hidden="true" />
                          Unread
                        </button>
                      )}
                    </article>
                  ))}
                </section>
              );
            })}

            {visibleNotifications.length === 0 && (
              <p className="notifications-empty">
                {query ? "No notifications match your search." : "No notifications to show."}
              </p>
            )}
          </section>
          <p className="notifications-footnote">
            Unread notifications are marked with a blue dot. Read notifications remain in your list.
          </p>
        </div>
      </main>
    </div>
  );
}