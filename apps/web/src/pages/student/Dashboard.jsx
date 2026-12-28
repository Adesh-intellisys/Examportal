import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  GraduationCap,
  CalendarDays,
  Clock3,
  CalendarClock,
  Zap,
  ClipboardCheck,
  Settings,
  Bell,
  BarChart3,
  Trophy,
  Award,
  Crown,
  Headphones,
  CheckCircle2,
  Search,
  X,
} from "lucide-react";
import {
  EXAM_TIME_ZONE,
  getCurrentStudentId,
  getExamDateTimeTimestamp,
  getScheduledExamTimestamp,
  loadScheduledExams,
  saveScheduledExam,
} from "../../services/scheduleService.js";
import { getBookingStatus } from "../../services/scheduleSelectors.js";
import "../../styles/dashboard.css";

/* =====================================================
   SUBSCRIPTION RULES
   - FREE_MOCKS free mock test(s), then the "Subscribe" popup opens instead of paid pages
   - replace SUB_INFO with real API data
===================================================== */


/* screen name -> web route (change to match your router) */
const ROUTES = {
  ExamSelection: "/student/exams",
  Jee: "/student/jee-main",
  Neet: "/student/neet",
  Cet: "/student/cet-pcm",
  Fmge: "/student/fmge",
  MockTests: "/student/mock-tests",
  Schedule: "/student/schedule-exam",
  MySchedule: "/student/my-schedule",
  Notifications: "/student/notifications",
  Results: "/student/results",
  History: "/student/history",
  Settings: "/student/settings",
  Subscriptions: "/student/subscriptions",
  Payment: "/student/payment",
  PaymentSuccess: "/student/payment-success",
};

const BENEFITS = [
  { icon: "♾️", text: "Unlimited full mock tests" },
  { icon: "📊", text: "Detailed performance reports" },
  { icon: "🏆", text: "Rankings and expert study material" },
  { icon: "🎧", text: "Priority support from mentors" },
];

const IMG = {
  jee: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=700&q=70",
  neet: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=700&q=70",
  cet: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=70",
  fmge: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=700&q=70",
};
const HERO_IMG = {
  welcome: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=85",
  jee: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=85",
  neet: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=85",
  cet: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85",
  fmge: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=85",
};
const HERO_LIBRARY_IMAGE = "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=1600&q=80";

const EXAMS = [
  {
    name: "JEE",
    sub: "IIT-JEE Examination",
    icon: "📐",
    tint: ["#1769D2", "#123D91"],
    btn: ["#1685FF", "#1647B8"],
    line: "#1685FF",
    img: IMG.jee,
    screen: "Jee",
    attemptType: "free",
  },
  {
    name: "NEET",
    sub: "Medical Entrance Examination",
    icon: "🩺",
    tint: ["#087F72", "#07564F"],
    btn: ["#087F72", "#07564F"],
    line: "#00B894",
    img: IMG.neet,
    screen: "Neet",
    attemptType: "free",
  },
  {
    name: "CET",
    sub: "State Entrance Examination",
    icon: "🏆",
    tint: ["#C96B08", "#873D00"],
    btn: ["#C96B08", "#873D00"],
    line: "#FFAA24",
    img: IMG.cet,
    screen: "Cet",
    attemptType: "paid",
  },
  {
    name: "FMGE",
    sub: "Foreign Medical Graduate Exam",
    icon: "🌍",
    tint: ["#6957FF", "#4932B8"],
    btn: ["#6957FF", "#4932B8"],
    line: "#6957FF",
    img: IMG.fmge,
    screen: "Fmge",
    attemptType: "paid",
  },
];

const HERO_COPY = {
  brand: "ExamPrep",
  portal: "Online Examination Portal",
  greeting: "Welcome Back,",
  student: "Student!",
  subtitle: "Prepare for your next exam with confidence. Take mock tests, track your performance and achieve your goals.",
  cta: "Explore Mock Tests",
};

const HERO_SEARCHABLE_TEXT = [
  HERO_COPY.brand, HERO_COPY.portal, `${HERO_COPY.greeting} ${HERO_COPY.student}`,
  HERO_COPY.subtitle, HERO_COPY.cta,
];

const HERO_SLIDES = [
  { key: "welcome", exam: "Dashboard Welcome", artDescription: "Students preparing for exams together in a university library", title: "Welcome Back, Student!", subtitle: HERO_COPY.subtitle, fallback: <GraduationCap size={64} strokeWidth={1.8} />, img: HERO_IMG.welcome, backgroundImage: HERO_LIBRARY_IMAGE, accent: "#1685FF", end: "#101D42" },
  { key: "jee", exam: "JEE", artDescription: "Engineering physics mathematics student exam preparation", title: "Prepare for JEE with Confidence!", subtitle: "Practice, attempt mock tests and track your JEE exam performance.", fallback: <GraduationCap size={64} strokeWidth={1.8} />, img: HERO_IMG.jee, accent: "#1685FF", end: "#1685FF" },
  { key: "neet", exam: "NEET", artDescription: "Medical student biology books anatomy examination", title: "Your NEET Exam Journey Starts Here!", subtitle: "Practice medical entrance mock tests and evaluate your performance.", fallback: <GraduationCap size={64} strokeWidth={1.8} />, img: HERO_IMG.neet, accent: "#00B894", end: "#00B894" },
  { key: "cet", exam: "CET", artDescription: "Entrance exam student exam papers books academic preparation", title: "Get Ready for CET!", subtitle: "Improve your exam readiness with practice tests and performance analysis.", fallback: <GraduationCap size={64} strokeWidth={1.8} />, img: HERO_IMG.cet, accent: "#FFAA24", end: "#FFAA24" },
  { key: "fmge", exam: "FMGE", artDescription: "Medical graduate doctor books stethoscope clinical examination", title: "Achieve Your FMGE Goals!", subtitle: "Practice FMGE mock tests and assess your exam readiness.", fallback: <GraduationCap size={64} strokeWidth={1.8} />, img: HERO_IMG.fmge, accent: "#9B7BFF", end: "#9B7BFF" },
];

const QUICK_ACTIONS = [
  { title: "Mock Test", desc: "Practice your exam skills", meta: "Available Tests: 12", screen: "MockTests", color: "quick-blue", icon: ClipboardCheck },
  { title: "Settings", desc: "Manage your preferences", meta: "Account & Profile", screen: "Settings", color: "quick-mint", icon: Settings },
  { title: "Notification", desc: "Stay updated", meta: "3 New Notifications", screen: "Notifications", color: "quick-purple", icon: Bell },
  { title: "Result", desc: "Check your performance", meta: "Latest Result Available", screen: "Results", color: "quick-orange", icon: BarChart3 },
  { title: "Exam", desc: "Explore examinations", meta: "View All Exams", screen: "ExamSelection", color: "quick-exam", icon: GraduationCap },
  { title: "My Schedule", desc: "Manage your exam dates", meta: "2 Upcoming Exams", screen: "MySchedule", color: "quick-teal", icon: CalendarDays },
];

const STATUS = [
  { label: "Upcoming", sub: "Exams upcoming", value: 2, art: "⏰", grad: ["#E3F0FF", "#AFD2FF"], arrow: "#2A7BFF", screen: "MySchedule" },
  { label: "Ongoing", sub: "Exams in progress", value: 1, art: "📋", grad: ["#E0FAEC", "#A9F0CA"], arrow: "#12A150", screen: "MySchedule" },
  { label: "Completed", sub: "Exams finished", value: 5, art: "🏆", grad: ["#F0E7FF", "#D6C2FF"], arrow: "#7B3FF2", screen: "Results" },
  { label: "Cancelled", sub: "Exams cancelled", value: 0, art: "🚫", grad: ["#FFE6F0", "#FFBCD3"], arrow: "#E8335F", screen: "History" },
  { label: "Total Exams", sub: "Overall exams", value: 8, art: "📊", grad: ["#DDF6FA", "#B2E8F1"], arrow: "#0E8FA0", screen: "History" },
  { label: "Pending Results", sub: "Results awaited", value: 0, art: "🕒", grad: ["#FFEBDD", "#FFC9A3"], arrow: "#F26A00", screen: "Results" },
];

