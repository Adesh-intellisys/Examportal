import { useMemo, useRef, useState } from "react";
import "./AdminSettings.css";

const settingSections = [
  { id: "general", icon: "⚙", label: "General Settings", description: "Basic platform information" },
  { id: "exams", icon: "▤", label: "Exam Settings", description: "Exam and assessment defaults" },
  { id: "subscriptions", icon: "◇", label: "Subscription Settings", description: "Plans and renewals" },
  { id: "payments", icon: "▣", label: "Payment Settings", description: "Currency and payment options" },
  { id: "notifications", icon: "♧", label: "Notification Settings", description: "Email and alert preferences" },
  { id: "security", icon: "♙", label: "Security Settings", description: "Access and account security" },
];

const initialValues = {
  platformName: "Exam Hub",
  websiteUrl: "https://examhub.com",
  supportEmail: "support@examhub.com",
  description: "Your trusted learning platform for JEE, NEET, CET and more.",
  language: "English",
  timezone: "Asia/Kolkata",
  maintenanceMode: false,
  examDuration: "180",
  passingScore: "40",
  negativeMarking: true,
  trialPeriod: "7",
  autoRenew: true,
  defaultPlan: "Premium Annual",
  currency: "INR (₹)",
  paymentGateway: "Razorpay",
  refundsEnabled: true,
  emailNotifications: true,
  supportAlerts: true,
  weeklyReport: false,
  twoFactorAuth: true,
  sessionTimeout: "30",
  passwordExpiry: "90",
};

const sectionFields = {
  general: [
    { key: "platformName", label: "Platform Name", type: "text" },
    { key: "websiteUrl", label: "Website URL", type: "url" },
    { key: "supportEmail", label: "Support Email", type: "email" },
    { key: "description", label: "Platform Description", type: "textarea" },
    { key: "language", label: "Default Language", type: "select", options: ["English", "Hindi"] },
    { key: "timezone", label: "Timezone", type: "select", options: ["Asia/Kolkata", "UTC", "Asia/Dubai"] },
    { key: "maintenanceMode", label: "Maintenance Mode", type: "toggle", hint: "Temporarily restrict student access while making updates." },
  ],
  exams: [
    { key: "examDuration", label: "Default Exam Duration (minutes)", type: "number" },
    { key: "passingScore", label: "Passing Score (%)", type: "number" },
    { key: "negativeMarking", label: "Enable Negative Marking", type: "toggle", hint: "Apply configured negative marks to incorrect answers." },
  ],
  subscriptions: [
    { key: "trialPeriod", label: "Free Trial (days)", type: "number" },
    { key: "defaultPlan", label: "Default Subscription Plan", type: "text" },
    { key: "autoRenew", label: "Allow Automatic Renewal", type: "toggle", hint: "Let students automatically renew an active plan." },
  ],
  payments: [
    { key: "currency", label: "Display Currency", type: "select", options: ["INR (₹)", "USD ($)", "AED (د.إ)"] },
    { key: "paymentGateway", label: "Payment Gateway", type: "select", options: ["Razorpay", "Stripe", "PayPal"] },
    { key: "refundsEnabled", label: "Enable Refund Requests", type: "toggle", hint: "Allow students to submit refund requests from their account." },
  ],
  notifications: [
    { key: "supportEmail", label: "Notification Email", type: "email" },
    { key: "emailNotifications", label: "Email Notifications", type: "toggle", hint: "Send important account and platform updates by email." },
    { key: "supportAlerts", label: "New Support Ticket Alerts", type: "toggle", hint: "Notify admins when a student submits a support ticket." },
    { key: "weeklyReport", label: "Weekly Admin Summary", type: "toggle", hint: "Send a weekly activity report to the admin team." },
  ],
  security: [
    { key: "twoFactorAuth", label: "Two-Factor Authentication", type: "toggle", hint: "Require a second verification step for admin accounts." },
    { key: "sessionTimeout", label: "Session Timeout (minutes)", type: "number" },
    { key: "passwordExpiry", label: "Password Expiry (days)", type: "number" },
  ],
};

const initialTickets = [
  { id: "TKT-001", student: "Rohan Sharma", category: "Technical Issue", subject: "Unable to login to my account", status: "Open", priority: "High", date: "07 Oct 2026" },
  { id: "TKT-002", student: "Rani Sharma", category: "Subscription", subject: "Plan renewal not showing", status: "In Progress", priority: "Medium", date: "07 Oct 2026" },
  { id: "TKT-003", student: "Priya Sharma", category: "Course Related", subject: "Missing mock test access", status: "Resolved", priority: "Low", date: "06 Oct 2026" },
  { id: "TKT-004", student: "Diya Sharma", category: "Payment", subject: "Payment confirmation query", status: "Closed", priority: "High", date: "06 Oct 2026" },
];

