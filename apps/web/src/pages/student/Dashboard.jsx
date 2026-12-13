import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/student-dashboard.css";

/* =====================================================
   SUBSCRIPTION RULES
   - FREE_MOCKS free mock test(s), then the "Subscribe" popup opens instead of paid pages
   - replace SUB_INFO with real API data
===================================================== */
const FREE_MOCKS = 1;
const SUB_INFO = { premium: false, mocksDone: 1 }; // TODO: API data
const PAID_SCREENS = ["ExamSelection", "Jee", "Neet", "Cet", "Fmge", "MockTests", "Schedule"];

/* screen name -> web route (change to match your router) */
const ROUTES = {
  ExamSelection: "/student/exams", Jee: "/student/jee", Neet: "/student/neet", Cet: "/student/cet", Fmge: "/student/fmge",
  MockTests: "/student/mock-tests", Schedule: "/student/schedule", MySchedule: "/student/my-schedule",
  Results: "/student/results", History: "/student/history", Settings: "/student/settings", Subscriptions: "/student/subscriptions",
};

const BENEFITS = [
  { icon: "♾️", text: "Unlimited full mock tests" },
  { icon: "📊", text: "Detailed performance reports" },
  { icon: "🏆", text: "Rankings and expert study material" },
  { icon: "🎧", text: "Priority support from mentors" },
];

const IMG = {
  hero: `${import.meta.env.BASE_URL}hero-student.png`,
  jee: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=700&q=70",
  neet: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=700&q=70",
  cet: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=70",
  fmge: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=700&q=70",
};

const EXAMS = [
  { name: "JEE", sub: "IIT-JEE Preparation", icon: "📐", tint: ["#F3EEFF", "#E2D8FF"], btn: ["#8B5CF6", "#5B3CF0"], line: "#8B5CF6", img: IMG.jee, screen: "Jee" },
  { name: "NEET", sub: "Medical Entrance Preparation", icon: "🩺", tint: ["#E8FBF5", "#CBF4E6"], btn: ["#16C79A", "#0A9F7E"], line: "#16C79A", img: IMG.neet, screen: "Neet" },
  { name: "CET", sub: "State Entrance Preparation", icon: "🏆", tint: ["#FFF5E4", "#FFE4BC"], btn: ["#FFB020", "#FF8A00"], line: "#FF9F1C", img: IMG.cet, screen: "Cet" },
  { name: "FMGE", sub: "Foreign Medical Graduate Exam", icon: "🌍", tint: ["#EAF4FF", "#D1E6FF"], btn: ["#2A9BFF", "#0F5BEA"], line: "#2A9BFF", img: IMG.fmge, screen: "Fmge" },
];

const HERO_SLIDES = [
  { key: "welcome", tag: "STUDENT DASHBOARD", title: "Hello", sub: "Welcome back! Keep learning, keep growing. Your future is in", hi: "your hands!", cta: "Start Preparing", screen: "ExamSelection", grad: ["#050F26", "#0A2358", "#0F3A9A", "#1769E8"], btn: ["#18A0FF", "#2F6BFF", "#6A4BFF"], accent: "#FFD24D", img: IMG.hero },
  { key: "cet", tag: "STATE ENTRANCE", title: "CET", sub: "Master your state entrance with smart practice and full-length mocks.", hi: "Your seat awaits!", cta: "Start CET", screen: "Cet", grad: ["#2B1400", "#7A3B00", "#D26A00", "#FFB020"], btn: ["#FFB020", "#FF8A00", "#F26A00"], accent: "#FFF1B8", img: IMG.cet },
  { key: "neet", tag: "MEDICAL ENTRANCE", title: "NEET", sub: "Biology, Physics and Chemistry made simple with topic-wise tests.", hi: "Become a doctor!", cta: "Start NEET", screen: "Neet", grad: ["#02201A", "#07503F", "#0A8A6A", "#16C79A"], btn: ["#16C79A", "#0FB287", "#0A9F7E"], accent: "#C8FBD3", img: IMG.neet },
  { key: "jee", tag: "IIT-JEE PREPARATION", title: "JEE", sub: "Crack JEE Main & Advanced with expert-designed mock tests.", hi: "Reach the IITs!", cta: "Start JEE", screen: "Jee", grad: ["#140A33", "#2E1A7A", "#5B3CF0", "#8B5CF6"], btn: ["#9B6CFF", "#7B4CF5", "#5B3CF0"], accent: "#E2D8FF", img: IMG.jee },
  { key: "fmge", tag: "FOREIGN MEDICAL GRADUATES", title: "FMGE", sub: "Clear the screening exam with focused practice and revision.", hi: "Practise in India!", cta: "Start FMGE", screen: "Fmge", grad: ["#04122E", "#0A3A8A", "#0F5BEA", "#2A9BFF"], btn: ["#2A9BFF", "#1D7CF2", "#0F5BEA"], accent: "#D1E6FF", img: IMG.fmge },
];

