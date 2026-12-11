import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import "../../../styles/MySchedule.css";

/* =========================================================
   CONFIG - edit these to match your app
========================================================= */

const STORAGE_KEY = "scheduledExams"; // same key as Schedule Exam
const REMINDER_KEY = "examScheduleReminders"; // same key as Schedule Exam
const STUDENT_NAME = "Akash";
const NOTIFICATION_COUNT = 2;

const NAV_ITEMS = [
  { label: "My Schedule", icon: "calendarDots", to: "/my-schedule.html", active: true },
  { label: "Schedule Exam", icon: "calendarClock", to: "/schedule-exam.html" },
  { label: "Dashboard", icon: "grid", to: "/dashboard.html" },
  { label: "Profile", icon: "user", to: "/profile.html" },
  { label: "Logout", icon: "logout", to: "/login.html" },
];

const SCHEDULE_EXAM_PATH = "/schedule-exam.html";

const EXAM_DURATION_MS = 3 * 60 * 60 * 1000; // a booking counts as "Missed" 3h after start
const ONE_HOUR_MS = 60 * 60 * 1000;
const ONE_DAY_MS = 24 * ONE_HOUR_MS;
const WEEK_MS = 7 * ONE_DAY_MS;
const PAGE_SIZE = 8;

const REMINDER_TIMES = [
  { key: "24-hours", minutes: 1440, label: "24 hours" },
  { key: "1-hour", minutes: 60, label: "1 hour" },
];
const REMINDER_GRACE_MS = 60 * 1000;

const TIME_SLOTS = [
  { value: "09:00", remaining: 18 },
  { value: "10:00", remaining: 4 },
  { value: "11:00", remaining: 0 },
  { value: "12:00", remaining: 12 },
  { value: "14:00", remaining: 5 },
  { value: "16:00", remaining: 2 },
];

const SORTS = [
  { value: "earliest", label: "Date (Earliest)" },
  { value: "latest", label: "Date (Latest)" },
  { value: "exam", label: "Exam: A to Z" },
  { value: "status", label: "Status" },
];

const STATUS_ORDER = ["Scheduled", "Rescheduled", "Completed", "Missed", "Canceled"];

/* text shown on the status pill (a "Scheduled" booking reads "Active") */
const STATUS_LABEL = {
  Scheduled: "Active",
  Rescheduled: "Rescheduled",
  Completed: "Completed",
  Missed: "Missed",
  Canceled: "Canceled",
};

const STATUS_CLASS = {
  Scheduled: "scheduled",
  Rescheduled: "rescheduled",
  Completed: "completed",
  Missed: "missed",
  Canceled: "cancelled",
};

/* =========================================================
   Icons (inline SVG, no icon library)
========================================================= */

const ICON_PATHS = {
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  calendarDots: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
    </>
  ),
  calendarClock: (
    <>
      <path d="M20 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7M3 10h17M8 3v4M15 3v4" />
      <circle cx="18" cy="18" r="4" />
      <path d="M18 16v2l1.3 1" />
    </>
  ),
  grid: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
    </>
  ),
  logout: <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />,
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
  plus: <path d="M12 5v14M5 12h14" />,
  download: <path d="M12 4v11M7 11l5 5 5-5M4 20h16" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  ban: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </>
  ),
  pause: (
    <>
      <rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" />
      <rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  clipboard: (
    <>
      <rect x="6" y="4" width="12" height="17" rx="2" />
      <path d="M9 4h6v3H9zM9 12h6M9 16h4" />
    </>
  ),
  kebab: (
    <>
      <circle cx="12" cy="5" r="1.7" fill="currentColor" />
      <circle cx="12" cy="12" r="1.7" fill="currentColor" />
      <circle cx="12" cy="19" r="1.7" fill="currentColor" />
    </>
  ),
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  filter: <path d="M4 5h16l-6 8v6l-4-2v-4z" />,
  wifi: (
    <>
      <path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.7 16a5 5 0 0 1 6.6 0" />
      <circle cx="12" cy="19.2" r="0.8" fill="currentColor" />
    </>
  ),
  book: <path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z" />,
  sort: <path d="M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4" />,
  history: <path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 8v4l3 2" />,
  print: <path d="M7 8V3h10v5M6 17H4v-7h16v7h-2M7 14h10v7H7z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  edit: <path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />,
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  reset: <path d="M4 4v6h6M20 20v-6h-6M5.5 15A8 8 0 0 0 19 17M18.5 9A8 8 0 0 0 5 7" />,
};