const ticketStats = [
  { label: "Total Tickets", value: 48, tone: "blue", icon: "▤" },
  { label: "Open", value: 12, tone: "green", icon: "◷" },
  { label: "In Progress", value: 15, tone: "orange", icon: "↻" },
  { label: "Resolved", value: 14, tone: "purple", icon: "✓" },
  { label: "Closed", value: 7, tone: "slate", icon: "×" },
];

function SettingField({ field, value, onChange }) {
  if (field.type === "toggle") {
    return (
      <label className="setting-toggle-row">
        <span className="setting-toggle-copy">
          <strong>{field.label}</strong>
          <small>{field.hint}</small>
        </span>
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
          aria-label={field.label}
        />
        <span className="setting-switch" aria-hidden="true" />
      </label>
    );
  }

  const control = field.type === "textarea"
    ? <textarea id={field.key} value={value} onChange={(event) => onChange(event.target.value)} rows={3} />
    : field.type === "select"
      ? (
        <select id={field.key} value={value} onChange={(event) => onChange(event.target.value)}>
          {field.options.map((option) => <option key={option}>{option}</option>)}
        </select>
      )
      : <input id={field.key} type={field.type} value={value} onChange={(event) => onChange(event.target.value)} />;

  return (
    <div className={`setting-field${field.type === "textarea" ? " setting-field-wide" : ""}`}>
      <label htmlFor={field.key}>{field.label}</label>
      {control}
    </div>
  );
}

