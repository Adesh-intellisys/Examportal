import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight, ArrowUpRight, BarChart3, Bell, Calendar, CheckCircle2, ChevronDown,
  Clock, CreditCard, Download, FileText, Filter, Home, IndianRupee, LayoutGrid,
  LogOut, Menu, MoreVertical, Search, Settings, Sparkles, Tag, TrendingUp, Trophy,
  Zap, UserCheck, UserPlus, Users,
} from "lucide-react";
import "../../styles/AdminReports.css";

const card = (title, value, note, icon, color, color2) => ({ title, value, note, icon, color, color2 });

const groups = [
  { id: "users", title: "User Reports", icon: Users, color: "#2563eb", color2: "#60a5fa",
    text: "Understand your growing learner community",
    recent: "Recent users", records: "User records", columns: ["User", "Email", "Exam", "Status"],
    cards: [
      card("Total Users", "2,540", "All registered users", Users, "#2563eb", "#60a5fa"),
      card("New Users", "500+", "Registered in last 30 days", UserPlus, "#059669", "#34d399"),
      card("Active Users", "1,259", "Logged in last 30 days", UserCheck, "#7c3aed", "#c084fc"),
      card("Exam Wise Users", "1,359", "Users who took last exam", FileText, "#ea580c", "#fbbf24"),
    ] },
  { id: "subscriptions", title: "Subscription Reports", icon: CreditCard, color: "#7c3aed", color2: "#c084fc",
    text: "Monitor plans, renewals and active members",
    recent: "Recent subscriptions", records: "Subscription records", columns: ["Plan", "User", "Start date", "Status"],
    cards: [
      card("Total Subscriptions", "3,560", "All subscriptions", CreditCard, "#7c3aed", "#c084fc"),
      card("JEE Subscription", "1,280", "JEE plan users", LayoutGrid, "#059669", "#34d399"),
      card("NEET Subscription", "980", "NEET plan users", LayoutGrid, "#2563eb", "#60a5fa"),
      card("CET Subscription", "620", "CET plan users", LayoutGrid, "#0891b2", "#22d3ee"),
      card("Active Subscription", "2,980", "Currently active", CheckCircle2, "#db2777", "#f472b6"),
      card("Expired Subscription", "580", "Expired plans", Clock, "#ea580c", "#fbbf24"),
    ] },
  { id: "revenue", title: "Revenue Reports", icon: IndianRupee, color: "#059669", color2: "#34d399",
    text: "Keep track of your platform performance",
    recent: "Recent transactions", records: "Recent transactions", columns: ["Transaction", "User", "Date", "Amount"],
    cards: [
      card("Total Revenue", "₹4,85,000", "All time revenue", IndianRupee, "#2563eb", "#60a5fa"),
      card("JEE Revenue", "₹1,92,000", "JEE plan revenue", IndianRupee, "#059669", "#34d399"),
      card("NEET Revenue", "₹1,46,000", "NEET plan revenue", IndianRupee, "#9333ea", "#d8b4fe"),
      card("CET Revenue", "₹98,000", "CET plan revenue", IndianRupee, "#ea580c", "#fbbf24"),
      card("Daily Revenue", "₹28,500", "Today's revenue", IndianRupee, "#7c3aed", "#a78bfa"),
      card("Monthly Revenue", "₹3,12,000", "This month's revenue", IndianRupee, "#0891b2", "#22d3ee"),
      card("Yearly Revenue", "₹28,76,000", "This year's revenue", IndianRupee, "#16a34a", "#a3e635"),
    ] },
];

