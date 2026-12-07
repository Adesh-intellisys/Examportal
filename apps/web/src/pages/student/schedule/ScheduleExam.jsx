import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import "../../../styles/ScheduleExam.css";

/*
  The sidebar and header are built into this file so the page always shows the
  full-screen layout. Edit NAV_ITEMS paths / STUDENT_NAME to match your app.
*/

const STORAGE_KEY = "scheduledExams";
const STUDENT_NAME = "Akash";
const NOTIFICATION_COUNT = 2;

const NAV_ITEMS = [
  { label: "My Dashboard", icon: "home", to: "/student-dashboard.html" },
  { label: "Schedule Exam", icon: "calendar", to: "/schedule-exam.html", active: true },
  { label: "Dashboard", icon: "bars", to: "/dashboard.html" },
  { label: "My Profile", icon: "user", to: "/my-profile.html" },
  { label: "Logout", icon: "logout", to: "/login.html" },
];

// Exam steps
const steps = ["Select Exam", "Select Mode", "Select Date", "Select Time", "Confirm"];

// Heading shown at the top of the card for each step
const stepMeta = [
  { icon: "calendar", title: "Select Exam", text: "Choose the exam you want to schedule for." },
  { icon: "monitor", title: "Select Mode", text: "Choose how you want to attend your exam." },
  { icon: "calendar", title: "Select Date", text: "Pick the day you want to take your exam." },
  { icon: "clock", title: "Select Time", text: "Choose a time slot that works for you." },
  { icon: "check", title: "Confirm Your Exam", text: "Review your details before confirming." },
];

const exams = ["JEE Main", "JEE Advanced", "NEET", "MHT CET", "FMGE"];

const EXAM_ICONS = {
  "JEE Main": "trophy",
  "JEE Advanced": "trophy",
  NEET: "steth",
  "MHT CET": "chart",
  FMGE: "doc",
};

const FEATURES = [
  { icon: "shield", title: "Secure & Trusted", text: "Your data is safe with us" },
  { icon: "headset", title: "24/7 Support", text: "We are here to help" },
  { icon: "bolt", title: "Easy & Fast Booking", text: "Schedule in just a few clicks" },
];

const SLOT_CAPACITY = 30;
const LIMITED_SEATS_THRESHOLD = 5;
const REMINDER_KEY = "examScheduleReminders";
const REMINDER_TIMES = [
  { key: "24-hours", minutes: 1440, label: "24 hours" },
  { key: "1-hour", minutes: 60, label: "1 hour" },
];
const REMINDER_GRACE_MS = 60 * 1000;

const timeSlots = [
  { value: "09:00", remaining: 18 },
  { value: "10:00", remaining: 4 },
  { value: "11:00", remaining: 0 },
  { value: "12:00", remaining: 12 },
  { value: "14:00", remaining: 5 },
  { value: "16:00", remaining: 2 },
];