export default function AdminSettings({ initialTab = "settings" }) {
  const [activeSection, setActiveSection] = useState("general");
  const [activeTab, setActiveTab] = useState(initialTab);
  const [values, setValues] = useState(initialValues);
  const [saved, setSaved] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [priorityFilter, setPriorityFilter] = useState("All priorities");
  const supportRef = useRef(null);

  const selectedSection = settingSections.find((section) => section.id === activeSection);
  const filteredTickets = useMemo(() => {
    const query = search.trim().toLowerCase();
    return initialTickets.filter((ticket) => {
      const matchesSearch = !query ||
        [ticket.id, ticket.student, ticket.subject, ticket.category].some((item) => item.toLowerCase().includes(query));
      const matchesStatus = statusFilter === "All statuses" || ticket.status === statusFilter;
      const matchesPriority = priorityFilter === "All priorities" || ticket.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [priorityFilter, search, statusFilter]);

  const updateValue = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };

  const selectTab = (tab) => {
    setActiveTab(tab);
    if (tab === "support") {
      supportRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All statuses");
    setPriorityFilter("All priorities");
  };

  return (
    <div className="admin-settings">
      <section className="settings-page-heading">
        <div>
          <div className="eyebrow">PLATFORM ADMINISTRATION</div>
          <h1><span className="settings-title-icon" aria-hidden="true">⚙</span>Settings &amp; Support</h1>
          <p>Manage your platform preferences and student support from one place.</p>
        </div>
        <div className="settings-session"><span /> All systems operational</div>
      </section>

      <div className="settings-tabs" role="tablist" aria-label="Settings and support">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "settings"}
          className={activeTab === "settings" ? "settings-tab settings-tab-active" : "settings-tab"}
          onClick={() => selectTab("settings")}
        >
          <span>⚙</span> Settings
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "support"}
          className={activeTab === "support" ? "settings-tab settings-tab-active" : "settings-tab"}
          onClick={() => selectTab("support")}
        >
          <span>◉</span> Support
          <b className="settings-tab-count">12</b>
        </button>
      </div>

      <section className="settings-layout" aria-label="Platform settings">
        <aside className="settings-section-card">
          <div className="settings-section-card-heading">
            <h2>Settings</h2>
            <span>6 sections</span>
          </div>
          <nav className="settings-section-nav" aria-label="Settings sections">
            {settingSections.map((section) => (
              <button
                type="button"
                key={section.id}
                className={activeSection === section.id ? "settings-section-link is-selected" : "settings-section-link"}
                onClick={() => { setActiveSection(section.id); setSaved(false); }}
                aria-current={activeSection === section.id ? "page" : undefined}
              >
                <span className="settings-section-icon">{section.icon}</span>
                <span className="settings-section-link-copy">
                  <strong>{section.label}</strong>
                  <small>{section.description}</small>
                </span>
                <span className="settings-section-chevron">›</span>
              </button>
            ))}
          </nav>
          <div className="settings-help-card">
            <span className="settings-help-icon">?</span>
            <div><strong>Need a hand?</strong><small>Our support team is ready to help.</small></div>
            <span className="settings-help-arrow">↗</span>
          </div>
        </aside>

        <section className="settings-form-card">
          <div className="settings-card-heading">
            <div>
              <span className="settings-card-kicker">CONFIGURATION</span>
              <h2>{selectedSection.label}</h2>
              <p>{selectedSection.description}. Changes apply across the admin platform.</p>
            </div>
            <span className="settings-edit-badge"><span /> Editable</span>
          </div>

          <div className="settings-form-grid">
            {sectionFields[activeSection].map((field) => (
              <SettingField
                key={field.key}
                field={field}
                value={values[field.key]}
                onChange={(value) => updateValue(field.key, value)}
              />
            ))}
          </div>

          <div className="settings-save-bar">
            <div className="settings-save-copy">
              {saved ? <span className="settings-saved-state"><span>✓</span> Changes saved</span> : <span>Last updated just now</span>}
            </div>
            <button type="button" className="settings-save-button" onClick={() => setSaved(true)}>
              <span>✓</span> Save Changes
            </button>
          </div>
        </section>
      </section>

      <section className="support-section" ref={supportRef} aria-labelledby="support-section-title">
        <div className="support-section-heading">
          <div>
            <span className="settings-card-kicker">STUDENT CARE</span>
            <h2 id="support-section-title">Support overview</h2>
            <p>Track and manage student support requests.</p>
          </div>
          <button type="button" className="support-view-all" onClick={() => selectTab("support")}>View support <span>→</span></button>
        </div>

        <div className="support-stats-grid">
          {ticketStats.map((stat) => (
            <article key={stat.label} className={`support-stat-card support-stat-${stat.tone}`}>
              <div className="support-stat-top">
                <span>{stat.label}</span>
                <i>{stat.icon}</i>
              </div>
              <strong>{stat.value}</strong>
              <small>{stat.label === "Total Tickets" ? "Across all categories" : `${stat.value} tickets ${stat.label.toLowerCase()}`}</small>
            </article>
          ))}
        </div>

        <div className="support-ticket-panel">
          <div className="support-ticket-heading">
            <div>
              <h3>Recent support tickets</h3>
              <p>Review and follow up on student requests.</p>
            </div>
            <span className="support-ticket-total">{filteredTickets.length} shown <i>of 48</i></span>
          </div>
          <div className="support-ticket-filters">
            <label className="support-ticket-search">
              <span aria-hidden="true">⌕</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search ticket, student or subject" aria-label="Search support tickets" />
            </label>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter tickets by status">
              <option>All statuses</option>
              <option>Open</option>
              <option>In Progress</option>
              <option>Resolved</option>
              <option>Closed</option>
            </select>
            <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} aria-label="Filter tickets by priority">
              <option>All priorities</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
            <button type="button" className="support-reset-button" onClick={resetFilters}>Reset</button>
          </div>
          <div className="support-table-scroll">
            <table className="support-table">
              <thead>
                <tr>
                  <th>Ticket ID</th><th>Student</th><th>Category</th><th>Subject</th><th>Status</th><th>Priority</th><th>Current Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td className="support-ticket-id">{ticket.id}</td>
                    <td>{ticket.student}</td>
                    <td>{ticket.category}</td>
                    <td>{ticket.subject}</td>
                    <td><span className={`ticket-status ticket-status-${ticket.status.toLowerCase().replace(" ", "-")}`}>{ticket.status}</span></td>
                    <td><span className={`ticket-priority ticket-priority-${ticket.priority.toLowerCase()}`}>{ticket.priority}</span></td>
                    <td>{ticket.date}</td>
                  </tr>
                ))}
                {filteredTickets.length === 0 && (
                  <tr><td className="support-empty-row" colSpan="7">No tickets match your filters. Try a different search or reset your filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="support-table-footer">
            Showing {filteredTickets.length ? 1 : 0}–{filteredTickets.length} of {filteredTickets.length} matching tickets
            <button type="button" disabled aria-label="Next support tickets">›</button>
          </div>
        </div>
      </section>
    </div>
  );
}