const QUICK = [
  { title: "Mock Test", desc: "Practice with real exam pattern", tint: ["#F3EDFF", "#D8CAFF"], btn: ["#8B5CF6", "#5B3CF0"], line: "#8B5CF6", screen: "MockTests", art: "📋", art2: "⏱️" },
  { title: "Rankings", desc: "Discover your position", tint: ["#FFF4E2", "#FFD8A6"], btn: ["#FFB020", "#FF8A00"], line: "#FF9F1C", screen: "Results", art: "🏆", art2: "✨" },
  { title: "Settings", desc: "Customize your preferences", tint: ["#EAF3FF", "#C2D9FF"], btn: ["#2A9BFF", "#1D5FEA"], line: "#2A7BFF", screen: "Settings", art: "⚙️", art2: "⚙️" },
];

const STATUS = [
  { label: "Upcoming", sub: "Exams upcoming", value: 2, art: "⏰", grad: ["#E3F0FF", "#AFD2FF"], arrow: "#2A7BFF", screen: "MySchedule" },
  { label: "Ongoing", sub: "Exams in progress", value: 1, art: "📋", grad: ["#E0FAEC", "#A9F0CA"], arrow: "#12A150", screen: "MySchedule" },
  { label: "Completed", sub: "Exams finished", value: 5, art: "🏆", grad: ["#F0E7FF", "#D6C2FF"], arrow: "#7B3FF2", screen: "Results" },
  { label: "Cancelled", sub: "Exams cancelled", value: 0, art: "🚫", grad: ["#FFE6F0", "#FFBCD3"], arrow: "#E8335F", screen: "History" },
  { label: "Total Exams", sub: "Overall exams", value: 8, art: "📊", grad: ["#DDF6FA", "#B2E8F1"], arrow: "#0E8FA0", screen: "History" },
  { label: "Pending Results", sub: "Results awaited", value: 0, art: "🕒", grad: ["#FFEBDD", "#FFC9A3"], arrow: "#F26A00", screen: "Results" },
];