// Static confetti pieces (deterministic, no re-randomizing on render)
const CONFETTI_COLORS = ["#6957FF", "#9B7BFF", "#00B894", "#FFAA24", "#1685FF"];
const CONFETTI = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 37 + 8) % 100}%`,
  delay: `${(i % 7) * 0.07}s`,
  duration: `${1.5 + (i % 5) * 0.22}s`,
  drift: `${((i % 7) - 3) * 16}px`,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
}));

/* ---------- Inline SVG icon set (no icon library needed) ---------- */

const ICON_PATHS = {
  trophy: (
    <>
      <path d="M8 21h8M12 17v4" />
      <path d="M7 4h10v5a5 5 0 0 1-10 0z" />
      <path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
    </>
  ),
  steth: (
    <>
      <path d="M5 3v5a4 4 0 0 0 8 0V3" />
      <path d="M9 12v3a5 5 0 0 0 10 0v-1" />
      <circle cx="19" cy="12" r="2" />
    </>
  ),
  chart: <path d="M5 20v-6M11 20V8M17 20V4M3 21h18" />,
  doc: (
    <>
      <path d="M7 3h7l5 5v13H7z" />
      <path d="M14 3v5h5M10 13h6M10 17h6" />
    </>
  ),
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  shield: (
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <path d="M8.5 12l2.5 2.5L16 9.5" />
    </>
  ),
  headset: (
    <>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="14" width="4" height="6" rx="1.5" />
      <rect x="17" y="14" width="4" height="6" rx="1.5" />
      <path d="M19 20c0 1.5-2 2-5 2" />
    </>
  ),
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  home: <path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" />,
  bars: <path d="M6 20v-8M12 20V5M18 20v-5M3 21h18" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.5-7 8-7s8 3 8 7" />
    </>
  ),
  logout: (
    <>
      <path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4" />
      <path d="M16 8l4 4-4 4M20 12H9" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" />
      <path d="M10 21a2 2 0 0 0 4 0" />
    </>
  ),
  chevron: <path d="M6 9l6 6 6-6" />,
  cap: (
    <>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6" />
    </>
  ),
};

function Icon({ name, size = 20 }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

/* ---------- Built-in sidebar + header (full-screen layout) ---------- */

function PortalSidebar({ navigate }) {
  return (
    <aside className="ps-sidebar" aria-label="Student navigation">
      <div className="ps-logo">
        <span className="ps-logo-mark">
          <Icon name="cap" size={40} />
        </span>
        <div>
          <strong>
            Exam<span>Portal</span>
          </strong>
          <small>Plan • Prepare • Excel</small>
        </div>
      </div>

      <nav className="ps-nav">
        {NAV_ITEMS.map((item, index) => (
          <button
            type="button"
            key={item.label}
            style={{ "--i": index }}
            className={`ps-nav-link ${item.active ? "active" : ""}`}
            aria-current={item.active ? "page" : undefined}
            onClick={() => !item.active && navigate(item.to)}
          >
            <Icon name={item.icon} size={22} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="ps-mission">
        <div className="ps-mission-trophy" aria-hidden="true">
          🏆
        </div>
        <strong>
          Your Success
          <br />
          Our Mission
        </strong>
        <i />
      </div>
    </aside>
  );
}

function PortalHeader({ searchValue, onSearchChange, placeholder }) {
  return (
    <header className="ps-header">
      <label className="ps-search">
        <Icon name="search" size={22} />
        <input
          type="search"
          value={searchValue}
          placeholder={placeholder}
          aria-label="Search exams"
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>

      <div className="ps-profile">
        <button type="button" className="ps-bell" aria-label={`${NOTIFICATION_COUNT} notifications`}>
          <Icon name="bell" size={26} />
          {NOTIFICATION_COUNT > 0 && <span className="ps-bell-badge">{NOTIFICATION_COUNT}</span>}
        </button>

        <div className="ps-user">
          <span className="ps-avatar">{STUDENT_NAME.charAt(0)}</span>
          <span>{STUDENT_NAME}</span>
          <Icon name="chevron" size={18} />
        </div>
      </div>
    </header>
  );
}

/* ---------- Hero illustration: graduation cap on a stack of books ---------- */

function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 380 230" aria-hidden="true">
      <defs>
        <linearGradient id="heroWave" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E6E0FF" />
          <stop offset="1" stopColor="#8F7FFF" />
        </linearGradient>
        <linearGradient id="heroBoard" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2B3868" />
          <stop offset="1" stopColor="#0A1128" />
        </linearGradient>
      </defs>

      <path
        d="M0 175 C70 125 150 200 235 158 S345 112 380 132 V230 H0Z"
        fill="url(#heroWave)"
        opacity="0.85"
      />

      {/* Books */}
      <g>
        <rect x="64" y="176" width="236" height="28" rx="5" fill="#1B2A5C" />
        <rect x="74" y="181" width="216" height="18" rx="2" fill="#F6E9D2" />
        <rect x="86" y="148" width="206" height="28" rx="5" fill="#2B3F8F" />
        <rect x="96" y="153" width="186" height="18" rx="2" fill="#F6E9D2" />
        <rect x="104" y="120" width="180" height="28" rx="5" fill="#6957FF" />
        <rect x="114" y="125" width="160" height="18" rx="2" fill="#F6E9D2" />
      </g>

      {/* Sparkles */}
      <path className="spark" d="M335 30l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#F5B73B" />
      <path className="spark" d="M44 70l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#9B7BFF" />
      <path className="spark" d="M350 150l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#6957FF" />

      {/* Graduation cap */}
      <g className="hero-cap" transform="translate(0,-4)">
        <path d="M140 72 V100 C140 120 248 120 248 100 V72 L194 94 Z" fill="#0B1330" />
        <polygon points="194,18 318,58 194,98 70,58" fill="url(#heroBoard)" />
        <path
          d="M194 58 L296 70 V112"
          fill="none"
          stroke="#F5B73B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <rect x="291" y="108" width="10" height="24" rx="3" fill="#F5B73B" />
        <circle cx="194" cy="58" r="5" fill="#F5B73B" />
      </g>
    </svg>
  );
}

const getSlot = (value) => timeSlots.find((slot) => slot.value === value);

const getSlotStatus = (remaining) => {
  if (remaining === 0) return "full";
  if (remaining <= LIMITED_SEATS_THRESHOLD) return "limited";
  return "available";
};

const escapeCalendarText = (value) =>
  String(value)
    .replace(/\\/g, "\\\\")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
    .replace(/\n/g, "\\n");

// Today's date (local, YYYY-MM-DD)
const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (value) => {
  if (!value) return "";
  return new Date(value + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "";
  const [hours, minutes] = value.split(":").map(Number);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return "";

  const period = hours >= 12 ? "pm" : "am";
  const displayHours = hours % 12 || 12;
  return `${String(displayHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
};

const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

const isValidTime = (value) => {
  if (!/^\d{2}:\d{2}$/.test(value || "")) return false;
  const [hours, minutes] = value.split(":").map(Number);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
};

export default function ScheduleExam() {
  const navigate = useNavigate();

  // Form states
  const [exam, setExam] = useState("JEE Main");
  const [mode, setMode] = useState("Online");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  // Page states
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState("forward");
  const [message, setMessage] = useState("");
  const [scheduled, setScheduled] = useState(false);
  const [search, setSearch] = useState("");
  const [scheduledBooking, setScheduledBooking] = useState(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(false);

  // Returns an error message for one step, or "" when the step is valid
  const getStepError = (step) => {
    if (step === 1 && !exam) return "Please select an exam.";
    if (step === 2 && !mode) return "Please select an exam mode.";

    if (step === 3) {
      if (!isValidDate(date)) return "Please select an exam date.";
      if (date < getToday()) return "Please select today or a future date.";
    }

    if (step === 4) {
      if (!isValidTime(time)) return "Please select an exam time.";
      if (getSlot(time)?.remaining === 0) {
        return "This time slot is full. Please select another time.";
      }
    }

    return "";
  };

  // Validate current step (the confirm step re-checks everything)
  const validateStep = () => {
    const error =
      currentStep === 5
        ? [1, 2, 3, 4].map(getStepError).find(Boolean) || ""
        : getStepError(currentStep);

    if (error) {
      setMessage(error);
      return false;
    }
    return true;
  };

  const handleNext = () => {
    setMessage("");
    if (!validateStep()) return;

    if (currentStep < 5) {
      setDirection("forward");
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    setMessage("");
    if (currentStep > 1) {
      setDirection("back");
      setCurrentStep((prev) => prev - 1);
    }
  };

  // Save scheduled exam
  const handleSchedule = () => {
    if (!validateStep()) return;

    try {
      const existingBookings = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

      if (!Array.isArray(existingBookings)) {
        throw new Error("Invalid booking data");
      }

      const candidate = new Date(`${date}T${time}:00`);
      if (Number.isNaN(candidate.getTime())) {
        throw new Error("Invalid exam date or time");
      }

      const conflict = existingBookings.some((booking) => {
        if (
          !booking ||
          ["Canceled", "Completed"].includes(booking.status) ||
          !isValidDate(booking.date) ||
          !isValidTime(booking.time)
        ) {
          return false;
        }

        const existing = new Date(`${booking.date}T${booking.time}:00`);
        return (
          !Number.isNaN(existing.getTime()) &&
          Math.abs(existing.getTime() - candidate.getTime()) < 60 * 60 * 1000
        );
      });

      if (conflict) {
        setMessage("Another exam is scheduled within one hour of this time.");
        return;
      }

      const booking = {
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        exam,
        mode,
        date,
        time,
        status: "Scheduled",
        subject: "Full Test",
        createdAt: new Date().toISOString(),
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify([...existingBookings, booking]));

      setScheduledBooking(booking);
      setScheduled(true);
      setMessage(`${exam} has been scheduled successfully!`);
    } catch (error) {
      console.error("Schedule save error:", error);
      setMessage("Unable to save your exam. Please try again.");
    }
  };

  const handleReset = () => {
    setExam("JEE Main");
    setMode("Online");
    setDate("");
    setTime("");
    setCurrentStep(1);
    setDirection("forward");
    setMessage("");
    setScheduled(false);
    setSearch("");
    setScheduledBooking(null);
    setShowInstructions(false);
    setReminderEnabled(false);
  };

  const downloadReceipt = () => {
    if (!scheduledBooking) return;

    const receipt = [
      "EXAM PORTAL - BOOKING RECEIPT",
      "==============================",
      `Booking ID: ${scheduledBooking.id}`,
      `Exam: ${scheduledBooking.exam}`,
      `Mode: ${scheduledBooking.mode}`,
      `Date: ${formatDate(scheduledBooking.date)}`,
      `Time: ${formatTime(scheduledBooking.time)}`,
      `Status: ${scheduledBooking.status}`,
      `Booked on: ${new Date(scheduledBooking.createdAt).toLocaleString("en-IN")}`,
      "",
      "Keep this receipt for your records. Check the official exam instructions before your exam.",
    ].join("\n");
    const url = URL.createObjectURL(new Blob([receipt], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `exam-booking-${scheduledBooking.id}.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Booking receipt downloaded.");
  };

  const addToCalendar = () => {
    if (!scheduledBooking) return;

    const localDateTime = `${scheduledBooking.date.replace(/-/g, "")}T${scheduledBooking.time.replace(":", "")}00`;
    const start = new Date(`${scheduledBooking.date}T${scheduledBooking.time}:00`);
    if (Number.isNaN(start.getTime())) {
      setMessage("Unable to create a calendar event for this booking.");
      return;
    }

    const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
    const localEnd = `${end.getFullYear()}${String(end.getMonth() + 1).padStart(2, "0")}${String(end.getDate()).padStart(2, "0")}T${String(end.getHours()).padStart(2, "0")}${String(end.getMinutes()).padStart(2, "0")}00`;
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Exam Portal//Exam Booking//EN",
      "BEGIN:VEVENT",
      `UID:${scheduledBooking.id}@examportal`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
      `DTSTART:${localDateTime}`,
      `DTEND:${localEnd}`,
      `SUMMARY:${escapeCalendarText(`${scheduledBooking.exam} exam`)}`,
      `DESCRIPTION:${escapeCalendarText(`Exam Portal booking ${scheduledBooking.id} (${scheduledBooking.mode})`)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `exam-${scheduledBooking.id}.ics`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Calendar event downloaded. Open the file to add it to your calendar.");
  };

  const enableReminder = async () => {
    if (!scheduledBooking) return;
    if (typeof Notification === "undefined") {
      setMessage("This browser does not support exam reminders.");
      return;
    }

    const examAt = new Date(`${scheduledBooking.date}T${scheduledBooking.time}:00`).getTime();
    const now = Date.now();
    if (!Number.isFinite(examAt) || examAt <= now) {
      setMessage("This exam has no valid upcoming date and time.");
      return;
    }

    const pending = REMINDER_TIMES.filter(({ minutes }) => {
      const notifyAt = examAt - minutes * 60 * 1000;
      return notifyAt > now || now - notifyAt <= REMINDER_GRACE_MS;
    });
    if (!pending.length) {
      setMessage("Both reminder times have passed. Set reminders at least one hour before the exam.");
      return;
    }

    let permission;
    try {
      permission =
        Notification.permission === "granted"
          ? "granted"
          : await Notification.requestPermission();
    } catch (error) {
      console.error("Unable to request exam reminder permission:", error);
      setMessage("Unable to request browser notification permission.");
      return;
    }
    if (permission !== "granted") {
      setMessage("Notification permission was not granted.");
      return;
    }

    const reminderState = {};
    REMINDER_TIMES.forEach(({ key, minutes }) => {
      if (now - (examAt - minutes * 60 * 1000) > REMINDER_GRACE_MS) {
        reminderState[key] = true;
      }
    });
    try {
      const saved = JSON.parse(localStorage.getItem(REMINDER_KEY) || "{}");
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
        throw new Error("Saved reminder data has an invalid format.");
      }
      localStorage.setItem(
        REMINDER_KEY,
        JSON.stringify({
          ...saved,
          [scheduledBooking.id]: { examAt, attempted: Object.keys(reminderState) },
        })
      );
    } catch (error) {
      console.error("Unable to save exam reminder:", error);
      setMessage("Unable to save your exam reminder.");
      return;
    }

    setReminderEnabled(true);
    setMessage(
      `Reminders enabled for ${pending.map(({ label }) => label).join(" and ")} before the exam. Keep My Schedule open for browser notifications.`
    );
  };

  const handleViewSchedule = () => navigate("/my-schedule.html");
  const handleViewBookingHistory = () => navigate("/my-schedule.html?history=1");

  const filteredExams = exams.filter((item) =>
    item.toLowerCase().includes(search.toLowerCase())
  );

  const selectedSlot = getSlot(time);
  const meta = stepMeta[currentStep - 1];

  return (
    <div className="schedule-app">
      <PortalSidebar navigate={navigate} />

      <main className="schedule-main">
        <PortalHeader
          searchValue={search}
          onSearchChange={setSearch}
          placeholder="Search exams, notifications..."
        />

        <section className="schedule-content" id="schedule">
          {/* HERO */}
          <div className="schedule-hero">
            <span className="hero-wave" aria-hidden="true" />
            <div className="hero-text">
              <h1>
                Schedule <span>Exam</span>
              </h1>
              <p>Book your exam in a few simple steps.</p>
            </div>

            <HeroArt />
          </div>

          {/* PROGRESS BAR */}
          <div className="step-progress" role="list" aria-label="Scheduling progress">
            {steps.map((step, index) => {
              const number = index + 1;
              const completed = scheduled || number < currentStep;
              const active = !scheduled && number === currentStep;
              const connectorState =
                number < currentStep || scheduled
                  ? "connector-complete"
                  : active
                  ? "connector-active"
                  : "";

              return (
                <React.Fragment key={step}>
                  <div
                    role="listitem"
                    style={{ "--n": index }}
                    aria-current={active ? "step" : undefined}
                    className={`step-item ${active ? "current" : ""} ${completed ? "completed" : ""}`}
                  >
                    <div className="step-circle">
                      <span key={completed ? "done" : "num"}>
                        {completed ? <Icon name="check" size={20} /> : number}
                      </span>
                    </div>

                    <span className="step-label">{step}</span>
                  </div>

                  {index < steps.length - 1 && (
                    <div className={`step-connector ${connectorState}`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* MAIN CARD */}
          <section className="schedule-card">
            {!scheduled ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  if (currentStep < 5) handleNext();
                  else handleSchedule();
                }}
              >
                <div key={currentStep} className={`step-panel ${direction}`}>
                  <div className="card-head">
                    <div className="card-head-icon">
                      <Icon name={meta.icon} size={30} />
                    </div>

                    <div>
                      <h2>{meta.title}</h2>
                      <p>{meta.text}</p>
                    </div>
                  </div>

                  {/* STEP 1: SELECT EXAM */}
                  {currentStep === 1 && (
                    <div className="schedule-field">
                      <div className="exam-options">
                        {filteredExams.length > 0 ? (
                          filteredExams.map((item, index) => (
                            <button
                              type="button"
                              key={item}
                              style={{ "--i": index }}
                              aria-pressed={exam === item}
                              className={`exam-option ${exam === item ? "selected" : ""}`}
                              onClick={() => {
                                setExam(item);
                                setMessage("");
                              }}
                            >
                              <Icon name={EXAM_ICONS[item]} size={22} />
                              <span className="option-label">{item}</span>
                              {exam === item && (
                                <span className="option-check">
                                  <Icon name="check" size={14} />
                                </span>
                              )}
                            </button>
                          ))
                        ) : (
                          <p>No matching exams found.</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* STEP 2: SELECT MODE */}
                  {currentStep === 2 && (
                    <div className="schedule-field">
                      <div className="exam-options">
                        {["Online"].map((item, index) => (
                          <button
                            type="button"
                            key={item}
                            style={{ "--i": index }}
                            aria-pressed={mode === item}
                            className={`exam-option ${mode === item ? "selected" : ""}`}
                            onClick={() => {
                              setMode(item);
                              setMessage("");
                            }}
                          >
                            <Icon name="monitor" size={22} />
                            <span className="option-label">{item}</span>
                            {mode === item && (
                              <span className="option-check">
                                <Icon name="check" size={14} />
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* STEP 3: SELECT DATE */}
                  {currentStep === 3 && (
                    <div className="schedule-field">
                      <label htmlFor="exam-date">Exam date</label>

                      <input
                        id="exam-date"
                        type="date"
                        value={date}
                        min={getToday()}
                        onChange={(e) => {
                          setDate(e.target.value);
                          setMessage("");
                        }}
                        required
                      />
                    </div>
                  )}

                  {/* STEP 4: SELECT TIME */}
                  {currentStep === 4 && (
                    <div className="schedule-field">
                      <div className="time-slots" role="group" aria-label="Available exam time slots">
                        {timeSlots.map((slot, index) => {
                          const status = getSlotStatus(slot.remaining);
                          const full = status === "full";

                          return (
                            <button
                              type="button"
                              key={slot.value}
                              style={{ "--i": index }}
                              className={`time-slot ${time === slot.value ? "selected" : ""}`}
                              aria-pressed={time === slot.value}
                              aria-label={`${formatTime(slot.value)}: ${
                                full
                                  ? "Full"
                                  : `${status === "limited" ? "Limited seats" : "Available"}, ${slot.remaining} of ${SLOT_CAPACITY} seats remaining`
                              }`}
                              disabled={full}
                              onClick={() => {
                                setTime(slot.value);
                                setMessage("");
                              }}
                            >
                              <strong>{formatTime(slot.value)}</strong>
                              <span className={`slot-status ${status}`}>
                                {full
                                  ? "Full"
                                  : status === "limited"
                                  ? `Limited · ${slot.remaining} left`
                                  : `Available · ${slot.remaining} left`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="availability-note">
                        Demo availability only; seat counts are sample data, not live reservations.
                      </p>
                    </div>
                  )}

                  {/* STEP 5: CONFIRM */}
                  {currentStep === 5 && (
                    <div className="confirm-details">
                      <div>
                        <span>Selected Exam</span>
                        <strong>{exam}</strong>
                      </div>
                      <div>
                        <span>Exam Mode</span>
                        <strong>{mode}</strong>
                      </div>
                      <div>
                        <span>Exam Date</span>
                        <strong>{formatDate(date)}</strong>
                      </div>
                      <div>
                        <span>Exam Time</span>
                        <strong>{formatTime(time)}</strong>
                      </div>
                      <div>
                        <span>Slot Availability</span>
                        <strong>
                          {selectedSlot?.remaining} of {SLOT_CAPACITY} seats remaining
                        </strong>
                      </div>
                    </div>
                  )}
                </div>

                {/* RUNNING SUMMARY OF CHOICES */}
                {currentStep > 1 && currentStep < 5 && (
                  <div className="selection-summary" aria-label="Your selections">
                    <span className="chip">
                      <Icon name={EXAM_ICONS[exam] || "trophy"} size={14} />
                      {exam}
                    </span>

                    {currentStep > 2 && (
                      <span className="chip">
                        <Icon name="monitor" size={14} />
                        {mode}
                      </span>
                    )}

                    {currentStep > 3 && date && (
                      <span className="chip">
                        <Icon name="calendar" size={14} />
                        {formatDate(date)}
                      </span>
                    )}
                  </div>
                )}

                {message && (
                  <div key={message} className="schedule-message" role="alert">
                    {message}
                  </div>
                )}

                {/* FORM ACTIONS */}
                <div className="schedule-actions">
                  {currentStep > 1 && (
                    <button type="button" className="schedule-back" onClick={handlePrevious}>
                      <span className="btn-arrow-back" aria-hidden="true">←</span> Previous
                    </button>
                  )}

                  {currentStep < 5 ? (
                    <button type="button" className="schedule-submit" onClick={handleNext}>
                      Continue <span className="btn-arrow" aria-hidden="true">→</span>
                    </button>
                  ) : (
                    <button type="button" className="schedule-submit" onClick={handleSchedule}>
                      Confirm &amp; Schedule Exam{" "}
                      <span className="btn-arrow" aria-hidden="true">→</span>
                    </button>
                  )}
                </div>
              </form>
            ) : (
              /* SUCCESS SCREEN */
              <div className="schedule-success">
                <div className="confetti" aria-hidden="true">
                  {CONFETTI.map((piece, index) => (
                    <i
                      key={index}
                      style={{
                        left: piece.left,
                        background: piece.color,
                        animationDelay: piece.delay,
                        animationDuration: piece.duration,
                        "--drift": piece.drift,
                      }}
                    />
                  ))}
                </div>

                <div className="success-icon" aria-hidden="true">
                  <svg viewBox="0 0 52 52">
                    <circle className="success-ring" cx="26" cy="26" r="23" fill="none" />
                    <path className="success-check" d="M15 27l8 8 15-17" fill="none" />
                  </svg>
                </div>

                <h2>Exam Scheduled Successfully!</h2>
                <p>Your {exam} exam has been scheduled.</p>

                <div className="confirm-details">
                  <div>
                    <span>Exam</span>
                    <strong>{exam}</strong>
                  </div>
                  <div>
                    <span>Mode</span>
                    <strong>{mode}</strong>
                  </div>
                  <div>
                    <span>Date</span>
                    <strong>{formatDate(date)}</strong>
                  </div>
                  <div>
                    <span>Time</span>
                    <strong>{formatTime(time)}</strong>
                  </div>
                </div>

                <div className="booking-action-section">
                  <h3>What would you like to do next?</h3>

                  <div className="booking-actions">
                    <button
                      type="button"
                      className="booking-action"
                      style={{ "--i": 0 }}
                      onClick={() => setShowInstructions((visible) => !visible)}
                      aria-expanded={showInstructions}
                    >
                      <span className="booking-action-icon" aria-hidden="true">i</span>
                      <span>
                        <strong>Exam instructions</strong>
                        <small>
                          {showInstructions ? "Hide preparation guidance" : "View preparation guidance"}
                        </small>
                      </span>
                    </button>

                    <button
                      type="button"
                      className="booking-action"
                      style={{ "--i": 1 }}
                      onClick={enableReminder}
                      disabled={reminderEnabled}
                    >
                      <span className="booking-action-icon" aria-hidden="true">!</span>
                      <span>
                        <strong>{reminderEnabled ? "Exam reminder enabled" : "Exam reminder"}</strong>
                        <small>
                          {reminderEnabled ? "24 hours and 1 hour alerts" : "Get timely browser alerts"}
                        </small>
                      </span>
                    </button>

                    <button
                      type="button"
                      className="booking-action"
                      style={{ "--i": 2 }}
                      onClick={downloadReceipt}
                    >
                      <span className="booking-action-icon" aria-hidden="true">↓</span>
                      <span>
                        <strong>Download booking receipt</strong>
                        <small>Save a copy of your booking</small>
                      </span>
                    </button>

                    <button
                      type="button"
                      className="booking-action"
                      style={{ "--i": 3 }}
                      onClick={addToCalendar}
                    >
                      <span className="booking-action-icon" aria-hidden="true">+</span>
                      <span>
                        <strong>Add to calendar</strong>
                        <small>Download an .ics calendar file</small>
                      </span>
                    </button>

                    <button
                      type="button"
                      className="booking-action"
                      style={{ "--i": 4 }}
                      onClick={handleViewBookingHistory}
                    >
                      <span className="booking-action-icon" aria-hidden="true">↺</span>
                      <span>
                        <strong>Booking history</strong>
                        <small>View current and past bookings</small>
                      </span>
                    </button>
                  </div>

                  {showInstructions && (
                    <div className="exam-instructions" role="region" aria-label="Exam instructions">
                      <h4>Before exam day</h4>
                      <ul>
                        <li>Keep a valid photo ID and exam booking details ready.</li>
                        <li>Test your internet connection, camera, microphone, and device in advance.</li>
                        <li>Choose a quiet, well-lit room and sit at a clean desk.</li>
                        <li>Log in at least 30 minutes before the scheduled time.</li>
                        <li>Close unnecessary applications and keep your phone on silent.</li>
                      </ul>
                      <p>
                        <strong>{exam}</strong> · {mode} · {formatDate(date)} · {formatTime(time)}
                      </p>
                    </div>
                  )}

                  {message && (
                    <div key={message} className="schedule-message" role="status">
                      {message}
                    </div>
                  )}
                </div>

                <div className="schedule-actions">
                  <button type="button" className="schedule-back" onClick={handleReset}>
                    + Schedule Another Exam
                  </button>

                  <button type="button" className="schedule-submit" onClick={handleViewSchedule}>
                    View My Schedule <span className="btn-arrow" aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* FEATURES STRIP */}
          <div className="schedule-features">
            {FEATURES.map((feature, index) => (
              <div className="feature-item" key={feature.title} style={{ "--i": index }}>
                <span className="feature-icon">
                  <Icon name={feature.icon} size={30} />
                </span>

                <div>
                  <strong>{feature.title}</strong>
                  <small>{feature.text}</small>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}