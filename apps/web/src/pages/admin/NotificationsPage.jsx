import React, { useMemo, useState } from "react";
import Sidebar from "../../components/layout/Sidebar.jsx";
import "../../styles/notifications.css";

const starter = [
  { id: 1, title: "JEE Advanced 2026 Registration Open", message: "Get ready for JEE Advanced 2026. Registrations are now open.", audience: "JEE Students", when: "Oct 5, 2026 · 10:30 AM", status: "Sent", createdBy: "Admin" },
  { id: 2, title: "NEET Advanced 2026 Registration Open", message: "NEET application dates and registration guidance are now available.", audience: "NEET Students", when: "Oct 5, 2026 · 10:30 AM", status: "Sent", createdBy: "Admin" },
  { id: 3, title: "CET Advanced 2026 Registration Open", message: "Review the latest CET registration information and key dates.", audience: "CET Students", when: "Oct 5, 2026 · 10:30 AM", status: "Sent", createdBy: "Admin" },
  { id: 4, title: "JEE Advanced Mock Test Released", message: "A new full length JEE Advanced mock test is ready to attempt.", audience: "JEE Students", when: "Oct 6, 2026 · 9:00 AM", status: "Sent", createdBy: "Admin" },
  { id: 5, title: "NEET Biology Revision Plan", message: "Use this week's focused plan to revise high priority Biology topics.", audience: "NEET Students", when: "Oct 6, 2026 · 11:00 AM", status: "Sent", createdBy: "Admin" },
  { id: 6, title: "FMGE 2026 Practice Set Available", message: "Practice the latest FMGE questions in your student dashboard.", audience: "FMGE Students", when: "Oct 7, 2026 · 10:30 AM", status: "Sent", createdBy: "Admin" },
  { id: 7, title: "JEE Mathematics Live Revision", message: "Join the live session covering calculus and problem solving.", audience: "JEE Students", when: "Oct 7, 2026 · 2:00 PM", status: "Sent", createdBy: "Admin" },
  { id: 8, title: "NEET Mock Test Schedule", message: "Your next full length mock test is scheduled for this weekend.", audience: "NEET Students", when: "Oct 8, 2026 · 9:00 AM", status: "Scheduled", createdBy: "Admin" },
  { id: 9, title: "CET Physics Formula Sheet", message: "Download the updated Physics formula sheet before your next test.", audience: "CET Students", when: "Oct 8, 2026 · 12:30 PM", status: "Sent", createdBy: "Admin" },
  { id: 10, title: "October Study Plan", message: "Your personalized study plan for October is ready in your dashboard.", audience: "All Students", when: "Oct 3, 2026 · 8:00 AM", status: "Sent", createdBy: "Admin" },
  { id: 11, title: "FMGE Exam Preparation Webinar", message: "Save your place for the upcoming exam strategy webinar.", audience: "FMGE Students", when: "Oct 11, 2026 · 4:00 PM", status: "Scheduled", createdBy: "Admin" },
  { id: 12, title: "JEE Chemistry Chapter Test", message: "A new chapter test on organic chemistry is ready for practice.", audience: "JEE Students", when: "Oct 9, 2026 · 10:00 AM", status: "Sent", createdBy: "Admin" },
  { id: 13, title: "NEET Previous Year Questions", message: "Review a curated set of previous year questions this week.", audience: "NEET Students", when: "Oct 10, 2026 · 1:00 PM", status: "Draft", createdBy: "Admin" },
  { id: 14, title: "CET Exam Day Checklist", message: "Check your documents and exam day instructions before you leave.", audience: "CET Students", when: "Oct 12, 2026 · 7:00 AM", status: "Draft", createdBy: "Admin" },
  { id: 15, title: "New FMGE Practice Questions", message: "A fresh set of practice questions has been added to your dashboard.", audience: "FMGE Students", when: "Oct 10, 2026 · 12:00 PM", status: "Draft", createdBy: "Admin" },
];
const audiences = ["All Audiences", "All Students", "JEE Students", "NEET Students", "CET Students", "FMGE Students"];
const statuses = ["All statuses", "Sent", "Scheduled", "Draft"];

const formatScheduledTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true,
  }).format(date);
};

const toDateTimeLocalValue = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
};