const SCHEDULED_MOCKS = [
  { day: "12", month: "NOV", title: "NEET Mock Test", time: "9:00 AM", accent: "#2483FF", tile: "#DBE8FF", fg: "#1453EF", chip: "#DCEAFF" },
  { day: "15", month: "NOV", title: "JEE Practice Test", time: "10:00 AM", accent: "#A855F7", tile: "#EDDDFF", fg: "#7421DD", chip: "#F0E2FF" },
  { day: "18", month: "NOV", title: "CET Mock Test", time: "11:00 AM", accent: "#FF9F1C", tile: "#FFE9C7", fg: "#C26A00", chip: "#FFEBCB" },
];
const EXAM_DAYS = { "2026-11-12": "NEET Mock Test", "2026-11-15": "JEE Main Mock Test 01", "2026-11-18": "CET Mock Test" };
const SUB = { plan: "Premium Plan", validTill: "15 Nov 2026" };
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SUB_FEATS = [["♾️", "Unlimited", "Mock Tests"], ["📊", "Detailed", "Performance"], ["🎧", "Priority", "Support"]];
const SUB_BENEFIT_ICONS = {
  Unlimited: CheckCircle2,
  Detailed: BarChart3,
  Priority: Headphones,
};
const SUB_PERKS = [
  { title: "Free Mock Test", desc: "Your first mock test is completed!", tint: "linear-gradient(135deg, #B8D9FF, #8EB9F5)", line: "#4F8DED", art: "📋", cta: "Start Mock Test", color: "#194E9A", buttonColor: "#315779", screen: "MockTests" },
  { title: "Premium Plan", desc: "Unlock all features & prepare better", tint: "linear-gradient(135deg, #C8AAF2, #A17DDF)", line: "#8D65D1", art: "👑", cta: "Subscribe Now", color: "#4B238A", screen: "Subscriptions" },
  { title: "Settings", desc: "Manage your account & preferences", tint: "linear-gradient(135deg, #F5D9A5, #E7B96D)", line: "#C58A37", art: "⚙️", cta: "Go to Settings", color: "#755D35", buttonColor: "#755D35", screen: "Settings" },
];
const SUB_PERK_ICONS = {
  "Free Mock Test": ClipboardCheck,
  "Premium Plan": Crown,
  Settings,
};

const C_ATT = "#6957FF";
const C_RES = "#1685FF";
const PERF = {
  Year: { labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"], attempts: [540, 800, 1040, 1180, 1300, 1340, 1360, 1370, 1480, 1620, 1880], results: [300, 540, 780, 900, 1040, 960, 920, 900, 1060, 1270, 1520], max: 2000, ticks: [0, 500, 1000, 1500, 2000] },
  Month: { labels: ["Week 1", "Week 2", "Week 3", "Week 4"], attempts: [380, 460, 430, 560], results: [240, 330, 300, 420], max: 600, ticks: [0, 200, 400, 600] },
  Week: { labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], attempts: [60, 85, 70, 110, 95, 130, 90], results: [40, 55, 50, 80, 70, 95, 60], max: 150, ticks: [0, 50, 100, 150] },
  Today: { labels: ["9 AM", "11 AM", "1 PM", "3 PM", "5 PM", "7 PM"], attempts: [10, 24, 18, 32, 28, 40], results: [6, 15, 12, 22, 19, 28], max: 50, ticks: [0, 25, 50] },
};

function getDashboardSearchIndex(bookings = []) {
  const calendarEvents = Object.entries(EXAM_DAYS).flatMap(([date, title]) => {
    const [year, month, day] = date.split("-").map(Number);
    return [date, title, ...dateSearchVariants(day, fullMonthName(month), year)];
  });
  const performanceValues = Object.entries(PERF).flatMap(([range, data]) => [
    range,
    data.labels,
    data.attempts,
    data.results,
    data.ticks,
    data.ticks.map(fmtK),
    ...data.labels.map((label, index) => [
      label,
      `Attempts ${data.attempts[index]}`,
      `Attempts ${fmtK(data.attempts[index])}`,
      `Results ${data.results[index]}`,
      `Results ${fmtK(data.results[index])}`,
    ]),
  ]);

  return [
    "STUDENT DASHBOARD",
    ...HERO_SEARCHABLE_TEXT,
    ...HERO_SLIDES.flatMap((slide) => [slide.exam, slide.artDescription, slide.title, slide.subtitle, `Show ${slide.exam}`]),
    "Choose Your Exam", "Select your target exam and start your preparation",
    ...EXAMS.flatMap((exam) => [exam.name, exam.sub, "Start Now"]),
    "Upcoming Exam", "Your next scheduled test", "View All", "View Details", "Exam Date", "Duration", "Total Marks",
    ...bookings.flatMap((booking) => [booking.exam, booking.mode, booking.date, booking.time, booking.status, booking.durationMinutes, booking.totalMarks]),
    "Schedule Your Exam", "Select Exam", "Exam Mode", "Online", "Offline", "Select Date", "Select Time", "Schedule Exam",
    ...SCHEDULED_MOCKS.flatMap((mock) => [mock.day, mock.month, ...dateSearchVariants(mock.day, mock.month, 2026), mock.title, mock.time, "UPCOMING"]),
    "Quick Actions", "Get things done quickly",
    ...QUICK_ACTIONS.flatMap((action) => [action.title, action.desc, action.meta]),
    "Calendar", "Plan your schedule", "Previous month", "Next month", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today", "Selected", "Exam", MONTH_NAMES,
    `${new Date().getFullYear()}`,
    ...Array.from({ length: 31 }, (_, index) => String(index + 1)), ...calendarEvents,
    "Exam Status", "Track your exam progress", "View All",
    ...STATUS.flatMap((status) => [status.label, status.value, status.sub]),
    "Subscription Status", "Your current plan and benefits", "View Plan", SUB.plan, SUB.validTill,
    ...dateSearchVariants(...SUB.validTill.split(" ")), "Valid till:", "Active",
    ...SUB_FEATS.flatMap((feature) => feature.slice(1)),
    ...SUB_PERKS.flatMap((perk) => [perk.title, perk.desc, perk.cta]),
    ...BENEFITS.map((benefit) => benefit.text),
    "Performance Overview", "Success Rate", "Total Attempts", "Total Results", "Attempts", "Results", "Performance chart",
    ...performanceValues,
  ];
}

