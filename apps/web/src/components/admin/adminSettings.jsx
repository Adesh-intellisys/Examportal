import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight, Bell, CheckCircle2, ChevronRight, CircleDot, ClipboardList, Clock,
  CreditCard, FileText, HelpCircle, Home, IndianRupee, LayoutGrid, LifeBuoy, LogOut,
  Menu, Moon, RefreshCw, Save, Search, Settings, ShieldCheck, Sparkles, Sun, Tag,
  Ticket, TrendingUp, Users, Wallet, XCircle,
} from "lucide-react";
import "../../styles/adminReports.css";
import "../../styles/adminSettings.css";

const settingSections = [
  { id: "general", icon: Settings, label: "General Settings", description: "Basic platform information", color: "#2563eb", color2: "#60a5fa" },
  { id: "exams", icon: FileText, label: "Exam Settings", description: "Exam and assessment defaults", color: "#059669", color2: "#34d399" },
  { id: "subscriptions", icon: CreditCard, label: "Subscription Settings", description: "Plans and renewals", color: "#7c3aed", color2: "#c084fc" },
  { id: "payments", icon: Wallet, label: "Payment Settings", description: "Currency and payment options", color: "#ea580c", color2: "#fbbf24" },
  { id: "notifications", icon: Bell, label: "Notification Settings", description: "Email and alert preferences", color: "#db2777", color2: "#f472b6" },
  { id: "security", icon: ShieldCheck, label: "Security Settings", description: "Access and account security", color: "#0891b2", color2: "#22d3ee" },
];