function Icon({ name, size = 18 }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  const paths = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></>,
    plus: <path d="M12 5v14m-7-7h14"/>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
    edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/></>,
    more: <><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></>,
    close: <path d="m18 6-12 12M6 6l12 12"/>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

export default function NotificationsPage() {
  const [items, setItems] = useState(starter);
  const [query, setQuery] = useState("");
  const [audience, setAudience] = useState("All Audiences");
  const [status, setStatus] = useState("All statuses");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ title: "", message: "", audience: "All Students", when: "", whenInput: "", status: "Draft" });
  const [formError, setFormError] = useState("");
  const filtered = useMemo(() => items.filter((item) => (audience === "All Audiences" || item.audience === audience) && (status === "All statuses" || item.status === status) && `${item.title} ${item.message} ${item.audience}`.toLowerCase().includes(query.toLowerCase())), [items, query, audience, status]);
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visibleItems = filtered.slice((page - 1) * pageSize, page * pageSize);
  React.useEffect(() => setPage(1), [query, audience, status]);
  React.useEffect(() => setPage((current) => Math.min(current, pageCount)), [pageCount]);
  const counts = { total: items.length, sent: items.filter((x) => x.status === "Sent").length, scheduled: items.filter((x) => x.status === "Scheduled").length, drafts: items.filter((x) => x.status === "Draft").length };
  const openForm = (item = null) => { setEditing(item); setForm(item ? { ...item, whenInput: toDateTimeLocalValue(item.whenInput || (item.status === "Scheduled" ? item.when : "")) } : { title: "", message: "", audience: "All Students", when: "", whenInput: "", status: "Draft" }); setFormError(""); setModal(true); };
  const save = (nextStatus) => {
    if (!form.title.trim() || !form.message.trim()) { setFormError("Add a title and message to continue."); return; }
    if (nextStatus === "Scheduled" && !form.whenInput) { setFormError("Choose a date and time, then select Schedule."); document.getElementById("notification-send-time")?.focus(); return; }
    const selectedTime = form.whenInput ? new Date(form.whenInput) : null;
    if (nextStatus === "Scheduled" && selectedTime.getTime() <= Date.now()) { setFormError("Choose a future date and time to schedule this notification."); document.getElementById("notification-send-time")?.focus(); return; }
    const item = { ...form, status: nextStatus, when: nextStatus === "Sent" ? "Just now" : nextStatus === "Scheduled" ? formatScheduledTime(selectedTime) : "Draft", createdBy: "Admin" };
    setItems((current) => editing ? current.map((x) => x.id === editing.id ? { ...item, id: editing.id } : x) : [{ ...item, id: Date.now() }, ...current]);
    setModal(false); setNotice(nextStatus === "Sent" ? "Notification sent" : nextStatus === "Scheduled" ? "Notification scheduled" : "Draft saved");
    window.setTimeout(() => setNotice(""), 2400);
  };
  const quickAction = (item, action) => {
    if (action === "view") return setViewing(item);
    if (action === "edit") return openForm(item);
    if (action === "delete") { setDeleteCandidate(item); return; }
    setItems((current) => current.map((x) => x.id === item.id ? { ...x, status: action, when: action === "Sent" ? "Just now" : x.when } : x));
    setNotice(action === "Sent" ? "Notification sent" : "Notification updated"); window.setTimeout(() => setNotice(""), 2400);
  };
  const confirmDelete = () => {
    if (!deleteCandidate) return;
    setItems((current) => current.filter((item) => item.id !== deleteCandidate.id));
    setDeleteCandidate(null);
    setNotice("Notification deleted");
    window.setTimeout(() => setNotice(""), 2400);
  };
  const runRowAction = (item, action) => quickAction(item, action);
  return <main className="notifications-page">
    <Sidebar activePage="Notifications" />
    <header className="n-topbar"><a className="n-brand" href="/"><span className="n-logo">E</span><span>EXAM<span>HUB</span><small>ADMIN WORKSPACE</small></span></a><label className="n-global-search"><Icon name="search" size={17}/><input aria-label="Search notifications" placeholder="Search notifications..." value={query} onChange={(e) => setQuery(e.target.value)}/></label><span className="n-avatar">A</span></header>
    <div className="n-content"><div className="n-heading"><div><div className="n-breadcrumb">ADMIN PANEL <span>/</span> COMMUNICATION</div><h1>Notifications</h1><p>Create, send and manage notifications for your students.</p></div><button className="n-button n-primary" onClick={() => openForm()}><Icon name="plus" size={17}/>Create notification</button></div>
      <section className="n-stats" aria-label="Filter notifications by status"><button type="button" className={`n-stat${status === "All statuses" ? " n-selected" : ""}`} aria-pressed={status === "All statuses"} onClick={() => setStatus("All statuses")}><span className="n-stat-icon n-purple"><Icon name="bell" size={22}/></span><div><small>Total notifications</small><strong>{counts.total}</strong></div><i>01</i></button><button type="button" className={`n-stat${status === "Sent" ? " n-selected" : ""}`} aria-pressed={status === "Sent"} onClick={() => setStatus("Sent")}><span className="n-stat-icon n-blue"><Icon name="send" size={22}/></span><div><small>Sent</small><strong>{counts.sent}</strong></div><i>02</i></button><button type="button" className={`n-stat${status === "Scheduled" ? " n-selected" : ""}`} aria-pressed={status === "Scheduled"} onClick={() => setStatus("Scheduled")}><span className="n-stat-icon n-orange"><Icon name="clock" size={22}/></span><div><small>Scheduled</small><strong>{counts.scheduled}</strong></div><i>03</i></button><button type="button" className={`n-stat${status === "Draft" ? " n-selected" : ""}`} aria-pressed={status === "Draft"} onClick={() => setStatus("Draft")}><span className="n-stat-icon n-green"><Icon name="file" size={22}/></span><div><small>Drafts</small><strong>{counts.drafts}</strong></div><i>04</i></button></section>
      <section className="n-panel"><div className="n-panel-heading"><div><h2>Notification history</h2><p>Track announcements sent to your student audiences.</p></div><span className="n-total">{filtered.length} notifications</span></div><div className={`n-toolbar${filtersOpen ? " n-toolbar-open" : ""}`}><label className="n-search"><Icon name="search" size={18}/><input placeholder="Search notifications..." aria-label="Search notifications" value={query} onChange={(e) => setQuery(e.target.value)}/><button className="n-clear-search" aria-label="Clear search" onClick={() => setQuery("")} hidden={!query}>×</button></label><button className="n-filter-toggle" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}>Filters <span>{(audience !== "All Audiences" ? 1 : 0) + (status !== "All statuses" ? 1 : 0) || ""}</span></button><label className="n-filter-select"><span className="sr-only">Audience</span><select value={audience} onChange={(e) => setAudience(e.target.value)}>{audiences.map((x) => <option key={x}>{x}</option>)}</select></label><label className="n-filter-select"><span className="sr-only">Status</span><select value={status} onChange={(e) => setStatus(e.target.value)}>{statuses.map((x) => <option key={x}>{x}</option>)}</select></label>{(audience !== "All Audiences" || status !== "All statuses") && <button className="n-reset-filters" onClick={() => { setAudience("All Audiences"); setStatus("All statuses"); }}>Clear filters</button>}</div>
        <div className="n-table-wrap"><table className="n-table"><thead><tr><th>#</th><th>Notification</th><th>Audience</th><th>Scheduled on</th><th>Status</th><th>Created by</th><th>Actions</th></tr></thead><tbody>{visibleItems.map((item, index) => <tr key={item.id}><td className="n-index">{String((page - 1) * pageSize + index + 1).padStart(2, "0")}</td><td><strong className="n-title">{item.title}</strong><span className="n-message">{item.message}</span></td><td><span className="n-audience">{item.audience}</span></td><td className="n-when">{item.when}</td><td><span className={`n-status n-${item.status.toLowerCase()}`}><i/>{item.status}</span></td><td>{item.createdBy}</td><td><div className="n-row-actions"><button type="button" className="n-row-action n-view-action" aria-label={`View ${item.title}`} title="View notification" onClick={() => runRowAction(item,"view")}><Icon name="eye" size={17}/></button><button type="button" className="n-row-action n-edit-action" aria-label={`Edit ${item.title}`} title="Edit notification" onClick={() => runRowAction(item,"edit")}><Icon name="edit" size={17}/></button><button type="button" className="n-row-action n-delete-action" aria-label={`Delete ${item.title}`} title="Delete notification" onClick={() => runRowAction(item,"delete")}><Icon name="trash" size={17}/></button></div></td></tr>)}{filtered.length === 0 && <tr><td className="n-empty" colSpan="7"><strong>No notifications found</strong><span>Try changing your search or filters.</span></td></tr>}</tbody></table></div><footer className="n-table-footer"><span>Showing <strong>{filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)}</strong> of <strong>{filtered.length}</strong></span><div className="n-pagination"><button disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</button>{Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => <button key={number} aria-current={number === page ? "page" : undefined} className={number === page ? "n-page-current" : ""} onClick={() => setPage(number)}>{number}</button>)}<button disabled={page === pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>Next <span aria-hidden="true">›</span></button></div></footer></section>
      <footer className="n-page-footer">Exam Hub <span>·</span> Admin communication center</footer></div>
    {viewing && <div className="n-overlay" onMouseDown={(event) => event.target === event.currentTarget && setViewing(null)}><section className="n-modal n-view-modal" role="dialog" aria-modal="true" aria-labelledby="n-view-title"><header className="n-modal-header"><div><small>NOTIFICATION DETAILS</small><h2 id="n-view-title">Notification preview</h2></div><button className="n-close" type="button" aria-label="Close notification preview" onClick={() => setViewing(null)}><Icon name="close"/></button></header><div className="n-view-content"><h3 className="n-view-subject">{viewing.title}</h3><p className="n-view-message">{viewing.message}</p><dl className="n-view-meta"><div><dt>Audience</dt><dd>{viewing.audience}</dd></div><div><dt>Send time</dt><dd>{viewing.when || "Not scheduled"}</dd></div><div><dt>Status</dt><dd><span className={`n-status n-${viewing.status.toLowerCase()}`}><i/>{viewing.status}</span></dd></div><div><dt>Created by</dt><dd>{viewing.createdBy || "Admin"}</dd></div></dl></div><footer className="n-editor-actions n-view-actions"><button className="n-button n-secondary" type="button" onClick={() => setViewing(null)}>Close</button><button className="n-button n-primary" type="button" onClick={() => { const item = viewing; setViewing(null); openForm(item); }}>Edit notification</button></footer></section></div>}
    {modal && <div className="n-overlay" onMouseDown={(e) => e.target === e.currentTarget && setModal(false)}><section className="n-modal" role="dialog" aria-modal="true" aria-labelledby="n-modal-title" aria-describedby="n-modal-description"><header className="n-modal-header"><div><small>NOTIFICATION EDITOR</small><h2 id="n-modal-title">{editing ? "Edit notification" : "Create notification"}</h2><p id="n-modal-description">Choose an audience, write your update, and send it now or schedule it for later.</p></div><button className="n-close" type="button" aria-label="Close notification editor" onClick={() => setModal(false)}><Icon name="close"/></button></header><form className="n-editor-form" onSubmit={(e) => { e.preventDefault(); save("Sent"); }}><label className="n-editor-field"><span className="n-editor-label">Title</span><input autoFocus maxLength={100} value={form.title} onChange={(e) => { setForm({ ...form, title: e.target.value }); setFormError(""); }} placeholder="e.g. JEE registration is open" aria-describedby="n-title-count"/><small id="n-title-count" className="n-field-hint">{form.title.length}/100 characters</small></label><label className="n-editor-field"><span className="n-editor-label">Message</span><textarea rows="4" maxLength={500} value={form.message} onChange={(e) => { setForm({ ...form, message: e.target.value }); setFormError(""); }} placeholder="Write a clear, helpful message for your students..." aria-describedby="n-message-count"/><small id="n-message-count" className="n-field-hint">{form.message.length}/500 characters</small></label><div className="n-form-grid"><label className="n-editor-field"><span className="n-editor-label">Audience</span><select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>{audiences.slice(1).map((x) => <option key={x}>{x}</option>)}</select></label><label className="n-editor-field"><span className="n-editor-label">Send time</span><span className="n-optional">Optional</span><input id="notification-send-time" type="datetime-local" min={new Date(Date.now() + 60000).toISOString().slice(0, 16)} value={form.whenInput || ""} onChange={(e) => { setForm({ ...form, whenInput: e.target.value }); setFormError(""); }}/></label></div>{formError && <p className="n-form-error" role="alert">{formError}</p>}<footer className="n-editor-actions"><button className="n-button n-secondary" type="button" onClick={() => setModal(false)}>Cancel</button><button className="n-button n-secondary" type="button" onClick={() => save("Draft")}>Save draft</button><button className="n-button n-secondary" type="button" onClick={() => save("Scheduled")}>Schedule</button><button className="n-button n-primary" type="submit">Send now</button></footer></form></section></div>}
    {deleteCandidate && <div className="n-overlay n-confirm-overlay" onMouseDown={(event) => event.target === event.currentTarget && setDeleteCandidate(null)}><section className="n-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="n-delete-title" aria-describedby="n-delete-description"><span className="n-confirm-icon" aria-hidden="true">!</span><div className="n-confirm-copy"><h2 id="n-delete-title">Delete notification?</h2><p id="n-delete-description">“{deleteCandidate.title}” will be removed from your notification history. This action can’t be undone.</p></div><footer><button className="n-button n-secondary" onClick={() => setDeleteCandidate(null)}>Cancel</button><button className="n-button n-danger-button" onClick={confirmDelete}>Delete notification</button></footer></section></div>}
    {notice && <div className="n-toast"><span>✓</span>{notice}</div>}
  </main>;
}
