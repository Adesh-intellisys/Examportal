
import React, { useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import TiltCard from "../../components/common/TiltCard";
import { Reveal, Shine, Orb, Wave } from "../../components/common/Motion";
import { dashboardImages } from "../../services/dashboardimages";
import "../../styles/student-dashboard.css";

const exams = [
  {
    key: "jee",
    icon: "🎓",
    title: "JEE",
    subtitle: "IIT - JEE Preparation",
    path: "/student/jee-main",
    theme: "purple",
  },
  {
    key: "neet",
    icon: "🩺",
    title: "NEET",
    subtitle: "Medical Entrance Preparation",
    path: "/student/neet",
    theme: "green",
  },
  {
    key: "cet",
    icon: "🏆",
    title: "CET",
    subtitle: "State Entrance Preparation",
    path: "/student/cet-pcm",
    theme: "orange",
  },
  {
    key: "fmge",
    icon: "🩻",
    title: "FMGE",
    subtitle: "Foreign Medical Graduate Exam",
    path: "/student/fmge",
    theme: "blue",
  },
];

const tests = [
  {
    day: "15",
    month: "NOV",
    title: "JEE Main Mock Test 01",
    time: "10:00 AM",
    duration: "180 minutes",
    questions: "100 questions",
  },
];

const scheduledMocks = [
  {
    day: "12",
    month: "NOV",
    title: "NEET Mock Test",
    time: "9:00 AM",
    theme: "blue",
  },
  {
    day: "15",
    month: "NOV",
    title: "JEE Practice Test",
    time: "10:00 AM",
    theme: "purple",
  },
];

const quickAccess = [
  { label: "Subject Tests", icon: "🗂️", path: "/student/subject-tests", theme: "blue" },
  { label: "Mock Tests", icon: "📝", path: "/student/mock-tests", theme: "blue" },
  { label: "Practice Questions", icon: "🎯", path: "/student/practice", theme: "green" },
  { label: "History", icon: "🕘", path: "/student/history", theme: "orange" },
  { label: "Results", icon: "📊", path: "/student/results", theme: "pink" },
  { label: "Bookmarks", icon: "🔖", path: "/student/bookmarks", theme: "violet" },
  { label: "Settings", icon: "⚙️", path: "/student/settings", theme: "purple" },
];

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n) => String(n).padStart(2, "0");
const examDates = ["2026-11-15"];

const publicImage = (name) =>
  `${import.meta.env.BASE_URL}${encodeURIComponent(name).replace(/%2F/g, "/")}`;

function DashboardIcon({ className = "", children }) {
  return (
    <span className={`dash-icon3d ${className}`} aria-hidden="true">
      {children}
    </span>
  );
}

// CALENDAR CARD