const initialValues = {
  platformName: "Examportal",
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

const SETTINGS_STORAGE_KEY = "examportal-admin-settings";

function readSavedValues() {
  try {
    const saved = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    return saved ? { ...initialValues, ...JSON.parse(saved) } : initialValues;
  } catch {
    return initialValues;
  }
}

const sectionFields = {
  general: [
    { key: "platformName", label: "Platform Name", type: "text" },
    { key: "websiteUrl", label: "Website URL", type: "url" },
    { key: "description", label: "Platform Description", type: "textarea" },
    { key: "supportEmail", label: "Support Email", type: "email", wide: true },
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
  { label: "Total Tickets", filter: "All statuses", value: 48, icon: Ticket, color: "#2563eb", color2: "#60a5fa" },
  { label: "Open", filter: "Open", value: 12, icon: CircleDot, color: "#059669", color2: "#34d399" },
  { label: "In Progress", filter: "In Progress", value: 15, icon: Clock, color: "#ea580c", color2: "#fbbf24" },
  { label: "Resolved", filter: "Resolved", value: 14, icon: CheckCircle2, color: "#7c3aed", color2: "#c084fc" },
  { label: "Closed", filter: "Closed", value: 7, icon: XCircle, color: "#475569", color2: "#94a3b8" },
];

// [label, icon, hash]
const navItems = [
  ["Dashboard", Home, "/admin/dashboard"],
  ["Users", Users, "/admin/users"],
  ["Exams", FileText, "/admin/exams"],
  ["Questions", LayoutGrid, "/admin/questions"],
  ["Subscriptions", CreditCard, "/admin/subscriptions"],
  ["Offer", Sparkles, "/admin/offer"],
  ["Orders & Payments", IndianRupee, "/admin/orders"],
  ["Coupons", Tag, "/admin/coupons"],
  ["Reports", TrendingUp, "/admin/reports"],
  ["Notifications", Bell, "/admin/notifications"],
];

const colorVars = (item) => ({ "--c1": item.color, "--c2": item.color2 });
const slug = (text) => text.toLowerCase().replace(" ", "-");

function readTheme() {
  try { return window.localStorage.getItem("admin-settings-theme") === "dark"; }
  catch { return false; }
}

function SettingField({ field, value, onChange }) {
  if (field.type === "toggle") {
    return (
      <label className={`setting-toggle-row ${field.key === "maintenanceMode" ? "compact" : ""}`}>
        <span className="setting-toggle-copy">
          <strong>{field.label}</strong>
          <small>{field.hint}</small>
        </span>
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} aria-label={field.label} />
        <span className="setting-switch" aria-hidden="true" />
      </label>
    );
  }

  const props = { id: field.key, value, onChange: (e) => onChange(e.target.value) };

  return (
    <div className={`setting-field ${field.wide || field.type === "textarea" ? "wide" : ""}`}>
      <label htmlFor={field.key}>{field.label}</label>
      {field.type === "textarea" ? <textarea {...props} rows={3} />
        : field.type === "select" ? <select {...props}>{field.options.map((o) => <option key={o}>{o}</option>)}</select>
        : <input {...props} type={field.type} />}
    </div>
  );
}

export default function AdminSettings({ initialTab = "settings" }) {
  const routerNavigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(readTheme);
  const [activeSection, setActiveSection] = useState("general");
  const [activeTab, setActiveTab] = useState(initialTab);
  const [values, setValues] = useState(readSavedValues);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [priorityFilter, setPriorityFilter] = useState("All priorities");
  const supportRef = useRef(null);

  const section = settingSections.find((s) => s.id === activeSection);
  const SectionIcon = section.icon;

  const filteredTickets = useMemo(() => {
    const query = search.trim().toLowerCase();
    return initialTickets.filter((t) =>
      (!query || [t.id, t.student, t.subject, t.category].some((x) => x.toLowerCase().includes(query))) &&
      (statusFilter === "All statuses" || t.status === statusFilter) &&
      (priorityFilter === "All priorities" || t.priority === priorityFilter)
    );
  }, [search, statusFilter, priorityFilter]);

  useEffect(() => {
    if (initialTab === "support") supportRef.current?.scrollIntoView({ block: "start", inline: "nearest" });
  }, [initialTab]);

  const updateValue = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setSaved(false);
    setSaveError("");
  };

  const saveSettings = () => {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(values));
      setSaved(true);
      setSaveError("");
    } catch {
      setSaved(false);
      setSaveError("Could not save settings in this browser. Check storage permissions and try again.");
    }
  };

  const selectTab = (tab) => {
    setActiveTab(tab);
    setMenuOpen(false);
    routerNavigate(tab === "support" ? "/admin/settings/support" : "/admin/settings");
    if (tab === "support") supportRef.current?.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleTheme = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    try { window.localStorage.setItem("admin-settings-theme", next ? "dark" : "light"); }
    catch { /* storage unavailable: theme lasts for this visit only */ }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All statuses");
    setPriorityFilter("All priorities");
  };

  const navigate = (hash) => {
    routerNavigate(hash);
    setMenuOpen(false);
  };

  return (
    <div className={`settings-shell ${isDarkMode ? "theme-dark" : ""}`}>
        <main className="settings-content">
          <div className="hero">
            <div className="hero-title">
              <div><p className="settings-eyebrow">ADMIN SETTINGS</p><h1>Settings &amp; Support</h1><p>Manage your platform and student support.</p></div>
            </div>
            <span className="hero-mark"><Settings size={28} /></span>
          </div>

          <div className="settings-tabs" role="tablist" aria-label="Settings and support">
            <button type="button" role="tab" aria-selected={activeTab === "settings"} onClick={() => selectTab("settings")}><Settings size={16} /> Settings</button>
            <button type="button" role="tab" aria-selected={activeTab === "support"} onClick={() => selectTab("support")}><LifeBuoy size={16} /> Support <b>12</b></button>
          </div>

          {activeTab === "settings" && <>
          <h2 className="settings-section-title">Settings sections</h2>
          <nav className="section-cards" aria-label="Settings sections">
            {settingSections.map((item) => {
              const Icon = item.icon;
              return (
                <button type="button" key={item.id} style={colorVars(item)}
                  className={`v-card ${activeSection === item.id ? "is-selected" : ""}`}
                  aria-current={activeSection === item.id ? "page" : undefined}
                  onClick={() => { setActiveSection(item.id); setSaved(false); }}>
                  <span className="s-icon"><Icon size={26} /></span>
                  <strong>{item.label}</strong>
                  <small>{item.description}</small>
                  <ChevronRight className="v-arrow" size={16} />
                </button>
              );
            })}
          </nav>

          <section className={`panel form-panel section-${activeSection}`} style={colorVars(section)}>
            <div className="panel-top">
              <div className="panel-title">
                <span className="s-icon small"><SectionIcon size={20} /></span>
                <div><h2>{section.label}</h2><p>{section.description}</p></div>
              </div>
              <button type="button" className="save-button" onClick={saveSettings}><Save size={16} /> Save Changes</button>
            </div>
            <div className="form-grid">
              {sectionFields[activeSection].map((field) => (
                <SettingField key={field.key} field={field} value={values[field.key]} onChange={(v) => updateValue(field.key, v)} />
              ))}
            </div>
            <div className="save-state" aria-live="polite">
              {saveError ? <span role="alert">{saveError}</span> : saved ? <span className="saved"><CheckCircle2 size={16} /> Changes saved on this device</span> : "Press Save Changes to apply your edits."}
            </div>
          </section>
          </>}

          {activeTab === "support" && <section className="support-section" ref={supportRef} aria-labelledby="support-title">
            <div className="support-heading">
              <div><h2 id="support-title">Support overview</h2><p>Select a card to filter the tickets by status.</p></div>
              <button type="button" className="pill-button" onClick={resetFilters}>View all <ArrowRight size={15} /></button>
            </div>

            <div className="stat-cards">
              {ticketStats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <button type="button" key={stat.label} style={colorVars(stat)}
                    className={`v-card stat-card ${statusFilter === stat.filter ? "is-selected" : ""}`}
                    aria-pressed={statusFilter === stat.filter}
                    onClick={() => setStatusFilter(stat.filter)}>
                    <span className="s-icon"><Icon size={26} /></span>
                    <span className="support-stat-copy">
                      <small>{stat.label}</small>
                      <b>{stat.value}</b>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="panel support-ticket-panel">
              <div className="panel-top">
                <div className="panel-title"><ClipboardList size={20} /><div><h2>Recent support tickets</h2><p>Review and follow up on student requests.</p></div></div>
                <span className="ticket-count">{filteredTickets.length} shown of 48</span>
              </div>
              <div className="ticket-filters">
                <label className="ticket-search">
                  <Search size={16} />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ticket, student or subject" aria-label="Search support tickets" />
                </label>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
                  {["All statuses", "Open", "In Progress", "Resolved", "Closed"].map((o) => <option key={o}>{o}</option>)}
                </select>
                <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} aria-label="Filter by priority">
                  {["All priorities", "High", "Medium", "Low"].map((o) => <option key={o}>{o}</option>)}
                </select>
                <button type="button" className="pill-button" onClick={resetFilters}><RefreshCw size={14} /> Reset</button>
              </div>
              <div className="table-scroll">
                <table>
                  <thead><tr>{["Ticket ID", "Student", "Category", "Subject", "Status", "Priority", "Date"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {filteredTickets.map((t) => (
                      <tr key={t.id}>
                        <td className="ticket-id">{t.id}</td>
                        <td>{t.student}</td>
                        <td>{t.category}</td>
                        <td>{t.subject}</td>
                        <td><span className={`badge status-${slug(t.status)}`}>{t.status}</span></td>
                        <td><span className={`badge priority-${slug(t.priority)}`}>{t.priority}</span></td>
                        <td>{t.date}</td>
                      </tr>
                    ))}
                    {filteredTickets.length === 0 && (
                      <tr><td className="empty-row" colSpan="7"><HelpCircle size={18} /> No tickets match your filters.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>}
        </main>
    </div>
  );
}