const grad = (c, deg = 135) => `linear-gradient(${deg}deg, ${c.join(", ")})`;
const fmtK = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1).replace(".0", "")}k` : `${v}`);

function searchText(value) {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(searchText).join(" ");
  if (value && typeof value === "object") return Object.values(value).map(searchText).join(" ");
  return "";
}

function matchesSearch(query, ...values) {
  return !query || values.map(searchText).join(" ").toLocaleLowerCase().includes(query.toLocaleLowerCase());
}

function HighlightText({ text, query }) {
  const value = String(text);
  if (!query) return value;
  const tokens = query.trim().split(/\s+/).filter(Boolean);
  const escaped = tokens.map((token) => token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = value.split(new RegExp(`(${escaped.join("|")})`, "gi"));
  return parts.map((part, index) => (
    tokens.some((token) => part.toLocaleLowerCase() === token.toLocaleLowerCase())
      ? <mark className="sd-search-highlight" key={index}>{part}</mark>
      : part
  ));
}

function sectionTitleMatches(query, title, subtitle = "", action = "") {
  return !query || matchesSearch(query, title, subtitle, action);
}

function fullMonthName(month) {
  return MONTH_NAMES.find((name) => name.toLocaleLowerCase().startsWith(String(month).slice(0, 3).toLocaleLowerCase()));
}

function dateSearchVariants(day, month, year) {
  const monthName = fullMonthName(month);
  return monthName
    ? [`${day} ${month} ${year}`, `${day} ${monthName} ${year}`, `${monthName} ${day}, ${year}`]
    : [`${day} ${month} ${year}`];
}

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

function Card({ accent, className = "", hidden = false, children }) {
  return (
    <section data-dashboard-section hidden={hidden} className={`sd-card ${className}`} style={{ background: "#F7F8FF", borderColor: accent[0] + "44", "--glow": accent[1] }}>
      <div className="sd-accent" style={{ background: grad(accent, 90) }} />
      {children}
    </section>
  );
}

function CardHead({ icon, title, subtitle, action, onAction, tone = "#5B3CF0", query }) {
  return (
    <div className="sd-head">
      <div className="sd-head-icon" style={{ background: tone + "18", borderColor: tone + "33" }}>{icon}</div>
      <div className="sd-head-text">
        <h3 data-dashboard-title><HighlightText text={title} query={query} /></h3>
        {subtitle && <p><HighlightText text={subtitle} query={query} /></p>}
      </div>
      {action && (
        <button type="button" className="sd-pill" style={{ background: tone }} onClick={onAction}>
          <HighlightText text={action} query={query} /> →
        </button>
      )}
    </div>
  );
}

/* ---------- HERO ---------- */
function Hero({ onExplore, query }) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [direction, setDirection] = useState(1);
  const [previousSlide, setPreviousSlide] = useState(null);
  const slideBeforeSearch = React.useRef(null);
  const slideMatches = HERO_SLIDES.map((item, index) => ({
    item,
    index,
    matches: matchesSearch(
      query,
      item.exam,
      item.artDescription,
      item.title,
      item.subtitle,
      item.key === "welcome" ? HERO_SEARCHABLE_TEXT : [HERO_COPY.brand, HERO_COPY.portal],
      `Show ${item.exam}`,
    ),
  })).filter((entry) => entry.matches);
  const titleMatches = sectionTitleMatches(query, "Student Dashboard");
  const slideCount = HERO_SLIDES.length;
  const activeIndex = slide;
  const activeSlide = HERO_SLIDES[activeIndex];

  useEffect(() => {
    if (query) {
      if (slideBeforeSearch.current === null) slideBeforeSearch.current = slide;
      if (slideMatches.length) {
        const matchIndex = slideMatches[0].index;
        if (matchIndex !== slide) {
          setPreviousSlide(slide);
          setDirection(matchIndex >= slide ? 1 : -1);
          setSlide(matchIndex);
        }
      }
      return undefined;
    }

    if (slideBeforeSearch.current !== null) {
      const previousSlide = slideBeforeSearch.current;
      slideBeforeSearch.current = null;
      if (previousSlide !== slide) {
        setPreviousSlide(slide);
        setDirection(previousSlide >= slide ? 1 : -1);
        setSlide(previousSlide);
      }
    }
  }, [query, slide, slideMatches.length]);

  useEffect(() => {
    if (paused || query) return undefined;
    const timer = window.setInterval(() => {
      setPreviousSlide(slide);
      setDirection(1);
      setSlide((slide + 1) % slideCount);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paused, query, slide, slideCount]);

  const changeSlide = (index, nextDirection) => {
    if (index === slide) return;
    setPreviousSlide(slide);
    setDirection(nextDirection);
    setSlide(index);
  };

  const moveSlide = (offset) => {
    changeSlide((slide + offset + slideCount) % slideCount, offset);
  };

  const goToSlide = (index) => {
    const forwardDistance = (index - slide + slideCount) % slideCount;
    const nextDirection = forwardDistance <= slideCount / 2 ? 1 : -1;
    changeSlide(index, nextDirection);
  };

  const hidden = Boolean(query && !titleMatches && slideMatches.length === 0);

  return (
    <div className="sd-hero sd-hero-pop-in" data-dashboard-section hidden={hidden} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="sd-hero-track">
        {HERO_SLIDES.map((s, i) => {
          const isActive = i === slide;
          const isLeaving = i === previousSlide;
          const slideOffset = isActive ? 0 : isLeaving ? -direction * 100 : direction * 100;
          return (
          <div
            className={`sd-hero-slide sd-hero-slide-${s.key}${isActive ? " is-active" : ""}${isLeaving ? " is-leaving" : ""}`}
            key={s.key}
            style={{ "--slide-offset": `${slideOffset}%` }}
            aria-hidden={!isActive}
            onTransitionEnd={(event) => {
              if (isActive && event.propertyName === "transform") setPreviousSlide(null);
            }}
          >
            {s.backgroundImage && <Photo className="sd-hero-library-img" src={s.backgroundImage} fallback="" />}
            <Photo className={`sd-hero-img${s.key === "welcome" ? " sd-hero-img-welcome" : ""}`} src={s.img} fallback={s.fallback} />
            <div className="sd-hero-content" style={{ "--hero-accent": s.accent, "--hero-end": s.end }}>
              <div className="sd-hero-copy">
                <div className="sd-hero-brand">
                  <GraduationCap size={27} strokeWidth={2} aria-hidden="true" />
                  <strong><HighlightText text={HERO_COPY.brand} query={query} /></strong>
                  <span />
                  <small><HighlightText text={HERO_COPY.portal} query={query} /></small>
                </div>
                {s.key === "welcome" ? (
                  <h1>
                    <span className="sd-hero-welcome-heading">
                      <HighlightText text={`${HERO_COPY.greeting} ${HERO_COPY.student}`} query={query} />
                    </span>
                  </h1>
                ) : (
                  <>
                    <span className="sd-hero-exam-label" style={{ color: s.accent }}>{s.exam} EXAM PREPARATION</span>
                    <h1 className="sd-hero-exam-heading"><HighlightText text={s.title} query={query} /></h1>
                  </>
                )}
                <p><HighlightText text={s.key === "welcome" ? HERO_COPY.subtitle : s.subtitle} query={query} /></p>
                <div className="sd-hero-exam-buttons" role="group" aria-label="Select an exam">
                  {HERO_SLIDES.slice(1).map((exam) => {
                    const examIndex = HERO_SLIDES.indexOf(exam);
                    const selected = activeSlide.key === exam.key;
                    return (
                      <button
                        key={exam.key}
                        type="button"
                        className={`sd-hero-exam-button sd-hero-exam-button-${exam.key}${selected ? " is-selected" : ""}`}
                        aria-pressed={selected}
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => goToSlide(examIndex)}
                      >
                        <HighlightText text={exam.exam} query={query} />
                      </button>
                    );
                  })}
                </div>
                {s.key === "welcome" && (
                  <button
                    type="button"
                    className="sd-hero-cta"
                    tabIndex={isActive ? 0 : -1}
                    onClick={onExplore}
                  >
                    <HighlightText text={HERO_COPY.cta} query={query} />
                    <ArrowRight size={25} strokeWidth={2} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
          );
        })}
      </div>
      <button className="sd-hero-arrow sd-hero-arrow-prev" type="button" aria-label="Previous slide" onClick={() => moveSlide(-1)}><ChevronLeft size={28} strokeWidth={2} aria-hidden="true" /></button>
      <button className="sd-hero-arrow sd-hero-arrow-next" type="button" aria-label="Next slide" onClick={() => moveSlide(1)}><ChevronRight size={28} strokeWidth={2} aria-hidden="true" /></button>
      <div className="sd-dots">
        {HERO_SLIDES.map((h, i) => (
          <button key={h.key} type="button" aria-label={`Show ${h.exam} slide`} aria-current={activeIndex === i ? "true" : undefined} className={activeIndex === i ? "on" : ""} style={activeIndex === i ? { background: activeSlide.accent } : undefined} onClick={() => goToSlide(i)} />
        ))}
      </div>
    </div>
  );
}

/* ---------- 1. Choose your exam ---------- */
function ChooseExam({ onStartExam, query }) {
  const titleMatches = sectionTitleMatches(query, "Choose Your Exam", "Select your target exam and start your preparation");
  const exams = titleMatches ? EXAMS : EXAMS.filter((exam) => matchesSearch(query, exam.name, exam.sub, "Start Now"));
  const hidden = Boolean(query && exams.length === 0);

  return (
    <Card hidden={hidden} accent={["#8B5CF6", "#5B3CF0"]} bg={["#FFFFFF", "#F6F4FF"]} className="sd-full">
      <CardHead icon="🎯" title="Choose Your Exam" subtitle="Select your target exam and start your preparation" tone="#6D45F0" query={query} />
      <div className="sd-exams">
        {exams.map((e) => (
         <div
  className={`sd-exam sd-exam-${e.name.toLowerCase()}`}
  key={e.name}
  style={{ borderColor: e.line + "66", "--glow": e.line }}
>
            <Photo className="sd-exam-img" src={e.img} fallback={e.icon} />
            <div className="sd-exam-body" style={{ background: grad(e.tint, 180) }}>
              <span className="sd-exam-badge" style={{ borderColor: e.line }}>{e.icon}</span>
              <h4><HighlightText text={e.name} query={query} /></h4>
              <p><HighlightText text={e.sub} query={query} /></p>
              <div className="sd-divider">
                <span style={{ background: e.line + "66" }} />
                <i style={{ background: e.line }} />
                <span style={{ background: e.line + "66" }} />
              </div>
<GradBtn
  title={<HighlightText text="Start Now" query={query} />}
  colors={e.btn}
  small
  onClick={() => onStartExam(e)}
/>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------- 2. Upcoming Exam ---------- */

const EXAM_TIME_ZONE_LABEL = EXAM_TIME_ZONE;

function getTodayInExamTimeZone() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: EXAM_TIME_ZONE_LABEL,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date())
      .filter((part) => part.type !== "literal")
      .map(({ type, value }) => [type, value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function formatExamDateTime(timestamp, options) {
  if (!Number.isFinite(timestamp)) return "Not provided";
  return new Intl.DateTimeFormat("en-IN", {
    ...options,
    timeZone: EXAM_TIME_ZONE_LABEL,
  }).format(new Date(timestamp));
}

function formatCountdown(timestamp, now) {
  const seconds = Math.max(0, Math.floor((timestamp - now) / 1000));
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  return `${days}d ${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0")}m ${String(remainingSeconds).padStart(2, "0")}s`;
}