function CalendarCard() {
  const [view, setView] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const cells = useMemo(() => {
    const firstDay = new Date(view.year, view.month, 1).getDay();
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();

    return [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
  }, [view]);

  const shiftMonth = (delta) => {
    setView(({ year, month }) => {
      const next = new Date(year, month + delta, 1);
      return {
        year: next.getFullYear(),
        month: next.getMonth(),
      };
    });
  };

  const isExamDay = (day) =>
    examDates.includes(
      `${view.year}-${pad(view.month + 1)}-${pad(day)}`
    );

  const today = new Date();

  return (
    <Reveal className="span-4 dash-calendar-section" from="up" delay={260}>
      <TiltCard className="dash-card dash-calendar" max={3}>
        <div className="dash-card-head">
          <h3>
            <img
              className="dash-heading-image"
              src={publicImage("calendar-illustration.png")}
              alt=""
            />
            Calendar
          </h3>
        </div>

        <div className="dash-calendar-layout">
          <div className="dash-calendar-main">
            <div className="dash-calendar-toolbar">
              <strong>
                {monthNames[view.month]} {view.year}
              </strong>

              <div className="dash-cal-nav">
                <button type="button" onClick={() => shiftMonth(-1)}>
                  ‹
                </button>
                <button type="button" onClick={() => shiftMonth(1)}>
                  ›
                </button>
              </div>
            </div>

            <div className="dash-cal-weekdays">
              {weekDays.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>

            <div className="dash-cal-grid">
              {cells.map((day, i) =>
                day === null ? (
                  <span key={`blank-${i}`} />
                ) : (
                  <span
                    key={day}
                    className={`dash-day
                      ${isExamDay(day) ? "exam" : ""}
                      ${
                        day === today.getDate() &&
                        view.month === today.getMonth() &&
                        view.year === today.getFullYear()
                          ? "today"
                          : ""
                      }`}
                  >
                    {day}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </TiltCard>
    </Reveal>
  );
}

// HERO IMAGE

function HeroArt() {
  const [failed, setFailed] = useState(false);

  return (
    <div className="dash-hero-art" aria-hidden="true">
      {failed ? (
        <span className="dash-hero-fallback">👩🏻‍🎓</span>
      ) : (
        <img
          src={publicImage("hero-student.png")}
          alt=""
          className="dash-hero-img"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext) || {};
  const userName = user?.name || "Vedika Sapkal";

  return (
    <div className="dash">

      {/* WELCOME HERO */}

      <Reveal className="span-12" from="up">
        <section className="dash-hero">
          <Orb
            size={150}
            color="rgba(125,105,255,.55)"
            pos={{ top: -50, right: "35%" }}
          />

          <Orb
            size={90}
            color="rgba(255,255,255,.25)"
            pos={{ bottom: -34, left: "24%" }}
            duration={3000}
          />

          <div className="dash-hero-text">
            <h1>
              Hello, {userName}
              <DashboardIcon className="dash-wave-icon">
                <Wave />
              </DashboardIcon>
            </h1>

            <p>
              Welcome back! Keep learning, keep growing.
              <br />
              Your future is in your hands!
            </p>

            <button
              type="button"
              className="dash-hero-btn btn-fx"
              onClick={() => navigate("/student/exam-selection")}
            >
              Start Preparing <span className="dash-arrow">→</span>
              <Shine period={3600} delay={600} opacity={0.45} />
            </button>
          </div>

          <HeroArt />
        </section>
      </Reveal>

      {/* CHOOSE YOUR EXAM */}

      <Reveal className="span-8" from="left" delay={80}>
        <TiltCard className="dash-card dash-exams-card" max={2}>
          <div className="dash-card-head">
            <div>
              <h3>
                <DashboardIcon className="dash-heading-icon">
                  🎯
                </DashboardIcon>
                Choose Your Exam
              </h3>

              <p className="dash-section-subtitle">
                Select your target exam and start your preparation
              </p>
            </div>

            <button
              type="button"
              className="dash-link"
              onClick={() => navigate("/student/exam-selection")}
            >
              Explore All →
            </button>
          </div>

          <div className="dash-exam-grid">
            {exams.map((exam) => (
              <TiltCard
                key={exam.key}
                className={`dash-exam theme-${exam.theme}`}
                max={4}
              >
                <div className="dash-exam-art">
                  <img
                    src={dashboardImages[exam.key]}
                    alt={`${exam.title} preparation`}
                    loading="lazy"
                  />
                  <DashboardIcon className="dash-exam-icon">
                    {exam.icon}
                  </DashboardIcon>
                </div>

                <div className="dash-exam-body">
                  <strong className="dash-exam-title">
                    {exam.title}
                  </strong>

                  <span className="dash-exam-sub">
                    {exam.subtitle}
                  </span>

                  <button
                    type="button"
                    className="dash-btn btn-fx"
                    onClick={() => navigate(exam.path)}
                  >
                    Start Now <span>→</span>
                  </button>
                </div>
              </TiltCard>
            ))}
          </div>
        </TiltCard>
      </Reveal>

      {/* UPCOMING EXAM */}

      <Reveal
        className="span-4 dash-upcoming-section"
        from="right"
        delay={130}
      >
        <TiltCard className="dash-card dash-upcoming-card" max={2}>
          <div className="dash-card-head">
            <h3>
              <DashboardIcon className="dash-heading-icon">
                📝
              </DashboardIcon>
              Upcoming Exam
            </h3>

            <button
              type="button"
              className="dash-link"
              onClick={() => navigate("/student/my-schedule")}
            >
              View All →
            </button>
          </div>

          <div className="dash-upcoming-content">
            {tests.map((test) => (
              <div className="dash-upcoming-inner" key={test.title}>
                <div className="dash-upcoming-title-row">
                  <DashboardIcon className="dash-upcoming-test-icon">
                    📋
                  </DashboardIcon>

                  <div>
                    <strong>{test.title}</strong>
                    <span className="dash-pill">Upcoming</span>
                  </div>
                </div>

                <div className="dash-upcoming-details">
                  <div>
                    <span>📅</span>
                    <span>{test.day} {test.month} 2026</span>
                  </div>

                  <div>
                    <span>⏱️</span>
                    <span>{test.duration}</span>
                  </div>

                  <div>
                    <span>📝</span>
                    <span>{test.questions}</span>
                  </div>

                  <div>
                    <span>🕘</span>
                    <span>{test.time}</span>
                  </div>
                </div>

                <img
                  className="dash-upcoming-art"
                  src={publicImage("Upcoming Exam.png")}
                  alt="Upcoming examination illustration"
                />

                <button
                  type="button"
                  className="dash-btn dash-btn-wide dash-upcoming-action"
                  onClick={() => navigate("/student/my-schedule")}
                >
                  View Details <span>→</span>
                </button>
              </div>
            ))}
          </div>
        </TiltCard>
      </Reveal>

      {/* SCHEDULE YOUR EXAM - REFERENCE DESIGN */}

      <Reveal
        className="span-12 dash-schedule-section"
        from="left"
        delay={180}
      >
        <TiltCard className="dash-card dash-schedule-card" max={1}>
          <div className="dash-schedule-decoration top" />

          <div className="dash-schedule-heading">
            <div className="dash-schedule-logo">
              <img
                src={publicImage("Calender images.png")}
                alt="Schedule calendar"
              />
            </div>

            <div className="dash-schedule-title">
              <span className="dash-schedule-accent" />

              <h2>
                Schedule <span>Your Exam</span>
              </h2>

              <p>
                Plan your study and book your exam with ease
              </p>
            </div>

            <span className="dash-schedule-motto">
              Dream Big
              <br />
              Achieve More
            </span>
          </div>

          <div className="dash-schedule-content">
            <div className="dash-schedule-left">
              <div className="dash-schedule-mocks">
                {scheduledMocks.map((mock) => (
                  <article
                    className={`dash-schedule-mock ${mock.theme}`}
                    key={mock.title}
                  >
                    <span className="dash-schedule-mock-date">
                      <strong>{mock.day}</strong>
                      <small>{mock.month}</small>
                    </span>

                    <span className="dash-schedule-mock-info">
                      <strong>{mock.title}</strong>

                      <small>
                        <span className="schedule-clock">◷</span>
                        {mock.time}
                        <i />
                        <em>Upcoming</em>
                      </small>
                    </span>

                    <button
                      type="button"
                      className="dash-schedule-mock-arrow"
                      aria-label={`View ${mock.title}`}
                      onClick={() => navigate("/student/my-schedule")}
                    >
                      ›
                    </button>
                  </article>
                ))}
              </div>

              <button
                type="button"
                className="dash-schedule-btn"
                onClick={() => navigate("/student/my-schedule")}
              >
                <span className="dash-schedule-btn-icon">▦</span>
                Schedule Exam
                <span className="dash-schedule-btn-arrow">→</span>
                <Shine period={3600} delay={500} opacity={0.35} />
              </button>
            </div>

            <div className="dash-schedule-art-wrap">
              <img
                className="dash-schedule-art"
                src={publicImage("Sheduleexam.png")}
                alt="Calendar, books and graduation cap"
                loading="lazy"
              />
            </div>
          </div>

          <div className="dash-schedule-decoration bottom" />
        </TiltCard>
      </Reveal>

      {/* CALENDAR */}

      <CalendarCard />

      {/* EXAM STATUS */}

      <Reveal
        className="span-4 dash-status-section"
        from="right"
        delay={280}
      >
        <TiltCard className="dash-card dash-status-card" max={2}>
          <div className="dash-card-head">
            <h3>
              <img
                className="dash-heading-image"
                src={publicImage("Exam status.png")}
                alt=""
              />
              Exam Status
            </h3>

            <button
              type="button"
              className="dash-link"
              onClick={() => navigate("/student/results")}
            >
              View All →
            </button>
          </div>

          <div className="dash-status-content">
            <div className="dash-status-grid">
              <div className="dash-status-tile upcoming">
                <DashboardIcon className="dash-status-icon">🗓️</DashboardIcon>
                <strong>Upcoming</strong>
                <b>2</b>
                <i>›</i>
              </div>

              <div className="dash-status-tile ongoing">
                <DashboardIcon className="dash-status-icon">⭐</DashboardIcon>
                <strong>Ongoing</strong>
                <b>1</b>
                <i>›</i>
              </div>

              <div className="dash-status-tile completed">
                <DashboardIcon className="dash-status-icon">✅</DashboardIcon>
                <strong>Completed</strong>
                <b>5</b>
                <i>›</i>
              </div>

              <div className="dash-status-tile cancelled">
                <DashboardIcon className="dash-status-icon">❌</DashboardIcon>
                <strong>Cancelled</strong>
                <b>0</b>
                <i>›</i>
              </div>
            </div>
          </div>
        </TiltCard>
      </Reveal>

      {/* QUICK ACCESS */}

      <Reveal
        className="span-8 dash-quick-section"
        from="left"
        delay={300}
      >
        <TiltCard className="dash-card" max={2}>
          <div className="dash-card-head">
            <h3>
              <DashboardIcon className="dash-heading-icon">
                ⚡
              </DashboardIcon>
              Quick Access
            </h3>
          </div>

          <div className="dash-quick-grid">
            {quickAccess.map((item) => (
              <TiltCard
                key={item.label}
                as="button"
                type="button"
                className={`dash-quick theme-${item.theme}`}
                max={5}
                onClick={() => navigate(item.path)}
              >
                <DashboardIcon className="dash-quick-icon">
                  {item.icon}
                </DashboardIcon>
                <span>{item.label}</span>
              </TiltCard>
            ))}
          </div>
        </TiltCard>
      </Reveal>

      {/* SUBSCRIPTION */}

      <Reveal className="span-4" from="right" delay={350}>
        <TiltCard className="dash-card dash-sub" max={2}>
          <div className="dash-card-head">
            <h3>
              <DashboardIcon className="dash-heading-icon">
                👑
              </DashboardIcon>
              Subscription Status
            </h3>

            <button
              type="button"
              className="dash-link"
              onClick={() => navigate("/student/subscriptions")}
            >
              View Plan →
            </button>
          </div>

          <div className="dash-plan">
            <DashboardIcon className="dash-plan-icon">👑</DashboardIcon>

            <div className="dash-plan-info">
              <strong>Premium Plan</strong>
              <span>Valid Till : 15 Nov 2026</span>
            </div>

            <span className="dash-active">Active</span>
          </div>

          <ul className="dash-chips">
            <li>
              <DashboardIcon className="dash-chip-icon">✓</DashboardIcon>
              Full Mock Tests
            </li>
            <li>
              <DashboardIcon className="dash-chip-icon">✓</DashboardIcon>
              Practice Questions
            </li>
            <li>
              <DashboardIcon className="dash-chip-icon">✓</DashboardIcon>
              Expert Support
            </li>
          </ul>
        </TiltCard>
      </Reveal>

    </div>
  );
}