function Icon({ name, size = 20, className = "" }) {
  return (
    <svg
      className={`icon ${className}`.trim()}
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

/* =========================================================
   Artwork
   Every illustration below is inline SVG, so the page looks
   right with no image files. To use your own pictures, put
   their paths in ART_IMAGES (for example "/images/student.png").
   If a file is missing or fails to load, the SVG shows instead.
========================================================= */

const ART_IMAGES = {
  logo: "", // sidebar logo mark
  capBooks: "", // cap-and-books picture at the bottom of the sidebar
  calendar: "", // title icon
  student: "", // student picture on the right of the title area
};

function Art({ src, className, children }) {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return <img className={className} src={src} alt="" aria-hidden="true" onError={() => setFailed(true)} />;
  }
  return children;
}

function LogoMark({ className = "" }) {
  return (
    <Art src={ART_IMAGES.logo} className={className}>
      <svg className={className} viewBox="0 0 64 56" aria-hidden="true">
        <defs>
          <linearGradient id="msLogoTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#C9BCFF" />
            <stop offset="1" stopColor="#7C68FF" />
          </linearGradient>
          <linearGradient id="msLogoBase" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5B49F5" />
            <stop offset="1" stopColor="#2A2CB8" />
          </linearGradient>
        </defs>
        <path d="M14 28v14c0 6 8 10 18 10s18-4 18-10V28L32 36z" fill="url(#msLogoBase)" />
        <polygon points="32,4 62,18 32,32 2,18" fill="url(#msLogoTop)" />
        <polygon points="32,4 62,18 32,22 2,18" fill="#fff" opacity="0.28" />
        <path d="M54 22v16" stroke="#F5B73B" strokeWidth="3" strokeLinecap="round" />
        <circle cx="54" cy="40" r="3.2" fill="#F5B73B" />
      </svg>
    </Art>
  );
}

/* Graduation cap on a stack of books (bottom of the sidebar) */
function CapBooks({ className = "" }) {
  return (
    <Art src={ART_IMAGES.capBooks} className={className}>
      <svg className={className} viewBox="0 0 340 230" aria-hidden="true">
        <defs>
          <linearGradient id="msBoard" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4A5FB8" />
            <stop offset="0.55" stopColor="#1F2D73" />
            <stop offset="1" stopColor="#0B1330" />
          </linearGradient>
          <linearGradient id="msBookA" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2A3C9E" />
            <stop offset="1" stopColor="#1A2766" />
          </linearGradient>
          <linearGradient id="msBookB" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#4F7BFF" />
            <stop offset="1" stopColor="#2B4FE0" />
          </linearGradient>
          <linearGradient id="msPages" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF4DE" />
            <stop offset="1" stopColor="#E9D3AA" />
          </linearGradient>
          <radialGradient id="msShadow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000" stopOpacity="0.45" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="170" cy="212" rx="140" ry="12" fill="url(#msShadow)" />

        {/* books */}
        <rect x="46" y="176" width="248" height="30" rx="6" fill="url(#msBookA)" />
        <rect x="58" y="182" width="226" height="18" rx="3" fill="url(#msPages)" />
        <rect x="46" y="176" width="14" height="30" rx="6" fill="#0E1747" opacity="0.6" />

        <rect x="62" y="146" width="216" height="30" rx="6" fill="url(#msBookB)" />
        <rect x="74" y="152" width="194" height="18" rx="3" fill="url(#msPages)" />
        <rect x="62" y="146" width="14" height="30" rx="6" fill="#1F3BC0" opacity="0.55" />

        <rect x="76" y="116" width="190" height="30" rx="6" fill="url(#msBookA)" />
        <rect x="88" y="122" width="168" height="18" rx="3" fill="url(#msPages)" />
        <rect x="76" y="116" width="14" height="30" rx="6" fill="#0E1747" opacity="0.6" />

        {/* cap */}
        <path d="M118 76v30c0 22 104 22 104 0V76l-52 24z" fill="#0A1128" />
        <polygon points="170,16 300,58 170,100 40,58" fill="url(#msBoard)" />
        <polygon points="170,16 300,58 170,64 40,58" fill="#fff" opacity="0.14" />
        <path d="M170 58l86 12v44" fill="none" stroke="#F5B73B" strokeWidth="4" strokeLinecap="round" />
        <rect x="250" y="112" width="12" height="34" rx="4" fill="#F5B73B" />
        <rect x="250" y="112" width="12" height="8" rx="3" fill="#FFD36A" />
        <circle cx="170" cy="58" r="6" fill="#F5B73B" />
      </svg>
    </Art>
  );
}

/* title icon: purple outline calendar */
function CalendarArt({ className = "" }) {
  return (
    <Art src={ART_IMAGES.calendar} className={className}>
      <svg className={className} viewBox="0 0 80 80" aria-hidden="true">
        <rect x="8" y="14" width="64" height="58" rx="12" fill="#fff" stroke="#5B49F5" strokeWidth="5" />
        <path d="M8 34h64" stroke="#5B49F5" strokeWidth="5" />
        <rect x="22" y="4" width="7" height="18" rx="3.5" fill="#5B49F5" />
        <rect x="51" y="4" width="7" height="18" rx="3.5" fill="#5B49F5" />
        {[0, 1].map((r) =>
          [0, 1, 2].map((c) => (
            <rect key={`${r}${c}`} x={18 + c * 17} y={44 + r * 12} width="10" height="8" rx="2.5" fill="#5B49F5" />
          ))
        )}
      </svg>
    </Art>
  );
}

/* simple illustrated student at a desk (right side of the title area) */
function StudentArt({ className = "" }) {
  return (
    <Art src={ART_IMAGES.student} className={className}>
      <svg className={className} viewBox="0 0 440 170" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
        <defs>
          <linearGradient id="msJacket" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5B93E0" />
            <stop offset="1" stopColor="#2F5DAA" />
          </linearGradient>
          <linearGradient id="msDesk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#B7A9FF" />
            <stop offset="1" stopColor="#8C7BF2" />
          </linearGradient>
        </defs>

        {/* books */}
        <rect x="352" y="146" width="88" height="14" rx="3" fill="#2A3C9E" />
        <rect x="358" y="134" width="76" height="12" rx="3" fill="#F2E6CC" />
        <rect x="364" y="122" width="64" height="12" rx="3" fill="#6957FF" />

        {/* body */}
        <path d="M110 170C110 128 150 108 200 108s90 20 90 62z" fill="url(#msJacket)" />
        <path d="M178 110l22 38 22-38z" fill="#fff" />
        <rect x="190" y="92" width="20" height="20" rx="8" fill="#C58A60" />

        {/* head */}
        <ellipse cx="200" cy="68" rx="30" ry="33" fill="#D79A6E" />
        <path d="M168 66C164 34 190 24 208 28c24 2 30 24 24 38-6-16-20-20-36-18-14 2-24 8-28 18z" fill="#1B1824" />
        <path d="M186 70q4-4 8 0M208 70q4-4 8 0" stroke="#1B1824" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M190 82q10 10 20 0z" fill="#fff" stroke="#1B1824" strokeWidth="2" strokeLinejoin="round" />

        {/* arm, paper and desk */}
        <path d="M250 120c25 10 35 28 12 38l-22-8c10-10 6-18-4-22z" fill="#3F76C8" />
        <circle cx="258" cy="156" r="8" fill="#D79A6E" />
        <rect x="215" y="150" width="60" height="8" rx="2" fill="#fff" transform="rotate(-6 245 154)" />
        <rect x="90" y="156" width="350" height="14" rx="3" fill="url(#msDesk)" />
      </svg>
    </Art>
  );
}

/* faint graduation cap floating in the title area */
function FaintCap({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 100 80" aria-hidden="true">
      <polygon points="50,6 96,26 50,46 4,26" fill="#8D7DFF" />
      <path d="M26 38v18c0 9 48 9 48 0V38L50 48z" fill="#6957FF" />
      <path d="M88 29v24" stroke="#6957FF" strokeWidth="3" strokeLinecap="round" />
      <circle cx="88" cy="56" r="4" fill="#6957FF" />
    </svg>
  );
}

/* faint clipboard behind the Up Next banner */
function ClipboardArt({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 160 160"
      fill="none"
      stroke="#fff"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="34" y="22" width="92" height="116" rx="10" />
      <path d="M62 22v-6h36v6M50 52h60M50 70h60M50 88h36" />
      <circle cx="112" cy="118" r="18" />
      <path d="M103 118l7 7 12-14" />
    </svg>
  );
}

function HeroWaves() {
  return (
    <svg className="ms-hero-waves" viewBox="0 0 1400 160" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="msHeroA" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F6F3FF" stopOpacity="0" />
          <stop offset="0.6" stopColor="#C9BEFF" stopOpacity="0.55" />
          <stop offset="1" stopColor="#A999FF" stopOpacity="0.65" />
        </linearGradient>
      </defs>
      <path d="M0 160V120C250 150 420 60 700 80s400 70 700-40V160z" fill="url(#msHeroA)" />
      <path className="ms-wave-drift" d="M300 160C520 110 700 150 900 100s350-40 500-10V160z" fill="#fff" opacity="0.35" />
    </svg>
  );
}

function SidebarWave() {
  return (
    <svg className="ms-side-wave" viewBox="0 0 262 220" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="msSideA" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3D32D0" />
          <stop offset="1" stopColor="#1B1F8F" />
        </linearGradient>
        <linearGradient id="msSideB" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6957FF" />
          <stop offset="1" stopColor="#2A2CB8" />
        </linearGradient>
      </defs>
      <path d="M0 90C50 40 100 130 160 100s80-60 102-36v156H0z" fill="url(#msSideB)" opacity="0.5" />
      <path d="M0 140C60 110 110 170 170 150s70-30 92-14v84H0z" fill="url(#msSideA)" />
    </svg>
  );
}

/* =========================================================
   Date / time helpers
========================================================= */

const pad = (value) => String(value).padStart(2, "0");

const toDateInput = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const getToday = () => toDateInput(new Date());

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

const formatDate = (value) =>
  isValidDate(value)
    ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

const formatTime = (value) => {
  if (!isValidTime(value)) return "";
  const [hours, minutes] = value.split(":").map(Number);
  return new Date(2000, 0, 1, hours, minutes)
    .toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .toLowerCase();
};

const getStart = (booking) => new Date(`${booking.date}T${booking.time}:00`);

const startOfDay = (timestamp) => {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};

/* small tag under the time: Today / Tomorrow / Upcoming (within a week) */
const getDayTag = (row, now) => {
  if (!isActive(row) || row.start <= now) return "";
  const days = Math.round((startOfDay(row.start) - startOfDay(now)) / ONE_DAY_MS);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days <= 7) return "Upcoming";
  return "";
};