const dateRanges = ["Last 1 day", "Last 1 week", "Last 1 month", "Last 30 days", "Last 3 months", "Last 6 months", "Last 1 year"];
const chartDataByRange = {
  "Last 1 day": { labels: ["6a", "9a", "12p", "3p", "6p", "9p"], bars: [[24, 18], [38, 29], [58, 46], [72, 61], [88, 72], [49, 38]], total: "126", categories: [42, 28, 18, 12] },
  "Last 1 week": { labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], bars: [[48, 37], [62, 52], [76, 66], [82, 71], [94, 84], [104, 96], [115, 110]], total: "1,940", categories: [36, 29, 21, 14] },
  "Last 1 month": { labels: ["Week 1", "Week 2", "Week 3", "Week 4"], bars: [[52, 39], [76, 63], [91, 78], [112, 96]], total: "8,240", categories: [35, 30, 20, 15] },
  "Last 30 days": { labels: ["1-6", "7-12", "13-18", "19-24", "25-30"], bars: [[42, 33], [67, 54], [84, 71], [105, 89], [116, 98]], total: "8,240", categories: [35, 30, 20, 15] },
  "Last 3 months": { labels: ["Sep", "Oct", "Nov"], bars: [[67, 54], [91, 76], [116, 98]], total: "22,460", categories: [34, 31, 20, 15] },
  "Last 6 months": { labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], bars: [[50, 42], [63, 52], [76, 64], [88, 74], [102, 86], [116, 98]], total: "41,820", categories: [33, 31, 21, 15] },
  "Last 1 year": { labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], bars: [[40, 32], [48, 39], [56, 45], [64, 51], [70, 59], [78, 64], [83, 72], [91, 78], [98, 82], [105, 88], [112, 95], [120, 102]], total: "82,560", categories: [32, 31, 22, 15] },
};
const sparklinePaths = {
  "Last 1 day": "M0 34 C20 31 27 37 43 28 S68 30 86 20 S112 25 130 15 S157 18 180 6",
  "Last 1 week": "M0 34 C20 26 25 40 43 29 S70 31 86 22 S111 32 130 14 S155 22 180 4",
  "Last 1 month": "M0 37 C20 35 27 25 43 28 S66 20 86 25 S110 10 130 17 S158 12 180 3",
  "Last 30 days": "M0 34 C20 26 25 40 43 29 S70 31 86 22 S111 32 130 14 S155 22 180 4",
  "Last 3 months": "M0 38 C22 35 28 30 45 31 S70 26 88 23 S112 20 132 14 S158 9 180 3",
  "Last 6 months": "M0 39 C20 37 26 30 44 33 S69 27 87 25 S112 18 130 20 S158 7 180 3",
  "Last 1 year": "M0 40 C18 37 25 34 42 35 S67 28 85 30 S110 20 130 18 S158 11 180 3",
};
const rowSamples = {
  users: [["Aarav Sharma", "aarav.sharma@email.com", "JEE Main", "Active"], ["Ananya Patel", "ananya.patel@email.com", "NEET UG", "Active"], ["Vihaan Kumar", "vihaan.k@email.com", "CET", "New"], ["Diya Shah", "diya.shah@email.com", "JEE Advanced", "Active"]],
  subscriptions: [["JEE Pro · 12 months", "Aarav Sharma", "12 Jan 2026", "Active"], ["NEET Plus · 6 months", "Ananya Patel", "04 Feb 2026", "Active"], ["CET Starter · 3 months", "Vihaan Kumar", "19 Feb 2026", "Expiring soon"], ["JEE Pro · 12 months", "Diya Shah", "28 Jan 2026", "Active"]],
  revenue: [["JEE Pro subscription", "Aarav Sharma", "04 Nov 2026", "₹ 4,999"], ["NEET Plus subscription", "Ananya Patel", "03 Nov 2026", "₹ 3,499"], ["CET Starter subscription", "Vihaan Kumar", "02 Nov 2026", "₹ 1,999"], ["JEE Pro subscription", "Diya Shah", "01 Nov 2026", "₹ 4,999"]],
};

const summaries = [
  card("Total Users", "12,850", "+12%", Users, "#6d28d9", "#a78bfa"),
  card("Exam Attempts", "8,240", "+18%", FileText, "#1d4ed8", "#38bdf8"),
  card("Successful Attempts", "6,730", "+15%", CheckCircle2, "#047857", "#34d399"),
  card("Total Revenue", "₹4,85,000", "+20%", IndianRupee, "#c2410c", "#fbbf24"),
];
const summaryTargets = ["users", "subscriptions", "subscriptions", "revenue"];
const categoryNames = ["Competitive Exams", "Government Jobs", "School Exams", "Other Exams"];
const categoryColors = ["#7c3aed", "#3b82f6", "#f59e0b", "#10b981"];
const topExams = [["NEET Mock Test", "2,540", "92%"], ["JEE Main Practice", "2,120", "90%"], ["SSC CGL Test", "1,850", "87%"], ["Bank PO Mock", "1,730", "85%"]];
const activities = [
  card("New user registered", "", "Rahul Sharma · 2 min ago", Users, "#2563eb", "#60a5fa"),
  card("Exam completed", "", "NEET Mock Test · 5 min ago", CheckCircle2, "#059669", "#34d399"),
  card("New subscription", "", "Premium Plan · 10 min ago", CreditCard, "#7c3aed", "#c084fc"),
];