function getExamIdentity(examName = "") {
  const name = typeof examName === "string" ? examName : "";
  const identity = name.match(/\b(JEE|NEET|CET|FMGE)\b/i)?.[0]?.toUpperCase();
  if (identity) return identity;
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "EX";
}

const UPCOMING_STATUS_FILTERS = ["All", "Scheduled", "Upcoming", "Rescheduled"];

function UpcomingExamsModal({ bookings, focusedBooking, closing, onClose }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const closeButtonRef = React.useRef(null);
  const dialogRef = React.useRef(null);
  const closeHandlerRef = React.useRef(onClose);
  closeHandlerRef.current = onClose;
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const contentScroller = document.querySelector(".xh-content");
    const previousContentOverflow = contentScroller?.style.overflowY;
    document.body.style.overflow = "hidden";
    if (contentScroller) contentScroller.style.overflowY = "hidden";
    closeButtonRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeHandlerRef.current();
      if (event.key === "Tab") {
        const focusable = [...(dialogRef.current?.querySelectorAll(
          'button:not(:disabled), input:not(:disabled), select:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'
        ) || [])].filter((element) => !element.hidden);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (contentScroller) contentScroller.style.overflowY = previousContentOverflow;
      previousFocus?.focus?.();
    };
  }, []);

  const upcomingBookings = useMemo(() => bookings
    .map((booking) => ({
      booking,
      timestamp: getScheduledExamTimestamp(booking),
      status: getBookingStatus(booking, now),
    }))
    .filter(({ timestamp, status }) => (
      Number.isFinite(timestamp) &&
      timestamp > now &&
      ["Scheduled", "Upcoming", "Rescheduled"].includes(status)
    ))
    .sort((left, right) => left.timestamp - right.timestamp),
  [bookings, now]);

  const visibleBookings = upcomingBookings.filter(({ booking, status, timestamp }) => {
    const matchesStatus = statusFilter === "All" || status === statusFilter;
    const matchesQuery = matchesSearch(
      search,
      booking.exam,
      formatExamDateTime(timestamp, { dateStyle: "medium", timeStyle: "short" }),
      booking.mode,
      booking.durationMinutes,
      booking.totalMarks,
      status
    );
    return matchesStatus && matchesQuery;
  });

  return (
    <div
      className={`exam-list-overlay${closing ? " is-closing" : ""}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="exam-list-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="exam-list-title"
        aria-describedby="exam-list-description"
      >
        <header className="exam-list-header">
          <div>
            <span className="exam-list-eyebrow">YOUR SCHEDULE</span>
            <h2 id="exam-list-title">Upcoming Exams</h2>
            <p id="exam-list-description">Review your confirmed upcoming examinations.</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="exam-list-close"
            aria-label="Close upcoming exams"
            onClick={onClose}
          >
            <X size={19} aria-hidden="true" />
          </button>
        </header>

        {focusedBooking && (
          <p className="exam-list-selection">
            Showing details for <strong>{focusedBooking.exam || "Scheduled examination"}</strong>
          </p>
        )}

        <div className="exam-list-toolbar">
          <label className="exam-list-search">
            <Search size={17} aria-hidden="true" />
            <span className="exam-list-sr-only">Search upcoming exams</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search exams..."
            />
          </label>
          <label className="exam-list-filter">
            <span>Status</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              {UPCOMING_STATUS_FILTERS.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>
        </div>

        <div className="exam-list-results" aria-live="polite">
          {visibleBookings.length ? (
            visibleBookings.map(({ booking, timestamp, status }) => {
              const duration = Number(booking.durationMinutes);
              const durationLabel = Number.isFinite(duration) && duration > 0
                ? `${duration} min`
                : "Not provided";
              const isFocused = focusedBooking?.id != null &&
                booking.id != null &&
                String(booking.id) === String(focusedBooking.id);
              return (
                <article
                  className={`exam-list-record${isFocused ? " is-focused" : ""}`}
                  key={booking.id || `${booking.exam}-${timestamp}`}
                >
                  <div className="exam-list-record-heading">
                    <h3>{booking.exam || "Scheduled examination"}</h3>
                    <span className={`exam-list-status status-${status.toLowerCase().replace(/\s+/g, "-")}`}>
                      <i aria-hidden="true" />{status}
                    </span>
                  </div>
                  <dl className="exam-list-details">
                    <div><dt>Exam date &amp; time</dt><dd>{formatExamDateTime(timestamp, { dateStyle: "medium", timeStyle: "short" })}</dd></div>
                    <div><dt>Mode</dt><dd>{booking.mode || "Not provided"}</dd></div>
                    <div><dt>Duration</dt><dd>{durationLabel}</dd></div>
                    <div><dt>Total marks</dt><dd>{booking.totalMarks ?? "Not provided"}</dd></div>
                  </dl>
                </article>
              );
            })
          ) : (
            <div className="exam-list-empty">
              <CalendarDays size={25} aria-hidden="true" />
              <strong>{upcomingBookings.length ? "No matching exams" : "No upcoming exams"}</strong>
              <span>{upcomingBookings.length ? "Try another search or status filter." : "Your scheduled exams will appear here."}</span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Upcoming({ go, query, bookings, loading, error, onRetry, onOpenAll, onOpenDetails }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const nextBooking = useMemo(() => bookings
    .filter((booking) => {
      const timestamp = getScheduledExamTimestamp(booking);
      return (
        ["Scheduled", "Upcoming", "Rescheduled"].includes(getBookingStatus(booking, now)) &&
        Number.isFinite(timestamp) &&
        timestamp > now
      );
    })
    .sort((left, right) => getScheduledExamTimestamp(left) - getScheduledExamTimestamp(right))[0] || null,
  [bookings, now]);
  const examTime = nextBooking ? getScheduledExamTimestamp(nextBooking) : NaN;
  const durationMinutes = Number(nextBooking?.durationMinutes);
  const durationLabel = nextBooking?.durationMinutes != null &&
    nextBooking.durationMinutes !== "" &&
    Number.isFinite(durationMinutes) &&
    durationMinutes > 0
    ? `${durationMinutes} min`
    : "Not provided";
  const examName = typeof nextBooking?.exam === "string" && nextBooking.exam.trim()
    ? nextBooking.exam
    : "Scheduled examination";
  const countdown = formatCountdown(examTime, now);
  const countdownUnits = countdown.split(" ").map((part) => {
    const unit = part.slice(-1);
    const labels = { d: "DAYS", h: "HOURS", m: "MIN", s: "SEC" };
    return { value: part.slice(0, -1), label: labels[unit] };
  });
  const hidden = Boolean(query && !matchesSearch(
    query,
    "Upcoming Exam",
    "Your next confirmed scheduled exam",
    "View All",
    nextBooking?.exam,
    nextBooking?.mode,
    nextBooking?.date,
    nextBooking?.time,
    nextBooking?.status,
    nextBooking?.durationMinutes,
    nextBooking?.totalMarks
  ));

  return (
    <section
      className={`dash-design-card upcoming-design${nextBooking ? " has-upcoming-exam" : ""}`}
      data-dashboard-section
      hidden={hidden}
      onClick={(event) => {
        if (event.target.closest("button, a, input, select, [role='button']")) return;
        if (!loading && !error && nextBooking) onOpenDetails(nextBooking);
      }}
    >
      <div className="dash-design-heading">
        <div className="dash-design-icon blue-icon"><CalendarDays size={22} strokeWidth={1.8} aria-hidden="true" /></div>
        <div className="dashboard-card-title">
          <h3>Upcoming Exam</h3>
          <span>Your next confirmed exam</span>
        </div>
        <button type="button" className="dashboard-view-all" onClick={onOpenAll}>
          View All <ArrowRight size={15} aria-hidden="true" />
        </button>
      </div>

      {loading ? (
        <div className="upcoming-state" role="status">Loading your schedule…</div>
      ) : error ? (
        <div className="upcoming-state upcoming-error" role="alert">
          <p>{error}</p>
          <button type="button" className="dashboard-text-button" onClick={onRetry}>Try again</button>
        </div>
      ) : nextBooking ? (
        <>
          <div
            className="upcoming-exam-info"
            role="button"
            tabIndex={0}
            aria-label={`View details for ${examName}`}
            onClick={() => onOpenDetails(nextBooking)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onOpenDetails(nextBooking);
              }
            }}
          >
            <div className={`exam-brand-mark exam-brand-${getExamIdentity(nextBooking.exam).toLowerCase()}`} aria-hidden="true">
              <GraduationCap size={20} />
              <span>{getExamIdentity(nextBooking.exam)}</span>
            </div>
            <div className="upcoming-exam-name">
              <span className="upcoming-kicker">NEXT ON YOUR SCHEDULE</span>
              <h2>{examName}</h2>
              <span className="upcoming-status"><i />{getBookingStatus(nextBooking, now)}</span>
            </div>
            <div className="upcoming-countdown" role="timer" aria-label={`Time until exam: ${countdown}`} aria-live="off">
              {countdownUnits.map(({ value, label }, index) => (
                <React.Fragment key={label}>
                  {index > 0 && <span className="countdown-separator" aria-hidden="true">|</span>}
                  <span className="countdown-unit">
                    <strong>{value.padStart(2, "0")}</strong>
                    <small>{label}</small>
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="upcoming-exam-details">
            <div className="upcoming-detail">
              <CalendarDays size={18} aria-hidden="true" />
              <div><span>Date &amp; time</span><strong>{formatExamDateTime(examTime, { dateStyle: "medium", timeStyle: "short" })}</strong></div>
            </div>
            <div className="upcoming-detail">
              <Clock3 size={18} aria-hidden="true" />
              <div><span>Mode · Duration</span><strong>{(typeof nextBooking.mode === "string" && nextBooking.mode) || "Not provided"} · {durationLabel}</strong></div>
            </div>
            <div className="upcoming-detail">
              <BarChart3 size={18} aria-hidden="true" />
              <div><span>Total marks</span><strong>{nextBooking.totalMarks ?? "Not provided"}</strong></div>
            </div>
          </div>
        </>
      ) : (
        <div className="upcoming-empty">
          <span className="upcoming-empty-icon"><CalendarClock size={26} aria-hidden="true" /></span>
          <strong>No upcoming exams yet</strong>
          <span>Schedule an exam to see its details and countdown here.</span>
          <button type="button" className="dashboard-text-button" onClick={() => go("Schedule")}>
            Schedule Exam <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------- 3. Schedule Your Exam ---------- */

function ScheduleCard({ go, query, onScheduled }) {
  const [exam, setExam] = useState("");
  const [mode] = useState("Online");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");
  const [scheduled, setScheduled] = useState(false);
  const [saving, setSaving] = useState(false);
  const hidden = Boolean(query && !matchesSearch(
    query,
    "Schedule Your Exam",
    "Select Exam",
    "Exam Mode",
    "Online",
    "Select Date",
    "Select Time",
    ...EXAMS.map((item) => item.name),
    "Schedule Exam"
  ));

  const updateField = (setter) => (event) => {
    setter(event.target.value);
    setMessage("");
    setScheduled(false);
  };

  const handleSchedule = async (event) => {
    event.preventDefault();
    setMessage("");
    setScheduled(false);
    if (!exam) return setMessage("Select an exam to continue.");
    if (!mode) return setMessage("Select an exam mode to continue.");
    if (!date || !time) return setMessage("Choose an exam date and time.");

    const scheduledAt = getExamDateTimeTimestamp(date, time, EXAM_TIME_ZONE);
    if (!Number.isFinite(scheduledAt)) return setMessage("Enter a valid exam date and time.");
    if (scheduledAt <= Date.now()) return setMessage("Choose a future date and time.");

    const id = typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `booking-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const booking = {
      id,
      studentId: getCurrentStudentId(),
      exam,
      mode,
      date,
      time,
      timeZone: EXAM_TIME_ZONE,
      scheduledAt: new Date(scheduledAt).toISOString(),
      status: "Scheduled",
      createdAt: new Date().toISOString(),
    };

    setSaving(true);
    try {
      const saveError = await saveScheduledExam(booking);
      if (saveError) {
        setMessage(saveError);
        return;
      }
      setScheduled(true);
      onScheduled();
    } catch (saveError) {
      setMessage(saveError?.message || "Unable to schedule this exam.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="dash-design-card schedule-design" data-dashboard-section hidden={hidden}>
      <div className="dash-design-heading">
        <div className="dash-design-icon purple-icon"><CalendarClock size={22} strokeWidth={1.8} aria-hidden="true" /></div>
        <div className="dashboard-card-title">
          <h3>Schedule Your Exam</h3>
          <span>Choose a time that works for you</span>
        </div>
      </div>

      <form className="schedule-form dashboard-schedule-form" onSubmit={handleSchedule}>
        <div className="schedule-field">
          <label htmlFor="dashboard-schedule-exam">Select Exam</label>
          <select id="dashboard-schedule-exam" value={exam} onChange={updateField(setExam)} required>
            <option value="">Choose an examination</option>
            {EXAMS.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
          </select>
        </div>

        <fieldset className="schedule-mode-field">
          <legend>Exam Mode</legend>
          <div className="schedule-mode-options">
            <span className="schedule-mode-option is-selected">Online</span>
          </div>
        </fieldset>

        <div className="schedule-date-time">
          <div className="schedule-field">
            <label htmlFor="dashboard-schedule-date">Date</label>
            <input id="dashboard-schedule-date" type="date" min={getTodayInExamTimeZone()} value={date} onChange={updateField(setDate)} required />
          </div>
          <div className="schedule-field">
            <label htmlFor="dashboard-schedule-time">Time</label>
            <input id="dashboard-schedule-time" type="time" value={time} onChange={updateField(setTime)} required />
          </div>
        </div>

        {message && <p className="schedule-feedback is-error" role="alert">{message}</p>}
        {scheduled && (
          <p className="schedule-feedback is-success" role="status">
            <CheckCircle2 size={16} aria-hidden="true" /> Exam scheduled.{" "}
            <button type="button" onClick={() => go("MySchedule")}>View schedule</button>
          </p>
        )}

        <button type="submit" className="dash-design-button schedule-button" disabled={saving}>
          <span>{saving ? "Scheduling…" : "Schedule Exam"}</span>
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}

/* ---------- 4. Quick Actions ---------- */

function QuickActions({ go, query }) {
  const visibleActions = QUICK_ACTIONS.filter((action) => matchesSearch(query, action.title, action.desc, action.meta));
  const hidden = Boolean(query && visibleActions.length === 0);

  return (
    <section className="dash-design-card quick-design" data-dashboard-section hidden={hidden}>
      <div className="dash-design-heading">
        <div className="dash-design-icon green-icon"><Zap size={22} strokeWidth={1.8} aria-hidden="true" /></div>
        <div className="dashboard-card-title">
          <h3>Quick Actions</h3>
          <span>Shortcuts to your study tools</span>
        </div>
      </div>

      <div className="quick-action-grid">
        {visibleActions.map((action) => {
          const ActionIcon = action.icon;
          return (
            <button
              type="button"
              key={action.title}
              className={`quick-action-tile ${action.color}`}
              onClick={() => go(action.screen)}
            >
              <span className="quick-action-icon"><ActionIcon size={22} strokeWidth={1.8} aria-hidden="true" /></span>
              <strong>{action.title}</strong>
              <span className="quick-action-description">{action.desc}</span>
              <span className="quick-action-meta">{action.meta}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
/* ---------- Dashboard Feature Cards ---------- */
function DashboardFeatureCards({ go, query }) {
  const cards = [
    {
      title: "Mock Tests",
      desc: "Practice with real exam-pattern tests.",
      icon: "📝",
      button: "Start Practice",
      screen: "MockTests",
      colors: ["#E9F2FF", "#D2E4FF"],
      accent: "#1685FF",
    },
    {
      title: "My Results",
      desc: "Review your scores and track progress.",
      icon: "🏆",
      button: "View Results",
      screen: "Results",
      colors: ["#F1EBFF", "#DFD2FF"],
      accent: "#7952E8",
    },
    {
      title: "My Schedule",
      desc: "Manage your upcoming exam schedule.",
      icon: "📅",
      button: "View Schedule",
      screen: "MySchedule",
      colors: ["#E5F8F2", "#C9EFE2"],
      accent: "#0B9B78",
    },
  ];

  const visibleCards = cards.filter((card) =>
    matchesSearch(query, card.title, card.desc, card.button)
  );

  const hidden = Boolean(query && visibleCards.length === 0);

  return (
    <>
      {visibleCards.map((card) => (
        <Card
          key={card.title}
          hidden={hidden}
          accent={[card.accent, card.accent]}
          className="sd-feature-card"
        >
          <div className="sd-feature-content">
            <div
              className="sd-feature-icon"
              style={{ background: grad(card.colors) }}
            >
              {card.icon}
            </div>

            <h3>
              <HighlightText text={card.title} query={query} />
            </h3>

            <p>
              <HighlightText text={card.desc} query={query} />
            </p>

            <GradBtn
              title={card.button}
              colors={[card.accent, card.accent]}
              small
              onClick={() => go(card.screen)}
            />
          </div>
        </Card>
      ))}
    </>
  );
}

/* ---------- 5. Calendar ---------- */
function CalendarCard({ query }) {
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState("2026-11-15");
  const cursorBeforeSearch = React.useRef(null);
  const eventRecords = Object.entries(EXAM_DAYS).map(([date, title]) => {
    const [year, month, day] = date.split("-").map(Number);
    const formattedDate = new Date(year, month - 1, day).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const fullDate = new Date(year, month - 1, day).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    return { date, title, year, month, day, formattedDate, fullDate };
  });
  const matchingEvents = eventRecords.filter((event) => matchesSearch(query, event.date, event.title, event.formattedDate, event.fullDate));
  const monthIndex = MONTH_NAMES.findIndex((month) => matchesSearch(query, month));
  const queryYear = Number(query.match(/\b(?:19|20)\d{2}\b/)?.[0]) || cursor.getFullYear();
  const calendarTarget = matchingEvents.length > 0
    ? new Date(matchingEvents[0].year, matchingEvents[0].month - 1, 1)
    : monthIndex >= 0
      ? new Date(queryYear, monthIndex, 1)
      : null;
  const y = cursor.getFullYear();
  const m = cursor.getMonth();
  const now = new Date();
  const monthLabel = cursor.toLocaleString("en-US", { month: "long", year: "numeric" });
  const titleMatches = sectionTitleMatches(query, "Calendar", "Plan your schedule");
  const monthMatches = matchesSearch(query, monthLabel);
  const staticMatches = matchesSearch(query, "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today", "Selected", "Exam", "Previous month", "Next month");

  useEffect(() => {
    if (!query) {
      if (cursorBeforeSearch.current) {
        setCursor(cursorBeforeSearch.current);
        cursorBeforeSearch.current = null;
      }
      return;
    }

    if (!calendarTarget) return;
    if (cursorBeforeSearch.current === null) cursorBeforeSearch.current = cursor;
    if (cursor.getFullYear() !== calendarTarget.getFullYear() || cursor.getMonth() !== calendarTarget.getMonth()) {
      setCursor(calendarTarget);
    }
  }, [query, calendarTarget?.getTime()]);

  const cells = useMemo(() => {
    const first = new Date(y, m, 1).getDay();
    const total = new Date(y, m + 1, 0).getDate();
    const list = [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
    while (list.length % 7 !== 0) list.push(null);
    return list;
  }, [y, m]);

  const iso = (d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const matchingDays = cells.filter((day) => {
    if (day === null) return false;
    const date = iso(day);
    const event = EXAM_DAYS[date];
    const formattedDate = new Date(y, m, day).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const fullDate = new Date(y, m, day).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    return matchesSearch(query, day, date, formattedDate, fullDate, event || "");
  });
  const hasCalendarMatch = titleMatches || monthMatches || monthIndex >= 0 || staticMatches || matchingDays.length > 0;
  const hidden = Boolean(query && !hasCalendarMatch);
  const visibleEvents = titleMatches || monthMatches
    ? eventRecords.filter((event) => event.year === y && event.month - 1 === m)
    : matchingEvents;

  return (
    <Card hidden={hidden} accent={["#7B5CFF", "#3B7BFF"]} bg={["#FFFFFF", "#F3F1FF"]}>
      <CardHead icon="🗓️" title="Calendar" subtitle="Plan your schedule" tone="#7B5CFF" query={query} />
      <div className="sd-monthbar">
        <span>📅</span>
        <b><HighlightText text={monthLabel} query={query} /></b>
        <button type="button" aria-label="Previous month" onClick={() => setCursor(new Date(y, m - 1, 1))}>‹</button>
        <button type="button" aria-label="Next month" onClick={() => setCursor(new Date(y, m + 1, 1))}>›</button>
      </div>
      <div className="sd-cal">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <span className="sd-cal-h" key={d}><HighlightText text={d} query={query} /></span>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <span key={i} />;
          const key = iso(d);
          const today = d === now.getDate() && m === now.getMonth() && y === now.getFullYear();
          const sel = selected === key;
          const eventName = EXAM_DAYS[key];
          const shortDate = new Date(y, m, d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
          const longDate = new Date(y, m, d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
          const dateMatch = matchesSearch(query, d, key, shortDate, longDate, eventName || "");
          const eventLabel = eventName ? `${eventName} ${longDate}` : "";
          return (
            <button type="button" key={i} title={eventLabel || undefined} aria-label={eventLabel || String(d)} className={`sd-day${today ? " today" : ""}${sel ? " sel" : ""}${eventName ? " ev" : ""}${query && dateMatch ? " sd-search-item-match" : ""}`} style={query && !titleMatches && !monthMatches && !staticMatches && !dateMatch ? { visibility: "hidden" } : undefined} onClick={() => setSelected(key)}>
              <HighlightText text={d} query={query} />
              {(today || sel || eventName) && <i />}
            </button>
          );
        })}
      </div>
      <div className="sd-legend">
        <span><i style={{ background: "#6957FF" }} /><HighlightText text="Today" query={query} /></span>
        <span><i style={{ background: "#FFB020" }} /><HighlightText text="Selected" query={query} /></span>
        <span><i style={{ background: "#FFF3D9", border: "1px solid #C87800" }} /><HighlightText text="Exam" query={query} /></span>
      </div>
      {visibleEvents.length > 0 && query && (
        <div className="sd-calendar-search-results">
          {visibleEvents.map((event) => (
            <span key={event.date} data-dashboard-item>
              <HighlightText text={event.title} query={query} /> — <HighlightText text={event.fullDate} query={query} />
            </span>
          ))}
        </div>
      )}
    </Card>
  );
}

/* ---------- 6. Exam status ---------- */
function ExamStatus({ go, query }) {
  const titleMatches = sectionTitleMatches(query, "Exam Status", "Track your exam progress", "View All");
  const statuses = titleMatches ? STATUS : STATUS.filter((status) => matchesSearch(query, status.label, status.value, status.sub));
  const hidden = Boolean(query && statuses.length === 0);

  return (
    <Card hidden={hidden} accent={["#2A9BFF", "#16C79A"]} bg={["#FFFFFF", "#F0F6FF"]}>
      <CardHead icon="📈" title="Exam Status" subtitle="Track your exam progress" action="View All" onAction={() => go("Results")} tone="#1D8AE8" query={query} />
      <div className="sd-status">
        {statuses.map((t) => (
          <button type="button" key={t.label} className="sd-stile" style={{ background: grad(t.grad) }} onClick={() => go(t.screen)}>
            <span className="sd-sart">{t.art}</span>
            <span className="sd-stext">
              <small><HighlightText text={t.label} query={query} /></small>
              <b><HighlightText text={t.value} query={query} /></b>
              <em><HighlightText text={t.sub} query={query} /></em>
            </span>
            <span className="sd-sarrow" style={{ background: t.arrow }}>→</span>
          </button>
        ))}
      </div>
    </Card>
  );
}

/* ---------- 7. Subscription status ---------- */
function SubscriptionCard({ go, query }) {
  const titleMatches = sectionTitleMatches(query, "Subscription Status", "Your current plan and benefits", "View Plan");
  const features = titleMatches
    ? SUB_FEATS
    : SUB_FEATS.filter(([, first, second]) => matchesSearch(query, first, second));
  const validityParts = SUB.validTill.split(" ");
  const validityVariants = dateSearchVariants(validityParts[0], validityParts[1], validityParts[2]);
  const planMatches = !query || matchesSearch(query, SUB.plan, SUB.validTill, validityVariants, "Valid till", "Active", "View Plan");
  const perks = titleMatches
    ? SUB_PERKS
    : SUB_PERKS.filter((perk) => matchesSearch(query, perk.title, perk.desc, perk.cta));
  const benefitMatches = titleMatches ? [] : BENEFITS.filter((benefit) => matchesSearch(query, benefit.text));
  const hidden = Boolean(query && !planMatches && features.length === 0 && perks.length === 0 && benefitMatches.length === 0);

  return (
    <Card hidden={hidden} className="sd-subscription-card" accent={["#B8CDE5", "#B8CDE5"]}>
      <CardHead icon={<Crown size={22} strokeWidth={1.8} aria-hidden="true" />} title="Subscription Status" subtitle="Your current plan and benefits" action="View Plan" onAction={() => go("Subscriptions")} tone="#5579A6" query={query} />
      {(planMatches || features.length > 0) && <div className="sd-subbanner">
        <div className="sd-crown"><Crown size={31} strokeWidth={1.6} aria-hidden="true" /></div>
        <span className="sd-banner-sep light" />
        <div className="sd-submain">
          <span className="sd-subtag"><HighlightText text={SUB.plan} query={query} /></span>
          <h4><HighlightText text={SUB.plan} query={query} /></h4>
          <p><CalendarDays size={14} aria-hidden="true" /> <HighlightText text="Valid till:" query={query} /> <b><HighlightText text={query && matchesSearch(query, validityVariants[1]) ? validityVariants[1] : SUB.validTill} query={query} /></b></p>
          <div className="sd-feats">
            {features.map(([, a, b]) => {
              const BenefitIcon = SUB_BENEFIT_ICONS[a] || CheckCircle2;
              return (
                <div key={b}>
                  <BenefitIcon size={17} strokeWidth={1.8} aria-hidden="true" />
                  <small><HighlightText text={a} query={query} /><br /><HighlightText text={b} query={query} /></small>
                </div>
              );
            })}
          </div>
        </div>
        <span className="sd-active"><CheckCircle2 size={13} aria-hidden="true" /><HighlightText text="Active" query={query} /></span>
        <Link className="sd-subbanner-link" to={ROUTES.Subscriptions} aria-label="Open Premium Plan subscription" />
      </div>}
      <div className="sd-perks">
        {perks.map((p) => {
          const PerkIcon = SUB_PERK_ICONS[p.title] || CheckCircle2;
          return (
            <div key={p.title} className={`sd-perk${p.title === "Premium Plan" ? " is-premium" : p.title === "Settings" ? " is-settings" : " is-free"}`} style={{ background: p.tint, "--perk-border": p.line }}>
              <span className="sd-perk-art" style={{ color: p.color }}><PerkIcon size={29} strokeWidth={1.8} aria-hidden="true" /></span>
              <strong><HighlightText text={p.title} query={query} /></strong>
              <small><HighlightText text={p.desc} query={query} /></small>
              <Link className="sd-perk-card-link" to={ROUTES[p.screen]} aria-label={`Open ${p.title}`} />
              <button type="button" className="sd-perk-btn" onClick={() => go(p.screen)}>
                <HighlightText text={p.cta} query={query} />
              </button>
            </div>
          );
        })}
      </div>
      {query && benefitMatches.length > 0 && (
        <div className="sd-sub-search-results">
          {benefitMatches.map((benefit) => (
            <span key={benefit.text}><HighlightText text={benefit.text} query={query} /></span>
          ))}
        </div>
      )}
    </Card>
  );
}

/* ---------- 8. Performance overview ---------- */
function findPerformanceMatches(query) {
  if (!query) return [];
  const entries = Object.entries(PERF);
  const exactRange = entries.find(([range]) => range.toLocaleLowerCase() === query.toLocaleLowerCase());
  if (exactRange) {
    return [{ range: exactRange[0], matchesRange: true, matchingPoints: [], matchingTicks: [] }];
  }
  return entries.flatMap(([range, data]) => {
    const matchesRange = matchesSearch(query, range);
    const matchingPoints = data.labels
      .map((label, index) => ({ label, index, attempts: data.attempts[index], results: data.results[index] }))
      .filter((point) => matchesSearch(
        query,
        point.label,
        point.attempts,
        fmtK(point.attempts),
        `Attempts ${point.attempts}`,
        `Attempts ${fmtK(point.attempts)}`,
        point.results,
        fmtK(point.results),
        `Results ${point.results}`,
        `Results ${fmtK(point.results)}`,
      ));
    const matchingTicks = data.ticks.filter((tick) => matchesSearch(query, tick, fmtK(tick)));
    return matchesRange || matchingPoints.length || matchingTicks.length
      ? [{ range, matchesRange, matchingPoints, matchingTicks }]
      : [];
  });
}

function Performance({ query }) {
  const [range, setRange] = useState("Year");
  const [picked, setPicked] = useState(null);
  const [hover, setHover] = useState(null);
  const chartStateBeforeSearch = React.useRef(null);
  const performanceMatches = findPerformanceMatches(query);
  const selectedSearchRange = performanceMatches[0];
  const titleMatches = sectionTitleMatches(query, "Performance Overview");
  const legendMatches = matchesSearch(query, "Success Rate", "Total Attempts", "Total Results", "Attempts", "Results", "Performance chart");

  useEffect(() => {
    if (!query) {
      if (chartStateBeforeSearch.current !== null) {
        setRange(chartStateBeforeSearch.current.range);
        setPicked(chartStateBeforeSearch.current.picked);
        setHover(chartStateBeforeSearch.current.hover);
        chartStateBeforeSearch.current = null;
      } else {
        setPicked(null);
        setHover(null);
      }
      return;
    }

    if (!selectedSearchRange) return;
    if (chartStateBeforeSearch.current === null) {
      chartStateBeforeSearch.current = { range, picked, hover };
    }
    setRange(selectedSearchRange.range);
    setPicked(selectedSearchRange.matchingPoints[0]?.index ?? null);
    setHover(null);
  }, [query, selectedSearchRange?.range, selectedSearchRange?.matchingPoints[0]?.index]);

  const hidden = Boolean(query && !titleMatches && !legendMatches && performanceMatches.length === 0);

  const D = PERF[range];
  const n = D.labels.length;
  const active = Math.min(hover ?? picked ?? n - 1, n - 1);
  const totalAttempts = D.attempts.reduce((total, value) => total + value, 0);
  const totalResults = D.results.reduce((total, value) => total + value, 0);
  const successRate = totalAttempts ? Math.round((totalResults / totalAttempts) * 100) : 0;
  const numberFormat = new Intl.NumberFormat("en-US");

  const W = 640, H = 270, L = 44, R = 18, T = 46, B = 34;
  const x = (i) => L + (i * (W - L - R)) / (n - 1);
  const y = (v) => T + (H - T - B) * (1 - v / D.max);
  const pa = D.attempts.map((v, i) => ({ x: x(i), y: y(v) }));
  const pr = D.results.map((v, i) => ({ x: x(i), y: y(v) }));
  const la = smoothPath(pa), lr = smoothPath(pr), base = y(0);
  const areaFor = (path, points) => `${path} L ${points[n - 1].x} ${base} L ${points[0].x} ${base} Z`;
  const attemptArea = areaFor(la, pa);
  const resultArea = areaFor(lr, pr);
  const stats = [
    { label: "Success Rate", value: `${successRate}%`, icon: Trophy, tone: "success" },
    { label: "Total Attempts", value: numberFormat.format(totalAttempts), icon: ClipboardCheck, tone: "attempts" },
    { label: "Total Results", value: numberFormat.format(totalResults), icon: Award, tone: "results" },
  ];

  return (
    <Card hidden={hidden} className="sd-performance-card" accent={["#D9DBFF", "#D9DBFF"]}>
      <div className="sd-head sd-performance-head">
        <div className="sd-head-icon sd-performance-heading-icon"><BarChart3 size={23} aria-hidden="true" /></div>
        <div className="sd-head-text"><h3 data-dashboard-title><HighlightText text="Performance Overview" query={query} /></h3></div>
        <label className="sd-perf-period">
          <CalendarDays size={16} aria-hidden="true" />
          <span className="sd-perf-period-label">Time Period</span>
          <select
            aria-label="Time Period"
            value={range}
            onChange={(event) => { setRange(event.target.value); setPicked(null); setHover(null); }}
          >
            {Object.keys(PERF).map((period) => <option key={period} value={period}>{period}</option>)}
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </label>
      </div>

      <div className="sd-performance-stats">
        {stats.map(({ label, value, icon: StatIcon, tone }) => (
          <div className={`sd-performance-stat is-${tone}`} key={label}>
            <span className="sd-performance-stat-icon"><StatIcon size={20} strokeWidth={1.9} aria-hidden="true" /></span>
            <span className="sd-performance-stat-copy">
              <small><HighlightText text={label} query={query} /></small>
              <strong>{value}</strong>
            </span>
          </div>
        ))}
      </div>

      <div className="sd-chart">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Performance chart for ${range}`}>
          <defs>
            <linearGradient id="sdAttemptArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={C_ATT} stopOpacity="0.18" />
              <stop offset="1" stopColor={C_ATT} stopOpacity="0.015" />
            </linearGradient>
            <linearGradient id="sdResultArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={C_RES} stopOpacity="0.16" />
              <stop offset="1" stopColor={C_RES} stopOpacity="0.015" />
            </linearGradient>
          </defs>
          {D.ticks.map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#E6EAF2" />
              <text x={L - 8} y={y(v) + 4} textAnchor="end" className={`sd-axis${query && matchesSearch(query, v, fmtK(v)) ? " on" : ""}`}>{query && matchesSearch(query, v) ? v : fmtK(v)}</text>
            </g>
          ))}
          {pa.map((p, i) => <line key={i} x1={p.x} x2={p.x} y1={y(D.max)} y2={base} stroke="#F0F2F7" />)}
          <line x1={L} x2={L} y1={y(D.max)} y2={base} stroke="#D7DDEA" />
          <line x1={L} x2={W - R} y1={base} y2={base} stroke="#D7DDEA" />
          <line x1={x(active)} x2={x(active)} y1={y(D.max)} y2={base} stroke="rgba(105,87,255,0.28)" strokeWidth="1.5" strokeDasharray="4 4" />
          <path d={attemptArea} fill="url(#sdAttemptArea)" />
          <path d={resultArea} fill="url(#sdResultArea)" />
          <path d={lr} stroke={C_RES} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d={la} stroke={C_ATT} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          {pr.map((p, i) => <circle key={`r${i}`} cx={p.x} cy={p.y} r={i === active ? 6 : 4} fill={C_RES} stroke="#fff" strokeWidth="2" />)}
          {pa.map((p, i) => <circle key={`a${i}`} cx={p.x} cy={p.y} r={i === active ? 6 : 4} fill={C_ATT} stroke="#fff" strokeWidth="2" />)}
          {D.labels.map((lb, i) => (
            <text key={lb} x={x(i)} y={H - 10} textAnchor="middle" className={`sd-axis${i === active || (query && matchesSearch(query, lb)) ? " on" : ""}`}>{lb}</text>
          ))}
          {D.labels.map((lb, i) => (
            <rect key={`z${lb}`} x={x(i) - (W - L - R) / (n - 1) / 2} y={0} width={(W - L - R) / (n - 1)} height={H} fill="transparent" style={{ cursor: "pointer" }}
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onClick={() => setPicked((c) => (c === i ? null : i))} />
          ))}
        </svg>
        {(hover !== null || picked !== null) && (
          <div className="sd-tip" style={{ left: `${Math.min(Math.max((x(active) / W) * 100, 12), 88)}%`, top: `${Math.max((pa[active].y / H) * 100 - 24, 0)}%` }}>
            <b><HighlightText text={D.labels[active]} query={query} /></b>
            <span><i style={{ color: "#B9A8FF" }}>●</i> <HighlightText text="Attempts" query={query} /> <HighlightText text={query && matchesSearch(query, D.attempts[active]) ? D.attempts[active] : fmtK(D.attempts[active])} query={query} /></span>
            <span><i style={{ color: "#7CCBFF" }}>●</i> <HighlightText text="Results" query={query} /> <HighlightText text={query && matchesSearch(query, D.results[active]) ? D.results[active] : fmtK(D.results[active])} query={query} /></span>
          </div>
        )}
      </div>
      {query && performanceMatches.some((match) => match.matchingPoints.length > 0) && (
        <div className="sd-performance-search-results">
          {performanceMatches.flatMap((match) => match.matchingPoints.map((point) => (
            <span key={`${match.range}-${point.label}`}>
              <HighlightText text={match.range} query={query} /> / <HighlightText text={point.label} query={query} />: <HighlightText text={`Attempts ${point.attempts}`} query={query} />, <HighlightText text={`Results ${point.results}`} query={query} />
            </span>
          )))}
        </div>
      )}
    </Card>
  );
}


/* ---------- Subscribe popup ---------- */
function SubscribeModal({ open, selectedPaidExam, onClose, onSubscribe }) {
  if (!open) return null;

  return (
    <div className="sd-modal-bg" onClick={onClose}>
      <div
        className="sd-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="sd-modal-top">
          <button
            type="button"
            className="sd-modal-x"
            onClick={onClose}
            aria-label="Close popup"
          >
            ✕
          </button>

          <div className="sd-modal-crown">👑</div>

          <h3>Subscription Required</h3>

          <p>
            Your {selectedPaidExam?.examName} exam requires a paid attempt.
            Complete the ₹299 payment to schedule your exam.
          </p>

          <h2>₹299</h2>
          <small>One-time exam attempt fee</small>
        </div>

        <div className="sd-modal-body">
          <GradBtn
            title="Pay ₹299"
            colors={["#8B5CF6", "#5B3CF0", "#4A2BD8"]}
            onClick={onSubscribe}
            circle
          />

          <button
            type="button"
            className="sd-later"
            onClick={onClose}
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}


/* ---------- Page ---------- */

export default function StudentDashboard() {
  const navigate = useNavigate();
  const outletContext = useOutletContext();
  const searchQuery = (outletContext?.dashboardSearch || "").trim();
const [selectedPaidExam, setSelectedPaidExam] = useState(null);
const [showSub, setShowSub] = useState(false);
  const [scheduledBookings, setScheduledBookings] = useState([]);
  const [scheduleLoading, setScheduleLoading] = useState(true);
  const [scheduleError, setScheduleError] = useState("");
  const [upcomingModal, setUpcomingModal] = useState(null);
  const dashboardRef = React.useRef(null);

  const openUpcomingModal = (focusedBooking = null) => {
    setUpcomingModal({ focusedBooking, closing: false });
  };
  const closeUpcomingModal = () => {
    setUpcomingModal((current) => current && !current.closing
      ? { ...current, closing: true }
      : current);
  };

  useEffect(() => {
    if (!upcomingModal?.closing) return undefined;
    const timer = window.setTimeout(() => setUpcomingModal(null), 180);
    return () => window.clearTimeout(timer);
  }, [upcomingModal?.closing]);

  const refreshSchedule = () => {
    setScheduleLoading(true);
    setScheduleError("");
    try {
      setScheduledBookings(loadScheduledExams());
    } catch (error) {
      setScheduleError(error?.message || "Unable to load your saved exam schedule.");
    } finally {
      setScheduleLoading(false);
    }
  };

  useEffect(() => {
    refreshSchedule();
    const handleStorage = (event) => {
      if (!event.key || event.key === "scheduledExams" || event.key.startsWith("scheduledExams:")) {
        refreshSchedule();
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const hasSearchResults = matchesSearch(searchQuery, getDashboardSearchIndex(scheduledBookings));

  useEffect(() => {
    const dashboard = dashboardRef.current;
    if (!dashboard || !("IntersectionObserver" in window)) return undefined;

    const sections = dashboard.querySelectorAll("[data-dashboard-section]");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("sd-section-enter");
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: dashboard.closest(".xh-content"),
      threshold: 0.05,
    });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

 const go = (screen) => {
  navigate(ROUTES[screen] || "/student/dashboard");
};

const handleExamStart = (exam) => {
  const examData = {
    examName: exam.name,
    examCode: exam.screen,
    attemptType: exam.attemptType,
  };

  // JEE and NEET - Free flow
  if (exam.attemptType === "free") {
    navigate(ROUTES.Schedule, {
      state: {
        ...examData,
        paymentStatus: "not_required",
      },
    });
    return;
  }

  // CET and FMGE - Paid flow
  setSelectedPaidExam(examData);
  setShowSub(true);
};
  useEffect(() => {
    if (!searchQuery) return;
    const frame = window.requestAnimationFrame(() => {
      Array.from(dashboardRef.current?.querySelectorAll("[data-dashboard-section]") || [])
        .find((section) => !section.hidden)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [searchQuery]);

  return (
   <div className="sd-page" ref={dashboardRef}>
  {/* 1. Hero Slider */}
  <Hero onExplore={() => navigate(ROUTES.MockTests)} query={searchQuery} />

  {/* 2. Choose Your Exam */}
  <ChooseExam go={go} query={searchQuery} />

  {/* 3. Upcoming Exam + Schedule + Quick Actions */}
  <div className="dash-design-row">
    <Upcoming
      go={go}
      query={searchQuery}
      bookings={scheduledBookings}
      loading={scheduleLoading}
      error={scheduleError}
      onRetry={refreshSchedule}
      onOpenAll={() => openUpcomingModal()}
      onOpenDetails={openUpcomingModal}
    />
    <ScheduleCard go={go} query={searchQuery} onScheduled={refreshSchedule} />
    <QuickActions go={go} query={searchQuery} />
  </div>

  {/* 4. Subscription + Performance */}
  <div className="sd-row sd-row-2">
    <SubscriptionCard go={go} query={searchQuery} />
    <Performance query={searchQuery} />
  </div>
      {searchQuery && !hasSearchResults && (
        <p role="status" style={{ margin: 0, padding: "16px", color: "#FFFFFF", textAlign: "center" }}>
          No results found
        </p>
      )}

<SubscribeModal
  open={showSub}
  selectedPaidExam={selectedPaidExam}
  onClose={() => setShowSub(false)}
  onSubscribe={() => {
    setShowSub(false);

    navigate(ROUTES.Payment, {
      state: {
        ...selectedPaidExam,
        amount: 299,
      },
    });
  }}
/>

{upcomingModal && (
  <UpcomingExamsModal
    bookings={scheduledBookings}
    focusedBooking={upcomingModal.focusedBooking}
    closing={upcomingModal.closing}
    onClose={closeUpcomingModal}
  />
)}

    </div>
  );
}