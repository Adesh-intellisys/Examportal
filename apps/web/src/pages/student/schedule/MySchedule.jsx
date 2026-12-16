import React, { useEffect, useMemo, useState } from "react";
import "../../../styles/MySchedule.css";

/* =========================================================
   CONFIGURATION
========================================================= */

const STORAGE_KEY = "scheduledExams";
const REMINDER_STORAGE_KEY = "examScheduleReminders";
const FIRST_SEEN_KEY = "my-schedule-first-seen";

const statuses = [
  "All",
  "Scheduled",
  "Upcoming",
  "Rescheduled",
  "Completed",
  "Missed",
  "Canceled",
];

const modes = ["Online", "Offline"];

const cancellationReasons = [
  "Plans changed",
  "Unable to attend",
  "Booked by mistake",
  "Payment issue",
  "Other",
];

const reminderTimes = [
  { key: "24-hours", minutes: 1440, label: "24 hours" },
  { key: "1-hour", minutes: 60, label: "1 hour" },
];

const MAX_RESCHEDULE_DAYS = 30;
const MAX_RESCHEDULES = 1;
const ONE_DAY = 24 * 60 * 60 * 1000;

const todayISO = () => {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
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

const formatDate = (value) => {
  if (!isValidDate(value)) return "Date not set";

  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!/^\d{2}:\d{2}$/.test(value || "")) return "Time not set";

  const [hours, minutes] = value.split(":").map(Number);

  if (hours > 23 || minutes > 59) return "Invalid time";

  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getExamTimestamp = (booking) => {
  if (
    !isValidDate(booking.date) ||
    !/^\d{2}:\d{2}$/.test(booking.time || "")
  ) {
    return NaN;
  }

  return new Date(`${booking.date}T${booking.time}:00`).getTime();
};

const getStatus = (booking) => {
  if (["Completed", "Canceled", "Missed"].includes(booking.status)) {
    return booking.status;
  }

  const examAt = getExamTimestamp(booking);

  if (!Number.isFinite(examAt)) return booking.status || "Scheduled";
  if (examAt < Date.now()) return "Missed";

  if (
    booking.status === "Rescheduled" ||
    (booking.rescheduleCount || 0) > 0
  ) {
    return "Rescheduled";
  }

  if (booking.date === todayISO()) return "Upcoming";

  return "Scheduled";
};

const isUpcoming = (booking) => {
  const status = getStatus(booking);

  return (
    ["Scheduled", "Upcoming", "Rescheduled"].includes(status) &&
    getExamTimestamp(booking) > Date.now()
  );
};

const countdownText = (booking) => {
  const diff = getExamTimestamp(booking) - Date.now();

  if (!Number.isFinite(diff)) return "Date/time unavailable";
  if (diff <= 0) return "Exam time passed";

  const days = Math.floor(diff / ONE_DAY);
  const hours = Math.floor((diff % ONE_DAY) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);

  if (days) return `${days}d ${hours}h remaining`;
  if (hours) return `${hours}h ${minutes}m remaining`;

  return `${minutes}m remaining`;
};

const getCountdownParts = (booking, now) => {
  const diff = getExamTimestamp(booking) - now;

  if (!Number.isFinite(diff) || diff <= 0) return null;

  const totalSeconds = Math.floor(diff / 1000);
  return [
    { label: "DAYS", value: Math.floor(totalSeconds / 86400) },
    { label: "HRS", value: Math.floor((totalSeconds % 86400) / 3600) },
    { label: "MINS", value: Math.floor((totalSeconds % 3600) / 60) },
    { label: "SECS", value: totalSeconds % 60 },
  ];
};

function UpcomingCountdown({ booking }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const parts = getCountdownParts(booking, now);

  if (!parts) {
    return <div className="upcoming-countdown">{countdownText(booking)}</div>;
  }

  return (
    <div
      className="upcoming-countdown"
      aria-label={parts.map(({ value, label }) => `${value} ${label.toLowerCase()}`).join(", ")}
    >
      {parts.map(({ label, value }) => (
        <div className="countdown-unit" key={label}>
          <strong>{String(value).padStart(2, "0")}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

const getMaxRescheduleDate = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + MAX_RESCHEDULE_DAYS);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

const getRescheduleError = (booking) => {
  if ((booking.rescheduleCount || 0) >= MAX_RESCHEDULES) {
    return "This exam has already used its one allowed reschedule.";
  }

  const examAt = getExamTimestamp(booking);

  if (!Number.isFinite(examAt)) {
    return "This exam does not have a valid date and time.";
  }

  if (examAt - Date.now() < ONE_DAY) {
    return "Rescheduling is allowed until 24 hours before the exam.";
  }

  return "";
};

const isRefundEligible = (booking) => {
  const examAt = getExamTimestamp(booking);

  return Number.isFinite(examAt) && examAt - Date.now() >= ONE_DAY;
};

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

const displayLabel = (status) => {
  if (status === "Scheduled" || status === "Upcoming") return "Active";
  return status;
};

const statusClass = (status) => {
  return `status-${displayLabel(status).toLowerCase()}`;
};

const getCategory = (exam) => {
  const name = exam.toLowerCase();

  if (name.includes("jee")) return "JEE";
  if (name.includes("neet")) return "NEET";
  if (name.includes("cet")) return "CET";
  if (name.includes("fmge")) return "FMGE";

  return "Other";
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function MySchedule({
  bookings: externalBookings,
  onStatusChange,
  onUpdate,
  onScheduleAnother,
  loading = false,
  storageMessage = "",
  searchValue,
  onSearchChange,
  showExamReminders,
  onOpenExamReminders,
  onCloseExamReminders,
}) {
  const [localBookings, setLocalBookings] = useState(() =>
    readStorage(STORAGE_KEY, [])
  );

  const bookings = Array.isArray(externalBookings)
    ? externalBookings
    : localBookings;

  const [search, setSearch] = useState(searchValue || "");
  const [activeStatus, setActiveStatus] = useState("All");
  const [examType, setExamType] = useState("All Exams");
  const [modeFilter, setModeFilter] = useState("All Modes");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("current");

  const [view, setView] = useState("list");
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const [selectedDetails, setSelectedDetails] = useState(null);
  const [editing, setEditing] = useState(null);
  const [canceling, setCanceling] = useState(null);

  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editMode, setEditMode] = useState("Online");

  const [cancellationReason, setCancellationReason] = useState("");
  const [customReason, setCustomReason] = useState("");

  const [reminders, setReminders] = useState(() =>
    readStorage(REMINDER_STORAGE_KEY, {})
  );

  const [reminderExam, setReminderExam] = useState(null);
  const [reminderMessage, setReminderMessage] = useState("");
  const [remindersOpen, setRemindersOpen] = useState(false);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyTab, setHistoryTab] = useState("Canceled");

  const [message, setMessage] = useState("");
  const [menuId, setMenuId] = useState(null);
  const [clock, setClock] = useState(Date.now());

  const isControlled = Array.isArray(externalBookings);

  const updateLocalBookings = (next) => {
    setLocalBookings(next);

    if (!writeStorage(STORAGE_KEY, next)) {
      setMessage("Unable to save your schedule in this browser.");
    }
  };

  useEffect(() => {
    if (searchValue !== undefined) setSearch(searchValue);
  }, [searchValue]);

  useEffect(() => {
    if (!isControlled) {
      setLocalBookings(readStorage(STORAGE_KEY, []));
    }
  }, [isControlled]);

  useEffect(() => {
    writeStorage(REMINDER_STORAGE_KEY, reminders);
  }, [reminders]);

  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (showExamReminders) setRemindersOpen(true);
    else if (showExamReminders === false) setRemindersOpen(false);
  }, [showExamReminders]);

  const enriched = useMemo(() => {
    return bookings.map((booking) => ({
      booking,
      status: getStatus(booking),
    }));
  }, [bookings, clock]);

  const counts = useMemo(() => {
    const result = { All: bookings.length };

    statuses.slice(1).forEach((status) => {
      result[status] = enriched.filter(
        (item) => item.status === status
      ).length;
    });

    return result;
  }, [bookings.length, enriched]);

  const upcomingCount = enriched.filter(({ booking }) =>
    isUpcoming(booking)
  ).length;

  const upcomingTodayCount = enriched.filter(
    ({ booking }) => isUpcoming(booking) && booking.date === todayISO()
  ).length;

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    const start = dateFrom && dateTo && dateFrom > dateTo
      ? dateTo
      : dateFrom;

    const end = dateFrom && dateTo && dateFrom > dateTo
      ? dateFrom
      : dateTo;

    return enriched
      .filter(({ booking, status }) => {
        const searchable = [
          booking.exam,
          booking.id,
          booking.mode,
          status,
          displayLabel(status),
          formatDate(booking.date),
        ]
          .join(" ")
          .toLowerCase();

        const matchesStatus =
          activeStatus === "All" ||
          (activeStatus === "Upcoming"
            ? isUpcoming(booking)
            : status === activeStatus);

        return (
          matchesStatus &&
          (!query || searchable.includes(query)) &&
          (examType === "All Exams" ||
            getCategory(booking.exam) === examType) &&
          (modeFilter === "All Modes" ||
            booking.mode?.toLowerCase() === modeFilter.toLowerCase()) &&
          (!start || booking.date >= start) &&
          (!end || booking.date <= end)
        );
      })
      .sort((a, b) => {
        if (sortBy === "name") {
          return a.booking.exam.localeCompare(b.booking.exam);
        }

        const aDate = getExamTimestamp(a.booking);
        const bDate = getExamTimestamp(b.booking);

        if (sortBy === "date-desc") return bDate - aDate;
        if (sortBy === "date-asc") return aDate - bDate;

        const aUpcoming = isUpcoming(a.booking);
        const bUpcoming = isUpcoming(b.booking);

        if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;

        return aDate - bDate;
      });
  }, [
    enriched,
    search,
    activeStatus,
    examType,
    modeFilter,
    dateFrom,
    dateTo,
    sortBy,
  ]);

  const upcoming = useMemo(() => {
    return enriched
      .filter(({ booking }) => isUpcoming(booking))
      .sort(
        (a, b) =>
          getExamTimestamp(a.booking) - getExamTimestamp(b.booking)
      )[0]?.booking || null;
  }, [enriched]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      1
    ).getDay();

    const days = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + 1,
      0
    ).getDate();

    return Array.from({ length: 42 }, (_, index) => {
      const day = index - firstDay + 1;
      return day > 0 && day <= days ? day : null;
    });
  }, [calendarMonth]);

  const cancellationHistory = bookings.flatMap((booking) => {
    const history = Array.isArray(booking.cancellationHistory)
      ? booking.cancellationHistory
      : [];

    if (history.length) {
      return history.map((item, index) => ({
        ...item,
        booking,
        key: `${booking.id}-cancel-${index}`,
      }));
    }

    if (booking.status === "Canceled") {
      return [{
        reason: booking.cancellationReason || "Not recorded",
        canceledAt: booking.canceledAt,
        refundEligible: booking.refundEligible,
        booking,
        key: `${booking.id}-cancel`,
      }];
    }

    return [];
  }).sort(
    (a, b) =>
      new Date(b.canceledAt || 0) - new Date(a.canceledAt || 0)
  );

  const rescheduleHistory = bookings.flatMap((booking) => {
    const history = Array.isArray(booking.rescheduleHistory)
      ? booking.rescheduleHistory
      : [];

    if (history.length) {
      return history.map((item, index) => ({
        ...item,
        booking,
        key: `${booking.id}-reschedule-${index}`,
      }));
    }

    if (
      (booking.rescheduleCount || 0) > 0 ||
      booking.status === "Rescheduled"
    ) {
      return [{
        fromDate: "",
        fromTime: "",
        toDate: booking.date,
        toTime: booking.time,
        booking,
        key: `${booking.id}-reschedule`,
      }];
    }

    return [];
  }).sort(
    (a, b) =>
      new Date(b.rescheduledAt || 0) - new Date(a.rescheduledAt || 0)
  );

  /* =========================================================
     BOOKING ACTIONS
  ========================================================= */

  const startEdit = (booking) => {
    const error = getRescheduleError(booking);

    if (error) {
      setMessage(error);
      return;
    }

    setEditing(booking);
    setEditDate(booking.date);
    setEditTime(booking.time);
    setEditMode(booking.mode || "Online");
    setMessage("");
  };

  const saveEdit = async () => {
    if (!editing) return;

    if (editDate === editing.date && editTime === editing.time) {
      setMessage("Change the exam date or time before saving.");
      return;
    }

    const policyError = getRescheduleError(editing);

    if (policyError) {
      setMessage(policyError);
      return;
    }

    if (
      !isValidDate(editDate) ||
      editDate < todayISO() ||
      !/^\d{2}:\d{2}$/.test(editTime)
    ) {
      setMessage("Choose a valid date (today or later) and time.");
      return;
    }

    const [hours, minutes] = editTime.split(":").map(Number);

    if (hours > 23 || minutes > 59) {
      setMessage("Choose a valid exam time.");
      return;
    }

    if (
      editDate !== editing.date &&
      editDate > getMaxRescheduleDate()
    ) {
      setMessage(
        `A rescheduled exam date must be within the next ${MAX_RESCHEDULE_DAYS} days.`
      );
      return;
    }

    const newExamAt = new Date(
      `${editDate}T${editTime}:00`
    ).getTime();

    if (newExamAt <= Date.now()) {
      setMessage("Choose a future exam date and time.");
      return;
    }

    const updated = {
      ...editing,
      date: editDate,
      time: editTime,
      mode: editMode,
      rescheduleCount: (editing.rescheduleCount || 0) + 1,
      rescheduleHistory: [
        ...(editing.rescheduleHistory || []),
        {
          fromDate: editing.date,
          fromTime: editing.time,
          toDate: editDate,
          toTime: editTime,
          rescheduledAt: new Date().toISOString(),
        },
      ],
      status: "Rescheduled",
    };

    if (onUpdate) {
      const error = await onUpdate(updated);

      if (error) {
        setMessage(error);
        return;
      }
    } else {
      const next = bookings.map((item) =>
        item.id === editing.id ? updated : item
      );
      updateLocalBookings(next);
    }

    setEditing(null);
    setMessage("Exam rescheduled successfully.");
  };

  const startCancel = (booking) => {
    setCanceling(booking);
    setCancellationReason("");
    setCustomReason("");
    setMessage("");
  };

  const confirmCancel = async () => {
    if (!canceling) return;

    const reason =
      cancellationReason === "Other"
        ? customReason.trim()
        : cancellationReason;

    if (!reason) {
      setMessage("Select or enter a cancellation reason.");
      return;
    }

    const canceledAt = new Date().toISOString();

    const cancellation = {
      cancellationReason: reason,
      refundEligible: isRefundEligible(canceling),
      canceledAt,
    };

    const updated = {
      ...canceling,
      status: "Canceled",
      ...cancellation,
      cancellationHistory: [
        ...(canceling.cancellationHistory || []),
        cancellation,
      ],
    };

    if (onStatusChange) {
      const error = await onStatusChange(
        canceling.id,
        "Canceled",
        cancellation
      );

      if (error) {
        setMessage(error);
        return;
      }
    } else {
      updateLocalBookings(
        bookings.map((item) =>
          item.id === canceling.id ? updated : item
        )
      );
    }

    setCanceling(null);
    setMessage("Exam canceled successfully.");
  };

  const restoreBooking = async (booking) => {
    const updated = {
      ...booking,
      status: "Scheduled",
      cancellationReason: "",
      canceledAt: "",
      refundEligible: false,
    };

    if (onStatusChange) {
      const error = await onStatusChange(booking.id, "Scheduled");

      if (error) {
        setMessage(error);
        return;
      }
    } else {
      updateLocalBookings(
        bookings.map((item) =>
          item.id === booking.id ? updated : item
        )
      );
    }

    setMessage("Booking restored successfully.");
  };

  /* =========================================================
     REMINDERS
  ========================================================= */

  const openReminders = () => {
    setReminderMessage("");
    setRemindersOpen(true);

    if (onOpenExamReminders) onOpenExamReminders();
  };

  const closeReminders = () => {
    setRemindersOpen(false);

    if (onCloseExamReminders) onCloseExamReminders();
  };

  const enableReminders = async () => {
    if (!reminderExam) return;

    if (!("Notification" in window)) {
      setReminderMessage(
        "Browser notifications are not supported in this browser."
      );
      return;
    }

    const examAt = getExamTimestamp(reminderExam);

    if (!Number.isFinite(examAt) || examAt <= Date.now()) {
      setReminderMessage("This exam has no valid upcoming date and time.");
      return;
    }

    const pending = reminderTimes.filter(
      ({ minutes }) =>
        examAt - minutes * 60000 > Date.now()
    );

    if (!pending.length) {
      setReminderMessage("Both reminder times have passed for this exam.");
      return;
    }

    let permission = Notification.permission;

    if (permission !== "granted") {
      permission = await Notification.requestPermission();
    }

    if (permission !== "granted") {
      setReminderMessage(
        "Allow browser notifications to enable exam reminders."
      );
      return;
    }

    const next = {
      ...reminders,
      [reminderExam.id]: {
        examAt,
        attempted: [],
      },
    };

    setReminders(next);
    writeStorage(REMINDER_STORAGE_KEY, next);

    setMessage(
      `Reminders enabled for ${pending
        .map((item) => item.label)
        .join(" and ")} before ${reminderExam.exam}. Keep My Schedule open.`
    );

    setReminderExam(null);
  };

  const disableReminders = () => {
    if (!reminderExam) return;

    const next = { ...reminders };
    delete next[reminderExam.id];

    setReminders(next);
    writeStorage(REMINDER_STORAGE_KEY, next);

    setMessage(`Reminders disabled for ${reminderExam.exam}.`);
    setReminderExam(null);
  };

  useEffect(() => {
    const next = { ...reminders };
    let changed = false;

    bookings.forEach((booking) => {
      const saved = next[booking.id];

      if (!saved) return;

      if (!isUpcoming(booking)) {
        delete next[booking.id];
        changed = true;
        return;
      }

      const examAt = getExamTimestamp(booking);

      if (saved.examAt !== examAt) {
        next[booking.id] = {
          examAt,
          attempted: [],
        };
        changed = true;
        return;
      }

      const attempted = new Set(saved.attempted || []);

      reminderTimes.forEach(({ key, minutes, label }) => {
        const notifyAt = examAt - minutes * 60000;

        if (attempted.has(key) || Date.now() < notifyAt) return;

        attempted.add(key);

        if (
          Date.now() - notifyAt <= 60000 &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          new Notification(`${booking.exam} exam reminder`, {
            body: `Your ${booking.exam} exam starts in ${label}.`,
            tag: `exam-reminder-${booking.id}-${key}`,
          });
        }
      });

      next[booking.id] = {
        examAt,
        attempted: [...attempted],
      };

      changed = true;
    });

    if (changed) {
      setReminders(next);
      writeStorage(REMINDER_STORAGE_KEY, next);
    }
  }, [clock, bookings]);

  /* =========================================================
     UTILITIES
  ========================================================= */

  const resetFilters = () => {
    setActiveStatus("All");
    setSearch("");
    onSearchChange?.("");
    setExamType("All Exams");
    setModeFilter("All Modes");
    setDateFrom("");
    setDateTo("");
    setSortBy("current");
  };

  const exportCSV = () => {
    const rows = [
      ["Exam", "Date", "Time", "Mode", "Status", "Booking ID"],
      ...filtered.map(({ booking, status }) => [
        booking.exam,
        booking.date,
        booking.time,
        booking.mode,
        status,
        booking.id,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) =>
            `"${String(cell ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "my-exam-schedule.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const changeSearch = (value) => {
    setSearch(value);
    onSearchChange?.(value);
  };

  const handleScheduleAnother = () => {
    if (onScheduleAnother) {
      onScheduleAnother();
    } else {
      window.location.href = "/schedule-exam.html";
    }
  };

  const changeMonth = (amount) => {
    setCalendarMonth(
      new Date(
        calendarMonth.getFullYear(),
        calendarMonth.getMonth() + amount,
        1
      )
    );
  };

  const statItems = [
    { label: "Total Exams", count: counts.All, icon: "▦", color: "purple" },
    { label: "Scheduled", count: counts.Scheduled, icon: "✓", color: "green" },
    {
      label: "Upcoming Today",
      count: upcomingTodayCount,
      icon: "◷",
      color: "blue",
    },
    {
      label: "Completed",
      count: counts.Completed,
      icon: "✓",
      color: "teal",
    },
    { label: "Missed", count: counts.Missed, icon: "×", color: "red" },
    {
      label: "Canceled",
      count: counts.Canceled,
      icon: "Ⅱ",
      color: "orange",
    },
  ];

  const monthLabel = calendarMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="my-schedule-page">
      {/* HERO */}
      <section className="schedule-hero">
        <div className="hero-decoration hero-decoration-one" />
        <div className="hero-decoration hero-decoration-two" />

        <div className="schedule-hero-inner">
          <div className="schedule-hero-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M7 3v4m10-4v4M3 9h18m-13 4h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01" />
            </svg>
          </div>

          <div className="schedule-hero-copy">
            <h1>My Schedule</h1>
            <p>Plan, manage and track your exam schedules.</p>
          </div>

          <div className="hero-art" aria-hidden="true">
            🗓️
            <span>🧑‍💻</span>
          </div>
        </div>
      </section>

      <main className="schedule-container">
        {/* UPCOMING BANNER */}
        {upcoming && (
          <section className="upcoming-banner">
            <div className="upcoming-glow" />

            <div className="upcoming-copy">
              <span className="upcoming-label">UP NEXT</span>

              <h2>{upcoming.exam}</h2>

              <div className="upcoming-details">
                <span>▦ {formatDate(upcoming.date)}</span>
                <span>◷ {formatTime(upcoming.time)}</span>
                <span>
                  <i className={`mode-dot ${upcoming.mode === "Offline" ? "offline" : ""}`} />
                  {upcoming.mode}
                </span>
              </div>

              <UpcomingCountdown booking={upcoming} />
            </div>

            <div className="upcoming-art">🎯</div>

            <button
              className="upcoming-view-button"
              onClick={() => setSelectedDetails(upcoming)}
            >
              View Details →
            </button>
          </section>
        )}

        {/* STATISTICS */}
        <section className="schedule-statistics">
          {statItems.map((item) => (
            <div className="stat-card" key={item.label}>
              <div className={`stat-icon ${item.color}`}>
                {item.icon}
              </div>

              <div>
                <h3>{item.count}</h3>
                <p>{item.label}</p>
              </div>
            </div>
          ))}
        </section>

        {/* SEARCH */}
        <div className="schedule-search">
          <span>⌕</span>
          <input
            type="search"
            placeholder="Search exams, booking ID or status..."
            value={search}
            onChange={(event) => changeSearch(event.target.value)}
          />
        </div>

        {/* STATUS TABS */}
        <section className="schedule-toolbar">
          <div className="schedule-tabs">
            {statuses.map((status) => {
              const count =
                status === "Upcoming"
                  ? upcomingCount
                  : counts[status] || 0;

              return (
                <button
                  key={status}
                  className={`schedule-tab ${
                    activeStatus === status ? "active" : ""
                  }`}
                  onClick={() => setActiveStatus(status)}
                >
                  {status}
                  <span>{count}</span>
                </button>
              );
            })}
          </div>

          <div className="view-switch">
            <button
              className={view === "list" ? "selected" : ""}
              onClick={() => setView("list")}
            >
              ☷ List
            </button>

            <button
              className={view === "calendar" ? "selected" : ""}
              onClick={() => setView("calendar")}
            >
              ▦ Calendar
            </button>
          </div>
        </section>

        {/* FILTERS */}
        <section className="schedule-filter-card">
          <div className="filter-field">
            <label>📖 Exam Category</label>
            <select
              value={examType}
              onChange={(event) => setExamType(event.target.value)}
            >
              <option>All Exams</option>
              <option>JEE</option>
              <option>NEET</option>
              <option>CET</option>
              <option>FMGE</option>
              <option>Other</option>
            </select>
          </div>

          <div className="filter-field">
            <label>◉ Mode</label>
            <select
              value={modeFilter}
              onChange={(event) => setModeFilter(event.target.value)}
            >
              <option>All Modes</option>
              {modes.map((mode) => (
                <option key={mode}>{mode}</option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label>From Date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(event) => setDateFrom(event.target.value)}
            />
          </div>

          <div className="filter-field">
            <label>To Date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(event) => setDateTo(event.target.value)}
            />
          </div>

          <div className="filter-field">
            <label>⇅ Sort By</label>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="current">Current First</option>
              <option value="date-asc">Date (Earliest)</option>
              <option value="date-desc">Date (Latest)</option>
              <option value="name">Exam Name</option>
            </select>
          </div>

          <button
            className="reset-filter-button"
            onClick={resetFilters}
          >
            ↻ Reset Filters
          </button>
        </section>

        {/* RESULTS TOOLBAR */}
        <section className="results-toolbar">
          <p>
            <strong>{filtered.length}</strong>{" "}
            {filtered.length === 1 ? "exam" : "exams"} found
          </p>

          <div className="results-actions">
            <button onClick={openReminders}>🔔 Reminders</button>
            <button onClick={handleScheduleAnother}>＋ Schedule Exam</button>
            <button onClick={exportCSV}>⇩ Export CSV</button>
            <button onClick={() => setHistoryOpen(true)}>
              ◷ Booking History
            </button>
            <button onClick={() => window.print()}>⎙ Print</button>
          </div>
        </section>

        {(storageMessage || message) && (
          <div className="schedule-message" role="alert">
            {message || storageMessage}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        {/* LIST VIEW */}
        {view === "list" && (
          <section className="schedule-list">
            {loading ? (
              <div className="schedule-empty">
                <div className="empty-icon">⏳</div>
                <h3>Loading your schedule...</h3>
              </div>
            ) : filtered.length === 0 ? (
              <div className="schedule-empty">
                <div className="empty-icon">📅</div>
                <h3>No exams found</h3>
                <p>
                  No scheduled exams match your current filters.
                  Try changing your search or filters.
                </p>
                <button
                  className="button button-primary"
                  onClick={resetFilters}
                >
                  Reset Filters
                </button>
                <button
                  className="button button-outline"
                  onClick={handleScheduleAnother}
                >
                  ＋ Schedule New Exam
                </button>
              </div>
            ) : (
              filtered.map(({ booking, status }) => {
                const reminderEnabled = Boolean(reminders[booking.id]);

                return (
                  <article className="exam-card" key={booking.id}>
                    <div className={`exam-accent ${statusClass(status)}`} />

                    <div className="exam-card-main">
                      <div className="exam-avatar">
                        {booking.exam?.toLowerCase().includes("neet")
                          ? "🧬"
                          : booking.exam?.toLowerCase().includes("jee")
                          ? "📐"
                          : booking.exam?.toLowerCase().includes("fmge")
                          ? "🩺"
                          : "📚"}
                      </div>

                      <div className="exam-info">
                        <h3>{booking.exam}</h3>
                        <p>{booking.subject || "Full Test"}</p>
                        <small>Booking ID: {booking.id}</small>
                      </div>
                    </div>

                    <div className="exam-date-info">
                      <span className="detail-label">EXAM DATE</span>
                      <strong>{formatDate(booking.date)}</strong>
                      <span>{formatTime(booking.time)}</span>
                    </div>

                    <div className="exam-mode-info">
                      <span className="detail-label">MODE</span>
                      <strong>
                        <i className={`mode-dot ${booking.mode === "Offline" ? "offline" : ""}`} />
                        {booking.mode || "Online"}
                      </strong>
                    </div>

                    <div className="exam-status-info">
                      <span className={`status-pill ${statusClass(status)}`}>
                        {displayLabel(status)}
                      </span>

                      {isUpcoming(booking) && (
                        <small className="exam-countdown">
                          {countdownText(booking)}
                        </small>
                      )}
                    </div>

                    <div className="exam-actions">
                      <button
                        className="icon-button"
                        title="More actions"
                        onClick={() =>
                          setMenuId(menuId === booking.id ? null : booking.id)
                        }
                      >
                        ⋮
                      </button>

                      {menuId === booking.id && (
                        <div className="exam-action-menu">
                          <button
                            onClick={() => {
                              setSelectedDetails(booking);
                              setMenuId(null);
                            }}
                          >
                            View Details
                          </button>

                          {isUpcoming(booking) && (
                            <>
                              <button
                                onClick={() => {
                                  startEdit(booking);
                                  setMenuId(null);
                                }}
                              >
                                Reschedule
                              </button>

                              <button
                                onClick={() => {
                                  setReminderExam(booking);
                                  setReminderMessage("");
                                  setMenuId(null);
                                }}
                              >
                                {reminderEnabled
                                  ? "Manage Reminder"
                                  : "Set Reminder"}
                              </button>

                              <button
                                className="danger-action"
                                onClick={() => {
                                  startCancel(booking);
                                  setMenuId(null);
                                }}
                              >
                                Cancel Exam
                              </button>
                            </>
                          )}

                          {status === "Canceled" && (
                            <button
                              onClick={() => {
                                restoreBooking(booking);
                                setMenuId(null);
                              }}
                            >
                              Restore Booking
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="exam-card-mobile-actions">
                      <button onClick={() => setSelectedDetails(booking)}>
                        View Details
                      </button>

                      {isUpcoming(booking) && (
                        <>
                          <button onClick={() => startEdit(booking)}>
                            Reschedule
                          </button>
                          <button onClick={() => setReminderExam(booking)}>
                            🔔 Reminder
                          </button>
                          <button
                            className="danger-action"
                            onClick={() => startCancel(booking)}
                          >
                            Cancel
                          </button>
                        </>
                      )}

                      {status === "Canceled" && (
                        <button onClick={() => restoreBooking(booking)}>
                          Restore
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </section>
        )}

        {/* CALENDAR VIEW */}
        {view === "calendar" && (
          <section className="calendar-panel">
            <div className="calendar-header">
              <div className="calendar-navigation">
                <button onClick={() => changeMonth(-1)}>‹</button>
                <h3>{monthLabel}</h3>
                <button onClick={() => changeMonth(1)}>›</button>
              </div>

              <button
                className="calendar-today-button"
                onClick={() => setCalendarMonth(new Date())}
              >
                Today
              </button>
            </div>

            <div className="calendar-grid">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                (day) => (
                  <div className="calendar-weekday" key={day}>
                    {day}
                  </div>
                )
              )}

              {calendarCells.map((day, index) => {
                const dateKey = day
                  ? [
                      calendarMonth.getFullYear(),
                      String(calendarMonth.getMonth() + 1).padStart(2, "0"),
                      String(day).padStart(2, "0"),
                    ].join("-")
                  : "";

                const dayBookings = filtered.filter(
                  ({ booking }) => booking.date === dateKey
                );

                return (
                  <div
                    key={`${dateKey}-${index}`}
                    className={`calendar-day ${
                      dateKey === todayISO() ? "today" : ""
                    }`}
                  >
                    {day && (
                      <>
                        <span className="calendar-day-number">{day}</span>

                        {dayBookings.slice(0, 3).map(({ booking }) => (
                          <button
                            key={booking.id}
                            className="calendar-event"
                            onClick={() => setSelectedDetails(booking)}
                            title={`${booking.exam} - ${formatTime(booking.time)}`}
                          >
                            {booking.exam}
                          </button>
                        ))}

                        {dayBookings.length > 3 && (
                          <span className="calendar-more">
                            +{dayBookings.length - 3} more
                          </span>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* DETAILS MODAL */}
      {selectedDetails && (
        <div
          className="schedule-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedDetails(null);
            }
          }}
        >
          <div className="schedule-modal">
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">BOOKING DETAILS</span>
                <h2>{selectedDetails.exam}</h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setSelectedDetails(null)}
              >
                ×
              </button>
            </div>

            <div className="modal-summary">
              <div className="summary-item">
                <span>Booking ID</span>
                <strong>{selectedDetails.id}</strong>
              </div>

              <div className="summary-item">
                <span>Exam</span>
                <strong>{selectedDetails.exam}</strong>
              </div>

              <div className="summary-item">
                <span>Subject</span>
                <strong>{selectedDetails.subject || "Full Test"}</strong>
              </div>

              <div className="summary-item">
                <span>Date</span>
                <strong>{formatDate(selectedDetails.date)}</strong>
              </div>

              <div className="summary-item">
                <span>Time</span>
                <strong>{formatTime(selectedDetails.time)}</strong>
              </div>

              <div className="summary-item">
                <span>Mode</span>
                <strong>{selectedDetails.mode || "Online"}</strong>
              </div>

              <div className="summary-item">
                <span>Status</span>
                <strong>
                  {displayLabel(getStatus(selectedDetails))}
                </strong>
              </div>

              <div className="summary-item">
                <span>Created At</span>
                <strong>
                  {selectedDetails.createdAt
                    ? new Date(selectedDetails.createdAt).toLocaleString("en-IN")
                    : "Not recorded"}
                </strong>
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="button button-outline"
                onClick={() => setSelectedDetails(null)}
              >
                Close
              </button>

              {isUpcoming(selectedDetails) && (
                <button
                  className="button button-primary"
                  onClick={() => {
                    const booking = selectedDetails;
                    setSelectedDetails(null);
                    startEdit(booking);
                  }}
                >
                  Reschedule
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RESCHEDULE MODAL */}
      {editing && (
        <div className="schedule-modal-backdrop">
          <div className="schedule-modal">
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">UPDATE BOOKING</span>
                <h2>Reschedule Exam</h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setEditing(null)}
              >
                ×
              </button>
            </div>

            <p className="modal-description">
              Select a new exam date and time for {editing.exam}.
            </p>

            <div className="form-field">
              <label>Exam Date</label>
              <input
                type="date"
                min={todayISO()}
                max={getMaxRescheduleDate()}
                value={editDate}
                onChange={(event) => setEditDate(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label>Exam Time</label>
              <input
                type="time"
                value={editTime}
                onChange={(event) => setEditTime(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label>Exam Mode</label>
              <select
                value={editMode}
                onChange={(event) => setEditMode(event.target.value)}
              >
                {modes.map((mode) => (
                  <option key={mode}>{mode}</option>
                ))}
              </select>
            </div>

            <div className="policy-notice">
              <strong>Rescheduling policy</strong>
              <p>
                Rescheduling is allowed once and must be completed at least
                24 hours before the exam. A changed date must be within the
                next 30 days.
              </p>
            </div>

            <div className="modal-actions">
              <button
                className="button button-outline"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>

              <button
                className="button button-primary"
                onClick={saveEdit}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CANCEL MODAL */}
      {canceling && (
        <div className="schedule-modal-backdrop">
          <div className="schedule-modal">
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">CANCEL BOOKING</span>
                <h2>Cancel Exam</h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setCanceling(null)}
              >
                ×
              </button>
            </div>

            <p className="modal-description">
              Are you sure you want to cancel {canceling.exam}?
            </p>

            <div className="form-field">
              <label>Reason for cancellation</label>

              <div className="reason-options">
                {cancellationReasons.map((reason) => (
                  <button
                    type="button"
                    key={reason}
                    className={
                      cancellationReason === reason ? "selected" : ""
                    }
                    onClick={() => setCancellationReason(reason)}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>

            {cancellationReason === "Other" && (
              <div className="form-field">
                <label>Please specify your reason</label>
                <textarea
                  rows="3"
                  value={customReason}
                  onChange={(event) => setCustomReason(event.target.value)}
                  placeholder="Enter your reason..."
                />
              </div>
            )}

            <div
              className={`refund-notice ${
                isRefundEligible(canceling) ? "eligible" : "ineligible"
              }`}
            >
              <strong>
                {isRefundEligible(canceling)
                  ? "✓ Refund eligible"
                  : "Refund may not be available"}
              </strong>
              <p>
                {isRefundEligible(canceling)
                  ? "This booking is being canceled at least 24 hours before the exam."
                  : "The 24-hour refund cutoff has passed or the exam date is invalid."}
              </p>
            </div>

            {message && <div className="schedule-message">{message}</div>}

            <div className="modal-actions">
              <button
                className="button button-outline"
                onClick={() => setCanceling(null)}
              >
                Keep Booking
              </button>

              <button
                className="button button-danger"
                onClick={confirmCancel}
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REMINDERS MODAL */}
      {(reminderExam || remindersOpen) && (
        <div className="schedule-modal-backdrop">
          <div className="schedule-modal">
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">EXAM NOTIFICATIONS</span>
                <h2>
                  {reminderExam ? "Exam Reminder" : "Exam Reminders"}
                </h2>
              </div>

              <button
                className="modal-close"
                onClick={() => {
                  setReminderExam(null);
                  closeReminders();
                }}
              >
                ×
              </button>
            </div>

            {reminderExam ? (
              <>
                <div className="reminder-exam-summary">
                  <h3>{reminderExam.exam}</h3>
                  <p>
                    {formatDate(reminderExam.date)} ·{" "}
                    {formatTime(reminderExam.time)}
                  </p>
                </div>

                <div className="reminder-options-list">
                  {reminderTimes.map((item) => (
                    <div className="reminder-option" key={item.key}>
                      <span>🔔</span>
                      <div>
                        <strong>{item.label} before exam</strong>
                        <p>Receive a browser notification.</p>
                      </div>
                    </div>
                  ))}
                </div>

                {reminders[reminderExam.id] && (
                  <div className="policy-notice">
                    Reminders are currently enabled for this exam.
                  </div>
                )}

                {reminderMessage && (
                  <div className="schedule-message">{reminderMessage}</div>
                )}

                <div className="modal-actions">
                  <button
                    className="button button-outline"
                    onClick={() => setReminderExam(null)}
                  >
                    Close
                  </button>

                  {reminders[reminderExam.id] && (
                    <button
                      className="button button-danger"
                      onClick={disableReminders}
                    >
                      Disable
                    </button>
                  )}

                  <button
                    className="button button-primary"
                    onClick={enableReminders}
                  >
                    Enable Reminders
                  </button>
                </div>
              </>
            ) : (
              <>
                {enriched.filter(({ booking }) => isUpcoming(booking)).length === 0 ? (
                  <p className="modal-description">
                    You have no upcoming exams.
                  </p>
                ) : (
                  <div className="reminder-booking-list">
                    {enriched
                      .filter(({ booking }) => isUpcoming(booking))
                      .sort(
                        (a, b) =>
                          getExamTimestamp(a.booking) -
                          getExamTimestamp(b.booking)
                      )
                      .map(({ booking }) => (
                        <div className="reminder-booking-row" key={booking.id}>
                          <div>
                            <strong>{booking.exam}</strong>
                            <p>
                              {formatDate(booking.date)} ·{" "}
                              {formatTime(booking.time)}
                            </p>
                          </div>

                          <button
                            onClick={() => {
                              setReminderExam(booking);
                              setReminderMessage("");
                            }}
                          >
                            {reminders[booking.id] ? "Manage" : "Set"}
                          </button>
                        </div>
                      ))}
                  </div>
                )}

                <div className="modal-actions">
                  <button
                    className="button button-outline"
                    onClick={closeReminders}
                  >
                    Close
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* BOOKING HISTORY MODAL */}
      {historyOpen && (
        <div className="schedule-modal-backdrop">
          <div className="schedule-modal history-modal">
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">YOUR RECORDS</span>
                <h2>Booking History</h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setHistoryOpen(false)}
              >
                ×
              </button>
            </div>

            <div className="history-tabs">
              <button
                className={historyTab === "Canceled" ? "active" : ""}
                onClick={() => setHistoryTab("Canceled")}
              >
                Canceled ({cancellationHistory.length})
              </button>

              <button
                className={historyTab === "Rescheduled" ? "active" : ""}
                onClick={() => setHistoryTab("Rescheduled")}
              >
                Rescheduled ({rescheduleHistory.length})
              </button>
            </div>

            {historyTab === "Canceled" ? (
              cancellationHistory.length ? (
                <div className="history-list">
                  {cancellationHistory.map((item) => (
                    <div className="history-item" key={item.key}>
                      <h3>{item.booking.exam}</h3>
                      <p>
                        Reason: {item.reason || "Not recorded"}
                      </p>
                      <p>
                        Canceled:{" "}
                        {item.canceledAt
                          ? new Date(item.canceledAt).toLocaleString("en-IN")
                          : "Date not recorded"}
                      </p>
                      <span>
                        {item.refundEligible
                          ? "Refund eligible"
                          : "Refund not eligible"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="history-empty">No cancellation history found.</p>
              )
            ) : rescheduleHistory.length ? (
              <div className="history-list">
                {rescheduleHistory.map((item) => (
                  <div className="history-item" key={item.key}>
                    <h3>{item.booking.exam}</h3>
                    <p>
                      Previous:{" "}
                      {item.fromDate
                        ? `${formatDate(item.fromDate)} · ${formatTime(item.fromTime)}`
                        : "Not recorded"}
                    </p>
                    <p>
                      New: {formatDate(item.toDate)} ·{" "}
                      {formatTime(item.toTime)}
                    </p>
                    <span>
                      {item.rescheduledAt
                        ? new Date(item.rescheduledAt).toLocaleString("en-IN")
                        : "Date not recorded"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="history-empty">No reschedule history found.</p>
            )}

            <div className="modal-actions">
              <button
                className="button button-outline"
                onClick={() => setHistoryOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}