// [label, icon, hash, section used for the active highlight]
const navItems = [
  ["Dashboard", Home, "/admin/reports", null],
  ["Users", Users, "/admin/users", "users"],
  ["Exams", FileText, "/admin/exams", null],
  ["Questions", LayoutGrid, "/admin/questions", null],
  ["Subscriptions", CreditCard, "/admin/subscriptions", "subscriptions"],
  ["Offer", Sparkles, "/admin/offer", null],
  ["Orders & Payments", IndianRupee, "/admin/revenue", "revenue"],
  ["Coupons", Tag, "/admin/coupons", null],
  ["Reports", TrendingUp, "/admin/reports", ""],
  ["Notifications", Bell, "/admin/notifications", null],
  ["Settings & Support", Settings, "/admin/settings", null],
  ["Logout", LogOut, "/", null],
];

const colorVars = (item) => ({ "--c1": item.color, "--c2": item.color2 });

function readRoute() {
  const [, section, report] = window.location.hash.replace(/^#\/?/, "").split("/");
  return { section: groups.some((g) => g.id === section) ? section : "", report: report ? decodeURIComponent(report) : "" };
}

function Icon3D({ icon: Icon, size = 24, small = false }) {
  return <span className={`icon-3d ${small ? "small" : ""}`}><Icon size={size} strokeWidth={2.2} /></span>;
}

function MetricCard({ item, onClick }) {
  return (
    <button className="metric-card" style={colorVars(item)} onClick={onClick}>
      <span className="metric-arrow"><ArrowUpRight size={16} /></span>
      <Icon3D icon={item.icon} size={28} />
      <span className="metric-title">{item.title}</span>
      <strong>{item.value}</strong>
      <small>{item.note}</small>
    </button>
  );
}

function RecordsTable({ group, title, subtitle, total }) {
  return (
    <section className="data-panel records-panel">
      <div className="panel-header">
        <div><h2>{title}</h2><p>{subtitle}</p></div>
        <button className="filter-button"><Filter size={15} /> Filters</button>
      </div>
      <div className="table-scroll">
        <table>
          <thead><tr>{group.columns.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {rowSamples[group.id].map((row, i) => (
              <tr key={i}>
                {row.map((cell, col) => (
                  <td key={col}>
                    {col === 0 ? <strong>{cell}</strong>
                      : col === row.length - 1
                        ? group.id === "revenue"
                          ? <b className="amount">{cell}</b>
                          : <span className={`status-pill ${cell === "Active" ? "good" : cell === "New" ? "new" : ""}`}>{cell}</span>
                        : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {total && (
        <div className="table-footer">Showing 1–4 · Report value: {total}
          <button disabled>Previous</button><button>Next →</button>
        </div>
      )}
    </section>
  );
}

export default function AdminReports() {
  const [route, setRoute] = useState(readRoute);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dateRange, setDateRange] = useState("Last 30 days");
  const [dateMenuOpen, setDateMenuOpen] = useState(false);
  const [dateMenuPosition, setDateMenuPosition] = useState({ top: 0, left: 0 });
  const dateButtonRef = useRef(null);
  const dateMenuRef = useRef(null);
  const searchRef = useRef(null);

  const chartData = chartDataByRange[dateRange];
  let start = 0;
  const donut = `conic-gradient(${chartData.categories.map((value, i) => {
    const from = start;
    start += value;
    return `${categoryColors[i]} ${from}% ${start}%`;
  }).join(", ")})`;

  useEffect(() => {
    const update = () => setRoute(readRoute());
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") { setDateMenuOpen(false); setMenuOpen(false); }
    };
    window.addEventListener("hashchange", update);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!dateMenuOpen) return undefined;
    const outside = (e) => {
      if (!dateButtonRef.current?.contains(e.target) && !dateMenuRef.current?.contains(e.target)) setDateMenuOpen(false);
    };
    document.addEventListener("mousedown", outside);
    return () => document.removeEventListener("mousedown", outside);
  }, [dateMenuOpen]);

  const navigate = (hash) => {
    window.location.hash = hash;
    setMenuOpen(false);
  };
  const go = (section = "", report = "") =>
    navigate(section ? `/admin/${section}${report ? `/${encodeURIComponent(report)}` : ""}` : "/admin/reports");

  const toggleDateMenu = (e) => {
    if (dateMenuOpen) { setDateMenuOpen(false); return; }
    const rect = e.currentTarget.getBoundingClientRect();
    setDateMenuPosition({
      top: Math.max(8, Math.min(rect.bottom + 8, window.innerHeight - 320)),
      left: Math.max(8, Math.min(rect.right - 200, window.innerWidth - 208)),
    });
    setDateMenuOpen(true);
  };

  const datePicker = (
    <div className="date-picker">
      <button ref={dateButtonRef} className="date-button" aria-haspopup="listbox" aria-expanded={dateMenuOpen} onClick={toggleDateMenu}>
        <Calendar size={16} /> {dateRange} <ChevronDown size={15} />
      </button>
      {dateMenuOpen && createPortal(
        <div ref={dateMenuRef} className="date-options" style={dateMenuPosition} role="listbox" aria-label="Reporting period">
          <strong>Select reporting period</strong>
          {dateRanges.map((range) => (
            <button key={range} role="option" aria-selected={dateRange === range}
              onClick={() => { setDateRange(range); setDateMenuOpen(false); }}>{range}</button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );

  const selected = groups.find((g) => g.id === route.section);
  const selectedCard = selected?.cards.find((c) => c.title === route.report);

  const renderSection = (group, showViewAll) => (
    <section className="report-section" key={group.id} style={colorVars(group)}>
      <div className="section-heading">
        <Icon3D icon={group.icon} small size={20} />
        <div><h2>{group.title}</h2><p>{group.text}</p></div>
        {showViewAll && <button className="view-all" onClick={() => go(group.id)}>View all <ArrowRight size={15} /></button>}
      </div>
      <div className="metrics-grid">
        {group.cards.map((c) => <MetricCard key={c.title} item={c} onClick={() => go(group.id, c.title)} />)}
      </div>
    </section>
  );

  const renderDetail = () => (
    <>
      <div className="breadcrumbs">
        <button onClick={() => go()}>Reports</button><span>/</span>
        <button onClick={() => go(selected.id)}>{selected.title}</button><span>/</span>
        <strong>{selectedCard.title}</strong>
      </div>
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">REPORT DETAILS</p>
          <h1>{selectedCard.title}</h1>
          <p className="page-description">A closer look at {selectedCard.note.toLowerCase()}.</p>
        </div>
        <button className="export-button" onClick={() => window.print()}><Download size={16} /> Export report</button>
      </div>
      <div className="detail-stat" style={colorVars(selectedCard)}>
        <Icon3D icon={selectedCard.icon} size={28} />
        <div><span>{selectedCard.title}</span><strong>{selectedCard.value}</strong><small>{selectedCard.note}</small></div>
        <span className="stat-trend"><TrendingUp size={15} /> 12.8% vs last month</span>
      </div>
      <RecordsTable group={selected} title={selected.records} subtitle="Latest activity for this report" total={selectedCard.value} />
    </>
  );

  const renderCollection = () => (
    <>
      <div className="breadcrumbs"><button onClick={() => go()}>Reports</button><span>/</span><strong>{selected.title}</strong></div>
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">REPORT COLLECTION</p>
          <h1>{selected.title}</h1>
          <p className="page-description">Browse metrics and open a report to see its records.</p>
        </div>
        {datePicker}
      </div>
      {renderSection(selected, false)}
      <RecordsTable group={selected} title={selected.recent} subtitle={`Latest records across ${selected.title.toLowerCase()}`} />
    </>
  );

  const renderOverview = () => (
    <>
      <div className="hero">
        <div className="hero-title">
          <span className="hero-mark"><BarChart3 size={26} /></span>
          <div><h1>Reports</h1><p>Track performance, analyze data and get insights</p></div>
        </div>
        {datePicker}
      </div>

      <div className="summary-grid">
        {summaries.map((item, i) => (
          <button key={item.title} className="summary-card" style={colorVars(item)} onClick={() => go(summaryTargets[i])}>
            <Icon3D icon={item.icon} size={26} />
            <span className="summary-label">{item.title}</span>
            <strong>{item.value}</strong>
            <small>↑ {item.note}</small>
            <svg className="sparkline" viewBox="0 0 180 42" preserveAspectRatio="none" aria-hidden="true">
              <path d={sparklinePaths[dateRange]} fill="none" stroke="currentColor" strokeWidth="2.5" />
            </svg>
          </button>
        ))}
      </div>

      <div className="dashboard-charts">
        <section className="data-panel">
          <header>
            <h2>Performance Overview</h2>
            <span className="legend"><i /> Users <i className="alt" /> Attempts</span>
          </header>
          <div className="bar-chart">
            <div className="chart-y"><span>8k</span><span>6k</span><span>4k</span><span>2k</span><span>0</span></div>
            <div className="chart-bars">
              {chartData.bars.map(([a, b], i) => (
                <div className="chart-day" key={chartData.labels[i]}>
                  <div>
                    <i style={{ height: `${a / 1.2}%` }} />
                    <i style={{ height: `${b / 1.2}%` }} />
                  </div>
                  <span>{chartData.labels[i]}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="data-panel">
          <header><h2>Exam Categories</h2></header>
          <div className="category-content">
            <div className="donut" style={{ background: donut }}>
              <div><strong>{chartData.total}</strong><span>{dateRange.replace("Last ", "")}</span></div>
            </div>
            <ul>
              {categoryNames.map((name, i) => (
                <li key={name}><i style={{ background: categoryColors[i] }} />{name}<b>{chartData.categories[i]}%</b></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="data-panel">
          <header>
            <h2><Trophy size={19} color="#f59e0b" /> Top Performing Exams</h2>
            <button onClick={() => go("subscriptions")}>View All <ArrowRight size={14} /></button>
          </header>
          <div className="exam-row exam-head"><span>Exam Name</span><span>Attempts</span><span>Success Rate</span></div>
          {topExams.map(([name, attempts, rate]) => (
            <div className="exam-row" key={name}>
              <span><FileText size={15} color="#6366f1" />{name}</span>
              <b>{attempts}</b>
              <span className="success-rate">{rate}<i><em style={{ width: rate }} /></i></span>
            </div>
          ))}
        </section>

        <section className="data-panel">
          <header>
            <h2><Zap size={19} color="#7c3aed" /> Recent Activity</h2>
            <button onClick={() => go("users")}>View All <ArrowRight size={14} /></button>
          </header>
          {activities.map((item) => (
            <div className="activity-row" key={item.title} style={colorVars(item)}>
              <Icon3D icon={item.icon} small size={18} />
              <span><b>{item.title}</b><small>{item.note}</small></span>
              <MoreVertical size={17} />
            </div>
          ))}
        </section>
      </div>

      <div className="overview-sections">{groups.map((g) => renderSection(g, true))}</div>
      <footer className="admin-footer">© 2026 Examportal <span>Reports are updated automatically</span></footer>
    </>
  );

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${menuOpen ? "is-open" : ""}`}>
        <button className="admin-brand" onClick={() => go()} aria-label="Examportal dashboard">
          <span className="brand-mark"><Sparkles size={22} /></span>
          <span>EXAM PORTAL<small>ADMIN PORTAL</small></span>
        </button>
        <nav className="sidebar-nav" aria-label="Admin navigation">
          {navItems.map(([label, Icon, hash, section]) => (
            <button key={label} onClick={() => navigate(hash)}
              className={`side-link ${section !== null && route.section === section ? "active" : ""}`}>
              <span><Icon size={18} /></span>{label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom"><span className="avatar">A</span><span>Admin account<small>Administrator</small></span></div>
      </aside>
      {menuOpen && <button className="sidebar-backdrop" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />}

      <div className="admin-main">
        <header className="admin-topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation"><Menu size={22} /></button>
          <label className="report-search"><Search size={18} /><input ref={searchRef} placeholder="Search anything... (Ctrl + K)" /></label>
          <div className="topbar-spacer" />
          <button className="notification-button" aria-label="Notifications"><Bell size={20} /><i /></button>
          <button className="profile-button"><span className="avatar">AD</span>Admin <ChevronDown size={16} /></button>
        </header>
        <main className="admin-content">
          {selectedCard ? renderDetail() : selected ? renderCollection() : renderOverview()}
        </main>
      </div>
    </div>
  );
}
