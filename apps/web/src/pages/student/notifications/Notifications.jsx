import React from "react";
import { sampleNotifications } from "../../../utils/studentNavigation";
import "../../../styles/notifications.css";

export default function Notifications() {
  return <main className="notifications-page"><header><span>UPDATES</span><h1>Notifications</h1><p>Demo updates for your exams and account.</p></header>{sampleNotifications.map((note, index) => <article className="notification-card" key={note.id}><span className={`notification-icon color-${index}`}>{note.icon}</span><div><strong>{note.title}</strong><p>{note.text}</p><small>{note.time}</small></div><i /></article>)}</main>;
}
