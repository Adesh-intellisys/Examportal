import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Bell, CalendarDays, Check, Clock3, CreditCard, Info, Megaphone, Trophy, X } from "lucide-react";
import { useNotifications } from "../../../context/NotificationContext";
import "../../../styles/notifications.css";

const categoryIcons = {
  "Exam Reminder": Bell,
  "Schedule Update": CalendarDays,
  Result: Trophy,
  Subscription: CreditCard,
  Payment: CreditCard,
  Announcement: Megaphone,
  "General Updates": Info,
};

export default function Notifications() {
  const navigate = useNavigate();
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const counts = useMemo(() => ({
    All: notifications.length,
    Unread: notifications.filter((item) => !item.read).length,
    Read: notifications.filter((item) => item.read).length,
  }), [notifications]);
  const visible = notifications.filter((item) => filter === "All" || (filter === "Read") === item.read);

  const openNotification = (item) => {
    markRead(item.id);
    setSelected(item);
  };

  const goToNotification = (item) => {
    markRead(item.id);
    setSelected(null);
    if (item.path) navigate(item.path);
  };

  return (
    <main className="student-notifications-page">
      <section className="notifications-hero" aria-labelledby="notifications-heading">
        <span className="notifications-hero-icon"><Bell size={28} strokeWidth={1.8} /></span>
        <div className="notifications-hero-copy">
          <h1 id="notifications-heading">Notifications</h1>
          <p>Stay updated with exam reminders, results and important announcements.</p>
        </div>
      </section>

      <section className="notifications-controls" aria-label="Notification filters">
        <div className="notifications-tabs" role="tablist" aria-label="Filter notifications">
          {["All", "Unread", "Read"].map((name) => (
            <button key={name} type="button" role="tab" aria-selected={filter === name} className={filter === name ? "active" : ""} onClick={() => setFilter(name)}>
              {name} <span>{counts[name]}</span>
            </button>
          ))}
        </div>
        <button className="notifications-mark-all" type="button" onClick={markAllRead} disabled={!unreadCount}><Check size={17} /> Mark all as read</button>
      </section>

      <section className="notifications-list" aria-label={`${filter} notifications`}>
        {visible.length ? visible.map((item) => {
          const Icon = categoryIcons[item.category] || Info;
          return (
            <article key={item.id} className={`notification-card${item.read ? " is-read" : " is-unread"}`}>
              <button type="button" className="notification-card-open" onClick={() => openNotification(item)} aria-label={`Open ${item.title}`}>
                <span className="notification-icon"><Icon size={20} strokeWidth={1.9} /></span>
                <span className="notification-copy"><strong>{item.title}</strong><span>{item.text}</span></span>
                <span className="notification-category">{item.category}</span>
                <span className="notification-time"><Clock3 size={16} />{item.time}</span>
                <span className={`notification-status${item.read ? " read" : ""}`}><i />{item.read ? "Read" : "Unread"}</span>
                <ArrowRight className="notification-arrow" size={19} />
              </button>
            </article>
          );
        }) : <div className="notifications-empty"><Bell size={22} /><strong>No {filter.toLowerCase()} notifications</strong><span>New updates will appear here.</span></div>}
      </section>

      {selected && <div className="notification-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
        <section className="notification-modal" role="dialog" aria-modal="true" aria-labelledby="notification-detail-title">
          <button type="button" className="notification-modal-close" onClick={() => setSelected(null)} aria-label="Close details"><X size={19} /></button>
          <span className="notification-modal-icon">{React.createElement(categoryIcons[selected.category] || Info, { size: 22 })}</span>
          <span className="notification-category">{selected.category}</span>
          <h2 id="notification-detail-title">{selected.title}</h2>
          <p>{selected.text}</p>
          <div className="notification-detail-meta"><span><Clock3 size={16} />{selected.time}</span><span className="notification-status read"><i />Read</span></div>
          {selected.path && <button type="button" className="notification-detail-action" onClick={() => goToNotification(selected)}>Open related page <ArrowRight size={16} /></button>}
        </section>
      </div>}
    </main>
  );
}