const UPCOMING = { title: "JEE Main Mock Test 01", date: "15 Nov 2026", duration: "180 minutes", questions: "100 questions" };
const SCHEDULED_MOCKS = [
  { day: "12", month: "NOV", title: "NEET Mock Test", time: "9:00 AM", accent: "#2483FF", tile: "#DBE8FF", fg: "#1453EF", chip: "#DCEAFF" },
  { day: "15", month: "NOV", title: "JEE Practice Test", time: "10:00 AM", accent: "#A855F7", tile: "#EDDDFF", fg: "#7421DD", chip: "#F0E2FF" },
  { day: "18", month: "NOV", title: "CET Mock Test", time: "11:00 AM", accent: "#FF9F1C", tile: "#FFE9C7", fg: "#C26A00", chip: "#FFEBCB" },
];
const EXAM_DAYS = { "2026-11-12": "NEET Mock Test", "2026-11-15": "JEE Main Mock Test 01", "2026-11-18": "CET Mock Test" };
const SUB = { plan: "Premium Plan", validTill: "15 Nov 2026" };
const SUB_FEATS = [["♾️", "Unlimited", "Mock Tests"], ["📊", "Detailed", "Performance"], ["🏆", "Expert", "Study Material"], ["🎧", "Priority", "Support"]];
const SUB_PERKS = [
  { title: "Free Mock Test", desc: "Your first mock test is completed!", tint: ["#F0F6FF", "#D2E4FF"], line: "#3AA0FF", art: "📋", cta: "View Results", color: "#1D4ED8", screen: "Results" },
  { title: "Premium Plan", desc: "Unlock all features & prepare better", tint: ["#F6EEFF", "#DCCDFF"], line: "#8B5CF6", art: "👑", cta: "👑 Subscribe Now", color: "#5B3CF0", screen: "Subscriptions", solid: true },
  { title: "Settings", desc: "Manage your account & preferences", tint: ["#FFF9E8", "#FFE8B5"], line: "#FFB020", art: "⚙️", cta: "Go to Settings", color: "#D97E00", screen: "Settings" },
];

const C_ATT = "#5B3CF0";
const C_RES = "#27A7F0";
const PERF = {
  Year: { labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"], attempts: [540, 800, 1040, 1180, 1300, 1340, 1360, 1370, 1480, 1620, 1880], results: [300, 540, 780, 900, 1040, 960, 920, 900, 1060, 1270, 1520], max: 2000, ticks: [0, 500, 1000, 1500, 2000] },
  Month: { labels: ["Week 1", "Week 2", "Week 3", "Week 4"], attempts: [380, 460, 430, 560], results: [240, 330, 300, 420], max: 600, ticks: [0, 200, 400, 600] },
  Week: { labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], attempts: [60, 85, 70, 110, 95, 130, 90], results: [40, 55, 50, 80, 70, 95, 60], max: 150, ticks: [0, 50, 100, 150] },
  Today: { labels: ["9 AM", "11 AM", "1 PM", "3 PM", "5 PM", "7 PM"], attempts: [10, 24, 18, 32, 28, 40], results: [6, 15, 12, 22, 19, 28], max: 50, ticks: [0, 25, 50] },
};

const grad = (c, deg = 135) => `linear-gradient(${deg}deg, ${c.join(", ")})`;
const fmtK = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1).replace(".0", "")}k` : `${v}`);

function smoothPath(pts) {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C ${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6}, ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6}, ${p2.x} ${p2.y}`;
  }
  return d;
}

/* ---------- small shared pieces ---------- */
function Photo({ src, fallback, className }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className={`${className} sd-photo-fb`}>{fallback}</div>;
  return <img className={className} src={src} alt="" onError={() => setFailed(true)} />;
}

function GradBtn({ title, colors, onClick, small, circle }) {
  return (
    <button type="button" className={`sd-gbtn${small ? " small" : ""}`} onClick={onClick} style={{ background: grad(colors, 90), boxShadow: `0 8px 18px ${colors[colors.length - 1]}55` }}>
      <span className="sd-shine" />
      <span>{title}</span>
      {circle ? <span className="sd-gbtn-circle" style={{ color: colors[colors.length - 1] }}>→</span> : <span>→</span>}
    </button>
  );
}

function Card({ accent, bg = ["#FFFFFF", "#F7F8FF"], className = "", children }) {
  return (
    <section className={`sd-card ${className}`} style={{ background: grad(bg), borderColor: accent[0] + "44", "--glow": accent[1] }}>
      <div className="sd-accent" style={{ background: grad(accent, 90) }} />
      {children}
    </section>
  );
}