/* =========================================================
   Storage + status helpers
========================================================= */

const loadBookings = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item === "object" &&
        item.id &&
        isValidDate(item.date) &&
        isValidTime(item.time)
    );
  } catch (error) {
    console.error("Unable to load scheduled exams:", error);
    return [];
  }
};

const saveBookings = (list) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch (error) {
    console.error("Unable to save scheduled exams:", error);
    return false;
  }
};

const loadReminders = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(REMINDER_KEY) || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch (error) {
    return {};
  }
};

const saveReminders = (value) => {
  try {
    localStorage.setItem(REMINDER_KEY, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("Unable to save reminders:", error);
    return false;
  }
};

/** Status shown on screen. "Missed" is worked out from the date, not stored. */
const getDisplayStatus = (booking, now) => {
  if (booking.status === "Canceled" || booking.status === "Cancelled") return "Canceled";
  if (booking.status === "Completed") return "Completed";
  const end = getStart(booking).getTime() + EXAM_DURATION_MS;
  if (end < now) return "Missed";
  return booking.status === "Rescheduled" ? "Rescheduled" : "Scheduled";
};

const isActive = (row) => row.display === "Scheduled" || row.display === "Rescheduled";

const escapeCsv = (value) => {
  let text = String(value ?? "");
  if (/^[=+\-@]/.test(text)) text = `'${text}`; // stop spreadsheet formula injection
  return `"${text.replace(/"/g, '""')}"`;
};

/* =========================================================
   Small components
========================================================= */

function CountUp({ value }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || value === 0) {
      setShown(value);
      return undefined;
    }
    let frame;
    const startedAt = performance.now();
    const tick = (time) => {
      const progress = Math.min((time - startedAt) / 700, 1);
      setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{shown}</>;
}

function Sidebar({ navigate }) {
  return (
    <aside className="ms-sidebar" aria-label="Student navigation">
      <SidebarWave />

      <div className="ms-logo">
        <LogoMark className="ms-logo-mark" />
        <div>
          <strong>ExamPortal</strong>
          <small>Your Exam, Our Mission</small>
        </div>
      </div>

      <nav className="ms-nav">
        {NAV_ITEMS.map((item, index) => (
          <button
            type="button"
            key={item.label}
            style={{ "--i": index }}
            className={`ms-nav-link ${item.active ? "active" : ""}`}
            aria-current={item.active ? "page" : undefined}
            onClick={() => !item.active && navigate(item.to)}
          >
            <Icon name={item.icon} size={26} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <CapBooks className="ms-side-art" />
    </aside>
  );
}

function Header({ searchValue, onSearchChange }) {
  return (
    <header className="ms-header">
      <label className="ms-search">
        <Icon name="search" size={22} />
        <input
          type="search"
          value={searchValue}
          placeholder="Search exams..."
          aria-label="Search exams"
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>

      <div className="ms-profile">
        <button type="button" className="ms-bell" aria-label={`${NOTIFICATION_COUNT} notifications`}>
          <Icon name="bell" size={26} />
          {NOTIFICATION_COUNT > 0 && <span className="ms-bell-badge">{NOTIFICATION_COUNT}</span>}
        </button>
        <div className="ms-user">
          <span className="ms-avatar">{STUDENT_NAME.charAt(0)}</span>
          <span>{STUDENT_NAME}</span>
          <Icon name="chevron" size={18} />
        </div>
      </div>
    </header>
  );
}

function StatusPill({ status }) {
  return <span className={`ms-pill ${STATUS_CLASS[status]}`}>{STATUS_LABEL[status]}</span>;
}

function ExamRow({ row, index, now, menuOpen, onToggleMenu, actions }) {
  const status = STATUS_CLASS[row.display];
  const active = isActive(row);
  const canComplete = active || row.display === "Missed";
  const tag = getDayTag(row, now);

  return (
    <article
      className={`ms-row ${status}`}
      style={{ "--i": index }}
      role="button"
      tabIndex={0}
      aria-label={`${row.exam}, ${formatDate(row.date)} at ${formatTime(row.time)}, ${STATUS_LABEL[row.display]}`}
      onClick={() => actions.view(row)}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          actions.view(row);
        }
      }}
    >
      <div className="ms-row-main">
        <span className="ms-row-avatar">{row.exam.charAt(0).toUpperCase()}</span>
        <div className="ms-row-name">
          <strong>{row.exam}</strong>
          <span>
            {row.mode} Exam • {row.subject || "Full Test"}
          </span>
          <small>Booking ID: {row.id}</small>
        </div>
      </div>

      <div className="ms-row-when">
        <span>
          <Icon name="calendar" size={16} />
          {formatDate(row.date)}
        </span>
        <span>
          <Icon name="clock" size={16} />
          {formatTime(row.time)}
        </span>
        {tag && <em className={`ms-tag ${tag.toLowerCase()}`}>{tag}</em>}
      </div>

      <div className="ms-row-mode">
        <i className={`ms-mode-dot ${row.mode === "Offline" ? "offline" : ""}`} />
        <strong>{row.mode}</strong>
      </div>

      <div className="ms-row-status">
        <StatusPill status={row.display} />
      </div>

      <div className="ms-row-menu" data-menu-root>
        <button
          type="button"
          className="ms-kebab"
          aria-label={`Actions for ${row.exam}`}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={(event) => {
            event.stopPropagation();
            onToggleMenu(row.id);
          }}
        >
          <Icon name="kebab" size={20} />
        </button>

        {menuOpen && (
          <div className="ms-menu" role="menu" onClick={(event) => event.stopPropagation()}>
            <button type="button" role="menuitem" onClick={() => actions.view(row)}>
              <Icon name="info" size={16} /> View details
            </button>
            {active && (
              <button type="button" role="menuitem" onClick={() => actions.reschedule(row)}>
                <Icon name="edit" size={16} /> Reschedule
              </button>
            )}
            {canComplete && (
              <button type="button" role="menuitem" onClick={() => actions.complete(row)}>
                <Icon name="check" size={16} /> Mark as completed
              </button>
            )}
            {active && (
              <button type="button" role="menuitem" className="danger" onClick={() => actions.cancel(row)}>
                <Icon name="ban" size={16} /> Cancel exam
              </button>
            )}
            <button type="button" role="menuitem" className="danger" onClick={() => actions.remove(row)}>
              <Icon name="trash" size={16} /> Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

function CalendarView({ rows, onView }) {
  const [cursor, setCursor] = useState(() => {
    const first = rows[0];
    const base = first ? getStart(first) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = getToday();

  const byDate = useMemo(() => {
    const map = {};
    rows.forEach((row) => {
      (map[row.date] = map[row.date] || []).push(row);
    });
    Object.values(map).forEach((list) => list.sort((a, b) => a.time.localeCompare(b.time)));
    return map;
  }, [rows]);

  const cells = Array.from({ length: 42 }, (_, index) => {
    const day = index - firstWeekday + 1;
    return day >= 1 && day <= daysInMonth ? day : null;
  });

  return (
    <section className="ms-calendar" aria-label="Calendar view">
      <div className="ms-cal-head">
        <button type="button" aria-label="Previous month" onClick={() => setCursor(new Date(year, month - 1, 1))}>
          <Icon name="left" size={18} />
        </button>
        <h3>{cursor.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h3>
        <button type="button" aria-label="Next month" onClick={() => setCursor(new Date(year, month + 1, 1))}>
          <Icon name="right" size={18} />
        </button>
      </div>

      <div className="ms-cal-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((name) => (
          <span key={name} className="ms-cal-dow">
            {name}
          </span>
        ))}

        {cells.map((day, index) => {
          if (!day) return <span key={index} className="ms-cal-cell empty" />;
          const key = `${year}-${pad(month + 1)}-${pad(day)}`;
          const items = byDate[key] || [];
          return (
            <div key={index} className={`ms-cal-cell ${key === today ? "today" : ""}`}>
              <b>{day}</b>
              {items.slice(0, 2).map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`ms-cal-chip ${STATUS_CLASS[item.display]}`}
                  onClick={() => onView(item)}
                  title={`${item.exam} - ${formatTime(item.time)} - ${STATUS_LABEL[item.display]}`}
                >
                  {item.exam}
                </button>
              ))}
              {items.length > 2 && <em>+{items.length - 2} more</em>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* =========================================================
   Page
========================================================= */

export default function MySchedule() {
  const navigate = useNavigate();
  const location = useLocation();

  const [bookings, setBookings] = useState(loadBookings);
  const [now, setNow] = useState(Date.now());

  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [view, setView] = useState("list");
  const [historyOnly, setHistoryOnly] = useState(
    () => new URLSearchParams(location.search).get("history") === "1"
  );
  const [category, setCategory] = useState("All Exams");
  const [modeFilter, setModeFilter] = useState("All Modes");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState("earliest");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const [menuId, setMenuId] = useState(null);
  const [detail, setDetail] = useState(null); // booking id
  const [reschedule, setReschedule] = useState(null); // { id, date, time, error }
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);

  const showToast = useCallback((text) => {
    setToast(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 3800);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  /* keep the clock moving so "Missed" and "Up next" stay correct */
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  /* sync when another tab (e.g. Schedule Exam) changes the data */
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY || event.key === null) setBookings(loadBookings());
    };
    const onFocus = () => setBookings(loadBookings());
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  /* close menus / dialogs */
  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      setMenuId(null);
      setDetail(null);
      setReschedule(null);
    };
    const onClick = (event) => {
      if (!event.target.closest("[data-menu-root]")) setMenuId(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  /* fire browser reminders while this page is open */
  useEffect(() => {
    if (typeof Notification === "undefined") return undefined;

    const check = () => {
      if (Notification.permission !== "granted") return;
      const saved = loadReminders();
      const byId = new Map(bookings.map((booking) => [booking.id, booking]));
      const current = Date.now();
      let changed = false;

      Object.entries(saved).forEach(([id, entry]) => {
        const booking = byId.get(id);
        if (!booking || !["Scheduled", "Rescheduled"].includes(booking.status)) return;

        const examAt = getStart(booking).getTime();
        const attempted = new Set(entry.attempted || []);

        REMINDER_TIMES.forEach(({ key, minutes, label }) => {
          const notifyAt = examAt - minutes * 60 * 1000;
          if (attempted.has(key) || current < notifyAt) return;

          attempted.add(key);
          changed = true;

          if (current - notifyAt <= REMINDER_GRACE_MS) {
            try {
              new Notification(`${booking.exam} exam in ${label}`, {
                body: `${formatDate(booking.date)} at ${formatTime(booking.time)} (${booking.mode})`,
                tag: `${id}-${key}`,
              });
            } catch (error) {
              console.error("Unable to show reminder:", error);
            }
          }
        });

        saved[id] = { ...entry, examAt, attempted: Array.from(attempted) };
      });

      if (changed) saveReminders(saved);
    };

    check();
    const timer = window.setInterval(check, 15000);
    return () => window.clearInterval(timer);
  }, [bookings]);

  /* ---------- derived data ---------- */

  const rows = useMemo(
    () =>
      bookings.map((booking) => ({
        ...booking,
        start: getStart(booking).getTime(),
        display: getDisplayStatus(booking, now),
      })),
    [bookings, now]
  );

  const today = getToday();

  const TABS = useMemo(
    () => [
      { key: "all", label: "All", match: () => true },
      { key: "scheduled", label: "Scheduled", match: (r) => r.display === "Scheduled" },
      {
        key: "upcoming",
        label: "Upcoming",
        match: (r) => isActive(r) && r.start > now && r.start - now <= WEEK_MS,
      },
      { key: "rescheduled", label: "Rescheduled", match: (r) => r.display === "Rescheduled" },
      { key: "completed", label: "Completed", match: (r) => r.display === "Completed" },
      { key: "missed", label: "Missed", match: (r) => r.display === "Missed" },
      { key: "cancelled", label: "Canceled", match: (r) => r.display === "Canceled" },
    ],
    [now]
  );

  const tabCounts = useMemo(() => {
    const counts = {};
    TABS.forEach((item) => {
      counts[item.key] = rows.filter(item.match).length;
    });
    return counts;
  }, [rows, TABS]);

  const stats = useMemo(
    () => [
      { key: "all", label: "Total Exams", value: rows.length, icon: "calendar", tone: "total" },
      { key: "scheduled", label: "Scheduled", value: tabCounts.scheduled, icon: "check", tone: "scheduled" },
      {
        key: "upcoming",
        label: "Upcoming Today",
        value: rows.filter((r) => isActive(r) && r.date === today && r.start > now).length,
        icon: "clock",
        tone: "upcoming",
      },
      { key: "completed", label: "Completed", value: tabCounts.completed, icon: "check", tone: "completed" },
      { key: "missed", label: "Missed", value: tabCounts.missed, icon: "x", tone: "missed" },
      { key: "cancelled", label: "Canceled", value: tabCounts.cancelled, icon: "pause", tone: "canceled" },
    ],
    [rows, tabCounts, today, now]
  );

  const nextExam = useMemo(
    () =>
      rows
        .filter((r) => isActive(r) && r.start > now)
        .sort((a, b) => a.start - b.start)[0] || null,
    [rows, now]
  );

  const categories = useMemo(
    () => ["All Exams", ...Array.from(new Set(rows.map((r) => r.exam))).sort()],
    [rows]
  );

  const filtered = useMemo(() => {
    const activeTab = TABS.find((item) => item.key === tab) || TABS[0];
    const query = search.trim().toLowerCase();

    const list = rows.filter((row) => {
      if (!activeTab.match(row)) return false;
      if (historyOnly && !["Completed", "Missed", "Canceled"].includes(row.display)) return false;
      if (category !== "All Exams" && row.exam !== category) return false;
      if (modeFilter !== "All Modes" && row.mode !== modeFilter) return false;
      if (from && row.date < from) return false;
      if (to && row.date > to) return false;
      if (
        query &&
        ![row.exam, row.mode, row.subject, row.display, STATUS_LABEL[row.display], formatDate(row.date)]
          .join(" ")
          .toLowerCase()
          .includes(query)
      ) {
        return false;
      }
      return true;
    });

    const sorters = {
      earliest: (a, b) => a.start - b.start,
      latest: (a, b) => b.start - a.start,
      exam: (a, b) => a.exam.localeCompare(b.exam) || a.start - b.start,
      status: (a, b) =>
        STATUS_ORDER.indexOf(a.display) - STATUS_ORDER.indexOf(b.display) || a.start - b.start,
    };
    return list.sort(sorters[sort]);
  }, [rows, TABS, tab, historyOnly, category, modeFilter, from, to, search, sort]);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [tab, historyOnly, category, modeFilter, from, to, search, sort]);

  const filtersDirty =
    category !== "All Exams" || modeFilter !== "All Modes" || from || to || sort !== "earliest" || search || tab !== "all" || historyOnly;

  const detailRow = rows.find((row) => row.id === detail) || null;
  const rescheduleRow = reschedule ? rows.find((row) => row.id === reschedule.id) : null;

  /* ---------- actions ---------- */

  const commit = (next, successText) => {
    if (!saveBookings(next)) {
      showToast("Unable to save your changes. Please try again.");
      return false;
    }
    setBookings(next);
    if (successText) showToast(successText);
    return true;
  };

  const resetFilters = () => {
    setCategory("All Exams");
    setModeFilter("All Modes");
    setFrom("");
    setTo("");
    setSort("earliest");
    setSearch("");
    setTab("all");
    setHistoryOnly(false);
  };

  const openView = (row) => {
    setMenuId(null);
    setDetail(row.id);
  };

  const openReschedule = (row) => {
    setMenuId(null);
    setDetail(null);
    setReschedule({ id: row.id, date: row.date, time: row.time, error: "" });
  };

  const markComplete = (row) => {
    setMenuId(null);
    commit(
      bookings.map((item) => (item.id === row.id ? { ...item, status: "Completed" } : item)),
      `${row.exam} marked as completed.`
    );
    setDetail(null);
  };

  const cancelExam = (row) => {
    setMenuId(null);
    if (!window.confirm(`Cancel your ${row.exam} exam on ${formatDate(row.date)}?`)) return;
    commit(
      bookings.map((item) => (item.id === row.id ? { ...item, status: "Canceled" } : item)),
      `${row.exam} has been canceled.`
    );
    setDetail(null);
  };

  const removeExam = (row) => {
    setMenuId(null);
    if (!window.confirm(`Delete this ${row.exam} booking permanently?`)) return;
    const reminders = loadReminders();
    if (reminders[row.id]) {
      delete reminders[row.id];
      saveReminders(reminders);
    }
    commit(
      bookings.filter((item) => item.id !== row.id),
      `${row.exam} booking deleted.`
    );
    setDetail(null);
  };

  const submitReschedule = (event) => {
    event.preventDefault();
    if (!reschedule || !rescheduleRow) return;

    const fail = (text) => setReschedule((current) => ({ ...current, error: text }));
    const { date, time } = reschedule;

    if (!isValidDate(date)) return fail("Please select a new exam date.");
    if (date < getToday()) return fail("Please select today or a future date.");
    if (!isValidTime(time)) return fail("Please select a new exam time.");
    if (TIME_SLOTS.find((slot) => slot.value === time)?.remaining === 0) {
      return fail("This time slot is full. Please select another time.");
    }

    const candidate = getStart({ date, time }).getTime();
    if (candidate <= Date.now()) return fail("Please select a time in the future.");

    const conflict = bookings.some((item) => {
      if (item.id === reschedule.id || ["Canceled", "Cancelled", "Completed"].includes(item.status)) return false;
      if (!isValidDate(item.date) || !isValidTime(item.time)) return false;
      return Math.abs(getStart(item).getTime() - candidate) < ONE_HOUR_MS;
    });
    if (conflict) return fail("Another exam is scheduled within one hour of this time.");

    const ok = commit(
      bookings.map((item) =>
        item.id === reschedule.id
          ? {
              ...item,
              date,
              time,
              status: "Rescheduled",
              rescheduledFrom: item.rescheduledFrom || `${item.date}T${item.time}`,
            }
          : item
      ),
      `${rescheduleRow.exam} rescheduled to ${formatDate(date)} at ${formatTime(time)}.`
    );

    if (ok) {
      const reminders = loadReminders();
      if (reminders[reschedule.id]) {
        reminders[reschedule.id] = { examAt: candidate, attempted: [] };
        saveReminders(reminders);
      }
      setReschedule(null);
    }
  };

  const enableReminders = async () => {
    if (typeof Notification === "undefined") {
      showToast("This browser does not support exam reminders.");
      return;
    }

    const upcoming = rows.filter((row) => isActive(row) && row.start > Date.now() + ONE_HOUR_MS);
    if (!upcoming.length) {
      showToast("No upcoming exams need reminders. Reminders start at least one hour before an exam.");
      return;
    }

    let permission = Notification.permission;
    if (permission !== "granted") {
      try {
        permission = await Notification.requestPermission();
      } catch (error) {
        showToast("Unable to request browser notification permission.");
        return;
      }
    }
    if (permission !== "granted") {
      showToast("Notification permission was not granted.");
      return;
    }

    const saved = loadReminders();
    const current = Date.now();
    upcoming.forEach((row) => {
      const attempted = new Set(saved[row.id]?.attempted || []);
      REMINDER_TIMES.forEach(({ key, minutes }) => {
        if (current - (row.start - minutes * 60 * 1000) > REMINDER_GRACE_MS) attempted.add(key);
      });
      saved[row.id] = { examAt: row.start, attempted: Array.from(attempted) };
    });

    if (saveReminders(saved)) {
      showToast(
        `Reminders on for ${upcoming.length} upcoming exam${upcoming.length > 1 ? "s" : ""} (24 hours and 1 hour before). Keep this page open for alerts.`
      );
    } else {
      showToast("Unable to save your exam reminders.");
    }
  };

  const exportCsv = () => {
    if (!filtered.length) {
      showToast("There are no exams to export.");
      return;
    }
    const lines = [
      ["Booking ID", "Exam", "Mode", "Subject", "Date", "Time", "Status", "Booked on"],
      ...filtered.map((row) => [
        row.id,
        row.exam,
        row.mode,
        row.subject || "Full Test",
        formatDate(row.date),
        formatTime(row.time),
        STATUS_LABEL[row.display],
        row.createdAt ? new Date(row.createdAt).toLocaleString("en-IN") : "",
      ]),
    ].map((line) => line.map(escapeCsv).join(","));

    const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-exam-schedule.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Exported ${filtered.length} exam${filtered.length > 1 ? "s" : ""}.`);
  };

  const actions = {
    view: openView,
    reschedule: openReschedule,
    complete: markComplete,
    cancel: cancelExam,
    remove: removeExam,
  };

  const shownRows = filtered.slice(0, visible);
  const goToSchedule = () => navigate(SCHEDULE_EXAM_PATH);

  /* ---------- render ---------- */

  return (
    <div className="ms-app">
      <Sidebar navigate={navigate} />

      <main className="ms-main">
        <Header searchValue={search} onSearchChange={setSearch} />

        {/* TITLE AREA */}
        <section className="ms-hero">
          <HeroWaves />
          <FaintCap className="ms-hero-cap" />
          <div className="ms-hero-inner">
            <div className="ms-title-block">
              <CalendarArt className="ms-title-art" />
              <div>
                <h1>My Schedule</h1>
                <p>Plan, manage and track your exam schedules.</p>
              </div>
            </div>
          </div>
          <StudentArt className="ms-hero-student" />
        </section>

        <section className="ms-content">
          {/* UP NEXT BANNER */}
          <div className="ms-banner">
            <ClipboardArt className="ms-banner-art" />

            <div className="ms-banner-text">
              <span className="ms-banner-kicker">{nextExam ? "UP NEXT" : "NO UPCOMING EXAMS"}</span>
              {nextExam ? (
                <>
                  <strong>{nextExam.exam}</strong>
                  <span className="ms-banner-meta">
                    <Icon name="clock" size={18} />
                    {formatDate(nextExam.date)} • {formatTime(nextExam.time)} • {nextExam.mode}
                  </span>
                </>
              ) : (
                <>
                  <strong>Nothing scheduled yet</strong>
                  <span className="ms-banner-meta">Book your next exam in a few simple steps.</span>
                </>
              )}
            </div>

            <button
              type="button"
              className="ms-btn primary banner-cta"
              onClick={() => (nextExam ? openView(nextExam) : goToSchedule())}
            >
              {nextExam ? "View Details" : "Schedule Exam"} <Icon name="arrow" size={18} />
            </button>
          </div>

          {/* STATS */}
          <div className="ms-stats">
            {stats.map((item, index) => (
              <button
                type="button"
                key={item.label}
                className="ms-stat"
                style={{ "--i": index }}
                onClick={() => {
                  setTab(item.key);
                  setView("list");
                }}
                aria-label={`${item.label}: ${item.value}. Show these exams`}
              >
                <span className={`ms-stat-icon ${item.tone}`}>
                  <Icon name={item.icon} size={item.icon === "pause" ? 22 : 26} />
                </span>
                <span className="ms-stat-text">
                  <strong>
                    <CountUp value={item.value} />
                  </strong>
                  <small>{item.label}</small>
                </span>
              </button>
            ))}
          </div>

          {/* TABS + VIEW TOGGLE */}
          <div className="ms-tabs-row">
            <div className="ms-tabs" role="tablist" aria-label="Filter by status">
              {TABS.map((item) => (
                <button
                  type="button"
                  key={item.key}
                  role="tab"
                  aria-selected={tab === item.key}
                  className={`ms-tab ${tab === item.key ? "active" : ""}`}
                  onClick={() => setTab(item.key)}
                >
                  {item.label} ({tabCounts[item.key]})
                </button>
              ))}
            </div>

            <div className="ms-view-toggle" role="group" aria-label="Choose view">
              <button
                type="button"
                className={view === "list" ? "active" : ""}
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
              >
                <Icon name="list" size={17} /> List
              </button>
              <button
                type="button"
                className={view === "calendar" ? "active" : ""}
                aria-pressed={view === "calendar"}
                onClick={() => setView("calendar")}
              >
                <Icon name="grid" size={17} /> Calendar
              </button>
            </div>
          </div>

          {/* FILTERS */}
          <div className="ms-filters">
            <label className="ms-field">
              <span className="ms-label">
                <Icon name="book" size={18} /> Exam Category
              </span>
              <span className="ms-select">
                <Icon name="user" size={18} className="lead" />
                <select value={category} onChange={(event) => setCategory(event.target.value)}>
                  {categories.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                <Icon name="chevron" size={18} className="chev" />
              </span>
            </label>

            <label className="ms-field">
              <span className="ms-label">
                <Icon name="wifi" size={18} /> Mode
              </span>
              <span className="ms-select">
                <Icon name="user" size={18} className="lead" />
                <select value={modeFilter} onChange={(event) => setModeFilter(event.target.value)}>
                  <option>All Modes</option>
                  <option>Online</option>
                  <option>Offline</option>
                </select>
                <Icon name="chevron" size={18} className="chev" />
              </span>
            </label>

            <label className="ms-field">
              <span className="ms-label">
                <Icon name="calendar" size={18} /> From
              </span>
              <span className={`ms-date ${from ? "" : "empty"}`}>
                <Icon name="calendar" size={18} className="lead" />
                <input type="date" value={from} max={to || undefined} onChange={(event) => setFrom(event.target.value)} />
                <em>Any Date</em>
                <Icon name="calendar" size={18} className="trail" />
              </span>
            </label>

            <label className="ms-field">
              <span className="ms-label">
                <Icon name="calendar" size={18} /> To
              </span>
              <span className={`ms-date ${to ? "" : "empty"}`}>
                <Icon name="calendar" size={18} className="lead" />
                <input type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} />
                <em>Any Date</em>
                <Icon name="calendar" size={18} className="trail" />
              </span>
            </label>

            <label className="ms-field">
              <span className="ms-label">
                <Icon name="sort" size={18} /> Sort
              </span>
              <span className="ms-select">
                <Icon name="sort" size={18} className="lead" />
                <select value={sort} onChange={(event) => setSort(event.target.value)}>
                  {SORTS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <Icon name="chevron" size={18} className="chev" />
              </span>
            </label>

            <button type="button" className="ms-reset" onClick={resetFilters} disabled={!filtersDirty}>
              <Icon name="filter" size={18} /> Reset Filters
            </button>
          </div>

          {/* RESULTS BAR */}
          <div className="ms-results-bar">
            <p>
              {filtered.length} exam{filtered.length === 1 ? "" : "s"} found
              {historyOnly && <span className="ms-history-tag">Booking history</span>}
            </p>
            <div className="ms-results-actions">
              <button type="button" className="ms-chip-btn" onClick={enableReminders}>
                <Icon name="bell" size={16} /> Reminders
              </button>
              <button type="button" className="ms-chip-btn" onClick={exportCsv}>
                <Icon name="download" size={16} /> Export CSV
              </button>
              <button
                type="button"
                className={`ms-chip-btn ${historyOnly ? "on" : ""}`}
                aria-pressed={historyOnly}
                onClick={() => setHistoryOnly((value) => !value)}
              >
                <Icon name="history" size={16} /> {historyOnly ? "All Bookings" : "Booking History"}
              </button>
              <button type="button" className="ms-chip-btn" onClick={() => window.print()}>
                <Icon name="print" size={16} /> Print
              </button>
            </div>
          </div>

          {/* LIST / CALENDAR */}
          {view === "calendar" ? (
            <CalendarView rows={filtered} onView={openView} />
          ) : filtered.length === 0 ? (
            <div className="ms-empty">
              <span className="ms-empty-icon">
                <Icon name="calendar" size={34} />
              </span>
              {rows.length === 0 ? (
                <>
                  <h3>No exams scheduled yet</h3>
                  <p>Book your first exam and it will show up here.</p>
                  <button type="button" className="ms-btn primary" onClick={goToSchedule}>
                    <Icon name="plus" size={18} /> Schedule New Exam
                  </button>
                </>
              ) : (
                <>
                  <h3>No exams match these filters</h3>
                  <p>Try a different status, date range or search.</p>
                  <button type="button" className="ms-btn outline" onClick={resetFilters}>
                    <Icon name="reset" size={18} /> Reset Filters
                  </button>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="ms-list">
                {shownRows.map((row, index) => (
                  <ExamRow
                    key={row.id}
                    row={row}
                    index={index % PAGE_SIZE}
                    now={now}
                    menuOpen={menuId === row.id}
                    onToggleMenu={(id) => setMenuId((current) => (current === id ? null : id))}
                    actions={actions}
                  />
                ))}
              </div>

              {filtered.length > visible && (
                <button
                  type="button"
                  className="ms-more"
                  onClick={() => setVisible((count) => count + PAGE_SIZE)}
                >
                  Show more ({filtered.length - visible} remaining)
                </button>
              )}
            </>
          )}
        </section>
      </main>

      {/* DETAILS DIALOG */}
      {detailRow && (
        <div className="ms-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setDetail(null)}>
          <div className="ms-modal" role="dialog" aria-modal="true" aria-labelledby="ms-detail-title">
            <div className="ms-modal-head">
              <span className="ms-row-avatar">{detailRow.exam.charAt(0).toUpperCase()}</span>
              <div>
                <h2 id="ms-detail-title">{detailRow.exam}</h2>
                <StatusPill status={detailRow.display} />
              </div>
              <button type="button" className="ms-modal-close" aria-label="Close" onClick={() => setDetail(null)}>
                <Icon name="x" size={20} />
              </button>
            </div>

            <dl className="ms-detail-grid">
              <div>
                <dt>Date</dt>
                <dd>{formatDate(detailRow.date)}</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>{formatTime(detailRow.time)}</dd>
              </div>
              <div>
                <dt>Mode</dt>
                <dd>{detailRow.mode}</dd>
              </div>
              <div>
                <dt>Subject</dt>
                <dd>{detailRow.subject || "Full Test"}</dd>
              </div>
              <div className="wide">
                <dt>Booking ID</dt>
                <dd>{detailRow.id}</dd>
              </div>
              {detailRow.createdAt && (
                <div className="wide">
                  <dt>Booked on</dt>
                  <dd>{new Date(detailRow.createdAt).toLocaleString("en-IN")}</dd>
                </div>
              )}
              {detailRow.rescheduledFrom && (
                <div className="wide">
                  <dt>Originally scheduled for</dt>
                  <dd>
                    {formatDate(detailRow.rescheduledFrom.split("T")[0])} at{" "}
                    {formatTime(detailRow.rescheduledFrom.split("T")[1])}
                  </dd>
                </div>
              )}
            </dl>

            <div className="ms-modal-actions">
              {isActive(detailRow) && (
                <>
                  <button type="button" className="ms-btn outline" onClick={() => openReschedule(detailRow)}>
                    <Icon name="edit" size={17} /> Reschedule
                  </button>
                  <button type="button" className="ms-btn danger" onClick={() => cancelExam(detailRow)}>
                    <Icon name="ban" size={17} /> Cancel exam
                  </button>
                </>
              )}
              <button type="button" className="ms-btn primary" onClick={() => setDetail(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESCHEDULE DIALOG */}
      {reschedule && rescheduleRow && (
        <div className="ms-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setReschedule(null)}>
          <form className="ms-modal" role="dialog" aria-modal="true" aria-labelledby="ms-resched-title" onSubmit={submitReschedule}>
            <div className="ms-modal-head">
              <span className="ms-row-avatar">{rescheduleRow.exam.charAt(0).toUpperCase()}</span>
              <div>
                <h2 id="ms-resched-title">Reschedule {rescheduleRow.exam}</h2>
                <small>
                  Currently {formatDate(rescheduleRow.date)} at {formatTime(rescheduleRow.time)}
                </small>
              </div>
              <button type="button" className="ms-modal-close" aria-label="Close" onClick={() => setReschedule(null)}>
                <Icon name="x" size={20} />
              </button>
            </div>

            <div className="ms-resched-fields">
              <label className="ms-field">
                <span className="ms-label">New date</span>
                <input
                  type="date"
                  value={reschedule.date}
                  min={getToday()}
                  required
                  onChange={(event) => setReschedule({ ...reschedule, date: event.target.value, error: "" })}
                />
              </label>

              <div className="ms-field">
                <span className="ms-label">New time</span>
                <div className="ms-slot-grid" role="group" aria-label="Available time slots">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      type="button"
                      key={slot.value}
                      disabled={slot.remaining === 0}
                      aria-pressed={reschedule.time === slot.value}
                      className={`ms-slot ${reschedule.time === slot.value ? "selected" : ""}`}
                      onClick={() => setReschedule({ ...reschedule, time: slot.value, error: "" })}
                    >
                      <strong>{formatTime(slot.value)}</strong>
                      <small>{slot.remaining === 0 ? "Full" : `${slot.remaining} left`}</small>
                    </button>
                  ))}
                </div>
                <small className="ms-note">Demo availability only; seat counts are sample data.</small>
              </div>
            </div>

            {reschedule.error && (
              <div className="ms-alert" role="alert" key={reschedule.error}>
                {reschedule.error}
              </div>
            )}

            <div className="ms-modal-actions">
              <button type="button" className="ms-btn outline" onClick={() => setReschedule(null)}>
                Keep current time
              </button>
              <button type="submit" className="ms-btn primary">
                Save new time
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="ms-toast" role="status" key={toast}>
          {toast}
        </div>
      )}
    </div>
  );
}