function CardHead({ icon, title, subtitle, action, onAction, tone = "#5B3CF0" }) {
  return (
    <div className="sd-head">
      <div className="sd-head-icon" style={{ background: tone + "18", borderColor: tone + "33" }}>{icon}</div>
      <div className="sd-head-text">
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action && (
        <button type="button" className="sd-pill" style={{ background: tone }} onClick={onAction}>
          {action} →
        </button>
      )}
    </div>
  );
}

/* ---------- HERO ---------- */
function Hero({ name, go }) {
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setSlide((n) => (n + 1) % HERO_SLIDES.length), 4000);
    return () => clearTimeout(t);
  }, [slide]);
  const accent = HERO_SLIDES[slide].accent;

  return (
    <div className="sd-hero">
      <div className="sd-hero-track" style={{ transform: `translateX(-${slide * 100}%)` }}>
        {HERO_SLIDES.map((s, i) => (
          <div className="sd-hero-slide" key={s.key} style={{ background: grad(s.grad) }}>
            <Photo className="sd-hero-img" src={s.img} fallback="🎓" />
            <div className="sd-hero-overlay" style={{ background: `linear-gradient(90deg, ${s.grad[0]}F2, ${s.grad[1]}D0, ${s.grad[2]}55, ${s.grad[3]}10)` }} />
            <div className="sd-hero-text">
              <span className="sd-tag" style={{ color: s.accent, borderColor: s.accent + "66" }}>
                <i style={{ background: s.accent }} /> {s.tag}
              </span>
              <h1>{i === 0 ? `Hello, ${name}` : s.title}</h1>
              <p>
                {s.sub} <b style={{ color: s.accent }}>{s.hi}</b>
              </p>
              <div className="sd-hero-btn">
                <GradBtn title={s.cta} colors={s.btn} onClick={() => go(s.screen)} />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="sd-dots">
        {HERO_SLIDES.map((h, i) => (
          <button key={h.key} type="button" aria-label={`Show ${h.title}`} className={slide === i ? "on" : ""} style={slide === i ? { background: accent } : undefined} onClick={() => setSlide(i)} />
        ))}
      </div>
    </div>
  );
}

/* ---------- 1. Choose your exam ---------- */
function ChooseExam({ go }) {
  return (
    <Card accent={["#8B5CF6", "#5B3CF0"]} bg={["#FFFFFF", "#F6F4FF"]} className="sd-full">
      <CardHead icon="🎯" title="Choose Your Exam" subtitle="Select your target exam and start your preparation" tone="#6D45F0" />
      <div className="sd-exams">
        {EXAMS.map((e) => (
          <div className="sd-exam" key={e.name} style={{ borderColor: e.line + "66", "--glow": e.line }}>
            <Photo className="sd-exam-img" src={e.img} fallback={e.icon} />
            <div className="sd-exam-body" style={{ background: grad(e.tint, 180) }}>
              <span className="sd-exam-badge" style={{ borderColor: e.line }}>{e.icon}</span>
              <h4>{e.name}</h4>
              <p>{e.sub}</p>
              <div className="sd-divider">
                <span style={{ background: e.line + "66" }} />
                <i style={{ background: e.line }} />
                <span style={{ background: e.line + "66" }} />
              </div>
              <GradBtn title="Start Now" colors={e.btn} small onClick={() => go(e.screen)} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------- 2. Upcoming exam ---------- */
function Upcoming({ go }) {
  const rows = [
    ["📅", UPCOMING.date, "Exam Date", "#E3EEFF"],
    ["⏱️", UPCOMING.duration, "Duration", "#ECE6FF"],
    ["❓", UPCOMING.questions, "Total Questions", "#DDF8F1"],
  ];
  return (
    <Card accent={["#1685FF", "#3B5BFF"]} bg={["#FFFFFF", "#EEF5FF"]}>
      <CardHead icon="🗓️" title="Upcoming Exam" subtitle="Your next scheduled test" action="View All" onAction={() => go("MySchedule")} tone="#2F6BFF" />
      <button type="button" className="sd-banner" onClick={() => go("MySchedule")}>
        <span className="sd-megaphone">📢</span>
        <span className="sd-banner-sep" />
        <span>
          <strong>{UPCOMING.title}</strong>
          <em>🕒 UPCOMING</em>
        </span>
      </button>
      <div className="sd-details">
        {rows.map(([icon, value, label, bg]) => (
          <div className="sd-detail" key={label}>
            <span style={{ background: bg }}>{icon}</span>
            <div>
              <small>{label}</small>
              <b>{value}</b>
            </div>
          </div>
        ))}
      </div>
      <GradBtn title="View Details" colors={["#1685FF", "#3B5BFF", "#7B3FF2"]} onClick={() => go("MySchedule")} circle />
    </Card>
  );
}

/* ---------- 3. Schedule your exam ---------- */
function ScheduleCard({ go }) {
  return (
    <Card accent={["#0875FF", "#6950FF"]} bg={["#FFFFFF", "#F6F6FF"]}>
      <div className="sd-head">
        <div className="sd-head-icon" style={{ background: "#2F6BFF18", borderColor: "#2F6BFF33" }}>📅</div>
        <div className="sd-head-text">
          <h3>Schedule <span style={{ color: "#7B3FF2" }}>Your </span><span style={{ color: "#1685FF" }}>Exam</span></h3>
          <p>Plan your study and book your exam with ease</p>
        </div>
      </div>
      <div className="sd-mocks">
        {SCHEDULED_MOCKS.map((m) => (
          <button type="button" className="sd-mock" key={m.title} style={{ borderLeftColor: m.accent }} onClick={() => go("MySchedule")}>
            <span className="sd-mock-date" style={{ background: m.tile }}>
              <b>{m.day}</b>
              <small style={{ color: m.fg }}>{m.month}</small>
            </span>
            <span className="sd-mock-info">
              <strong>{m.title}</strong>
              <span>
                🕒 {m.time} <em style={{ background: m.chip, color: m.fg }}>UPCOMING</em>
              </span>
            </span>
            <span className="sd-mock-chev" style={{ background: m.chip, color: m.fg }}>›</span>
          </button>
        ))}
      </div>
      <div className="sd-sched-bottom">
        <span className="sd-sched-art">📚 🎓 ⏰ ✨</span>
        <GradBtn title="🗓️ Schedule Exam" colors={["#078BFF", "#1459FF", "#7B12EE"]} onClick={() => go("Schedule")} />
      </div>
    </Card>
  );
}

/* ---------- 4. Quick actions ---------- */
function QuickActions({ go }) {
  return (
    <Card accent={["#8B5CF6", "#5B3CF0"]} bg={["#FFFFFF", "#FBFBFF"]}>
      <CardHead icon="⚡" title="Quick Actions" subtitle="Get things done quickly" action="View All" onAction={() => go("MockTests")} />
      <div className="sd-quick">
        {QUICK.map((q) => (
          <button type="button" key={q.title} className="sd-qtile" style={{ background: grad(q.tint, 90), borderColor: q.line + "66", "--glow": q.line }} onClick={() => go(q.screen)}>
            <span className="sd-qart">
              <i>{q.art}</i>
              <u>{q.art2}</u>
            </span>
            <span className="sd-qtext">
              <strong>{q.title}</strong>
              <small>{q.desc}</small>
            </span>
            <span className="sd-qarrow" style={{ background: grad(q.btn) }}>→</span>
          </button>
        ))}
      </div>
    </Card>
  );
}

/* ---------- 5. Calendar ---------- */
function CalendarCard() {
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState("2026-11-15");
  const y = cursor.getFullYear();
  const m = cursor.getMonth();
  const now = new Date();

  const cells = useMemo(() => {
    const first = new Date(y, m, 1).getDay();
    const total = new Date(y, m + 1, 0).getDate();
    const list = [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
    while (list.length % 7 !== 0) list.push(null);
    return list;
  }, [y, m]);

  const iso = (d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  return (
    <Card accent={["#7B5CFF", "#3B7BFF"]} bg={["#FFFFFF", "#F3F1FF"]}>
      <CardHead icon="🗓️" title="Calendar" subtitle="Plan your schedule" tone="#7B5CFF" />
      <div className="sd-monthbar">
        <span>📅</span>
        <b>{cursor.toLocaleString("en-US", { month: "long", year: "numeric" })}</b>
        <button type="button" aria-label="Previous month" onClick={() => setCursor(new Date(y, m - 1, 1))}>‹</button>
        <button type="button" aria-label="Next month" onClick={() => setCursor(new Date(y, m + 1, 1))}>›</button>
      </div>
      <div className="sd-cal">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <span className="sd-cal-h" key={d}>{d}</span>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <span key={i} />;
          const key = iso(d);
          const today = d === now.getDate() && m === now.getMonth() && y === now.getFullYear();
          const sel = selected === key;
          const ev = !!EXAM_DAYS[key];
          return (
            <button type="button" key={i} title={EXAM_DAYS[key]} className={`sd-day${today ? " today" : ""}${sel ? " sel" : ""}${ev ? " ev" : ""}`} onClick={() => setSelected(key)}>
              {d}
              {(today || sel || ev) && <i />}
            </button>
          );
        })}
      </div>
      <div className="sd-legend">
        <span><i style={{ background: "#6957FF" }} />Today</span>
        <span><i style={{ background: "#FFB020" }} />Selected</span>
        <span><i style={{ background: "#FFF3D9", border: "1px solid #C87800" }} />Exam</span>
      </div>
    </Card>
  );
}

/* ---------- 6. Exam status ---------- */
function ExamStatus({ go }) {
  return (
    <Card accent={["#2A9BFF", "#16C79A"]} bg={["#FFFFFF", "#F0F6FF"]}>
      <CardHead icon="📈" title="Exam Status" subtitle="Track your exam progress" action="View All" onAction={() => go("Results")} tone="#1D8AE8" />
      <div className="sd-status">
        {STATUS.map((t) => (
          <button type="button" key={t.label} className="sd-stile" style={{ background: grad(t.grad) }} onClick={() => go(t.screen)}>
            <span className="sd-sart">{t.art}</span>
            <span className="sd-stext">
              <small>{t.label}</small>
              <b>{t.value}</b>
              <em>{t.sub}</em>
            </span>
            <span className="sd-sarrow" style={{ background: t.arrow }}>→</span>
          </button>
        ))}
      </div>
    </Card>
  );
}

/* ---------- 7. Subscription status ---------- */
function SubscriptionCard({ go }) {
  return (
    <Card accent={["#8E3BFF", "#2F8BFF"]} bg={["#FFFFFF", "#EFEAFF"]}>
      <CardHead icon="👑" title="Subscription Status" subtitle="Your current plan and benefits" action="View Plan" onAction={() => go("Subscriptions")} tone="#7B3FF2" />
      <div className="sd-subbanner">
        <span className="sd-shine" />
        <div className="sd-crown">👑</div>
        <span className="sd-banner-sep light" />
        <div className="sd-submain">
          <span className="sd-subtag">⭐ {SUB.plan}</span>
          <h4>{SUB.plan}</h4>
          <p>📅 Valid till: <b>{SUB.validTill}</b></p>
          <div className="sd-feats">
            {SUB_FEATS.map(([ic, a, b]) => (
              <div key={b}>
                <span>{ic}</span>
                <small>{a}<br />{b}</small>
              </div>
            ))}
          </div>
        </div>
        <span className="sd-active">✓ Active</span>
      </div>
      <div className="sd-perks">
        {SUB_PERKS.map((p) => (
          <div key={p.title} className="sd-perk" style={{ background: grad(p.tint), borderColor: p.line + "88" }}>
            {p.solid && <span className="sd-ribbon">⭐ Recommended</span>}
            <span className="sd-perk-art">{p.art}</span>
            <strong>{p.title}</strong>
            <small>{p.desc}</small>
            {p.solid ? (
              <button type="button" className="sd-perk-btn solid" onClick={() => go(p.screen)}>{p.cta} →</button>
            ) : (
              <button type="button" className="sd-perk-btn" style={{ color: p.color, borderColor: p.color }} onClick={() => go(p.screen)}>{p.cta} →</button>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------- 8. Performance overview ---------- */
function Performance() {
  const [range, setRange] = useState("Year");
  const [picked, setPicked] = useState(null);
  const [hover, setHover] = useState(null);
  const D = PERF[range];
  const n = D.labels.length;
  const active = Math.min(hover ?? picked ?? n - 1, n - 1);

  const W = 640, H = 270, L = 44, R = 18, T = 46, B = 34;
  const x = (i) => L + (i * (W - L - R)) / (n - 1);
  const y = (v) => T + (H - T - B) * (1 - v / D.max);
  const pa = D.attempts.map((v, i) => ({ x: x(i), y: y(v) }));
  const pr = D.results.map((v, i) => ({ x: x(i), y: y(v) }));
  const la = smoothPath(pa), lr = smoothPath(pr), base = y(0);
  const area = `${lr} L ${pr[n - 1].x} ${base} L ${pr[0].x} ${base} Z`;

  return (
    <Card accent={["#D9DBFF", "#D9DBFF"]} bg={["#FFFFFF", "#FBFBFF"]}>
      <div className="sd-head">
        <div className="sd-head-icon" style={{ background: "#7B5CF018", borderColor: "#7B5CF033" }}>📊</div>
        <div className="sd-head-text"><h3>Performance Overview</h3></div>
        <div className="sd-perf-legend">
          <span><i style={{ background: C_ATT }} />Attempts</span>
          <span><i style={{ background: C_RES }} />Results</span>
        </div>
      </div>
      <div className="sd-tabs">
        {Object.keys(PERF).map((t) => (
          <button type="button" key={t} className={t === range ? "on" : ""} onClick={() => { setRange(t); setPicked(null); setHover(null); }}>{t}</button>
        ))}
      </div>
      <div className="sd-chart">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Performance chart">
          <defs>
            <linearGradient id="sdArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5AA9FF" stopOpacity="0.28" />
              <stop offset="1" stopColor="#5AA9FF" stopOpacity="0.03" />
            </linearGradient>
          </defs>
          {D.ticks.map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="rgba(110,120,190,0.16)" />
              <text x={L - 8} y={y(v) + 4} textAnchor="end" className="sd-axis">{fmtK(v)}</text>
            </g>
          ))}
          {pa.map((p, i) => <line key={i} x1={p.x} x2={p.x} y1={y(D.max)} y2={base} stroke="rgba(110,120,190,0.12)" />)}
          <line x1={L} x2={L} y1={y(D.max)} y2={base} stroke="rgba(91,60,240,0.45)" strokeWidth="1.5" />
          <line x1={L} x2={W - R} y1={base} y2={base} stroke="rgba(91,60,240,0.45)" strokeWidth="1.5" />
          <line x1={x(active)} x2={x(active)} y1={y(D.max)} y2={base} stroke="rgba(91,60,240,0.3)" strokeWidth="1.5" strokeDasharray="4 4" />
          <path d={area} fill="url(#sdArea)" />
          <path d={lr} stroke={C_RES} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d={la} stroke={C_ATT} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          {pr.map((p, i) => <circle key={`r${i}`} cx={p.x} cy={p.y} r={i === active ? 6 : 4} fill={C_RES} stroke="#fff" strokeWidth="2" />)}
          {pa.map((p, i) => <circle key={`a${i}`} cx={p.x} cy={p.y} r={i === active ? 6 : 4} fill={C_ATT} stroke="#fff" strokeWidth="2" />)}
          {D.labels.map((lb, i) => (
            <text key={lb} x={x(i)} y={H - 10} textAnchor="middle" className={`sd-axis${i === active ? " on" : ""}`}>{lb}</text>
          ))}
          {D.labels.map((lb, i) => (
            <rect key={`z${lb}`} x={x(i) - (W - L - R) / (n - 1) / 2} y={0} width={(W - L - R) / (n - 1)} height={H} fill="transparent" style={{ cursor: "pointer" }}
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onClick={() => setPicked((c) => (c === i ? null : i))} />
          ))}
        </svg>
        <div className="sd-tip" style={{ left: `${Math.min(Math.max((x(active) / W) * 100, 12), 88)}%`, top: `${Math.max((pa[active].y / H) * 100 - 24, 0)}%` }}>
          <b>{D.labels[active]}</b>
          <span><i style={{ color: "#B9A8FF" }}>●</i> Attempts {fmtK(D.attempts[active])}</span>
          <span><i style={{ color: "#7CCBFF" }}>●</i> Results {fmtK(D.results[active])}</span>
        </div>
      </div>
    </Card>
  );
}

/* ---------- Subscribe popup ---------- */
function SubscribeModal({ open, mocksDone, onClose, onSubscribe }) {
  if (!open) return null;
  return (
    <div className="sd-modal-bg" onClick={onClose}>
      <div className="sd-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="sd-modal-top">
          <button type="button" className="sd-modal-x" onClick={onClose} aria-label="Close popup">✕</button>
          <div className="sd-modal-crown">👑</div>
          <h3>Free mock test completed! 🎉</h3>
          <p>You have used your <b>{mocksDone} free mock test</b>.<br />Subscribe now to unlock unlimited mock tests and keep your preparation going.</p>
        </div>
        <div className="sd-modal-body">
          {BENEFITS.map((b) => (
            <div className="sd-benefit" key={b.text}>
              <span>{b.icon}</span>
              <b>{b.text}</b>
              <i>✓</i>
            </div>
          ))}
          <GradBtn title="Subscribe Now" colors={["#8B5CF6", "#5B3CF0", "#4A2BD8"]} onClick={onSubscribe} circle />
          <button type="button" className="sd-later" onClick={onClose}>Maybe later</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
let autoPopupShown = false;

export default function StudentDashboard() {
  const navigate = useNavigate();
  const name = "Vedika Sapkal"; // TODO: useContext(AuthContext).user?.name
  const [showSub, setShowSub] = useState(false);
  const needsSub = !SUB_INFO.premium && SUB_INFO.mocksDone >= FREE_MOCKS;

  useEffect(() => {
    if (!needsSub || autoPopupShown) return;
    const t = setTimeout(() => { autoPopupShown = true; setShowSub(true); }, 900);
    return () => clearTimeout(t);
  }, [needsSub]);

  const go = (screen) => {
    if (needsSub && PAID_SCREENS.includes(screen)) return setShowSub(true);
    navigate(ROUTES[screen] || "/student/dashboard");
  };

  return (
    <div className="sd-page">
      <Hero name={name} go={go} />
      <ChooseExam go={go} />
      <div className="sd-row sd-row-2">
        <Upcoming go={go} />
        <ScheduleCard go={go} />
      </div>
      <div className="sd-row sd-row-3">
        <QuickActions go={go} />
        <CalendarCard />
        <ExamStatus go={go} />
      </div>
      <div className="sd-row sd-row-2">
        <SubscriptionCard go={go} />
        <Performance />
      </div>
      <SubscribeModal open={showSub} mocksDone={SUB_INFO.mocksDone} onClose={() => setShowSub(false)} onSubscribe={() => { setShowSub(false); navigate(ROUTES.Subscriptions); }} />
    </div>
  );
}