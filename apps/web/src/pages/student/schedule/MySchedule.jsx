import React, { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpDown, Atom, BellRing, BookOpenCheck, BriefcaseMedical, CalendarCheck, CalendarDays, CalendarPlus, CalendarRange, CalendarSync, Calculator, CircleAlert, CircleCheck, CircleX, ClipboardCheck, Clock3, Download, Eye, History, Layers3, List, MoreHorizontal, Play, Printer, RotateCcw, Search, Stethoscope, X, ChevronLeft, ChevronRight, Zap } from "lucide-react";
import { AuthContext } from "../../../context/AuthContext";
import {
  getScheduledExamsStorageKey,
  getScheduledExamTimestamp,
  getExamDateTimeTimestamp,
  EXAM_TIME_ZONE,
  loadScheduledExams,
  updateScheduledExam,
} from "../../../services/scheduleService.js";
import {
  countBookingsByStatus,
  filterBookingsByStatus,
  getBookingStatus,
  scheduleStatuses as statuses,
} from "../../../services/scheduleSelectors.js";
import "../../../styles/MySchedule.css";

/* =========================================================
   CONFIGURATION
========================================================= */

const STORAGE_KEY = getScheduledExamsStorageKey();
const REMINDER_STORAGE_KEY = `examScheduleReminders:${STORAGE_KEY}`;
const FIRST_SEEN_KEY = "my-schedule-first-seen";

const historyStatuses = ["Completed", "Missed", "Canceled"];
const sectionTitles = {
  All: "All Exams",
  Scheduled: "Scheduled Exams",
  Upcoming: "Upcoming Exams",
  Rescheduled: "Rescheduled Exams",
  "In Progress": "Exams In Progress",
  Completed: "Completed Exams",
  Missed: "Missed Exams",
  Canceled: "Cancelled Exams",
};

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

const formatAuditDate = (value) => {
  if (!value) return "Not recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not recorded" : date.toLocaleString("en-IN");
};

const personName = (value) => {
  if (typeof value === "string") return value || "Not recorded";
  return value?.name || value?.fullName || value?.displayName || "Not recorded";
};

const currentActorName = (user) => {
  const name = personName(user?.fullName || user?.name || user?.profile?.fullName || user?.profile?.name);
  if (name !== "Not recorded") return name;
  try {
    const savedProfile = JSON.parse(localStorage.getItem("student-profile") || "null");
    return personName(savedProfile?.fullName || savedProfile?.name);
  } catch {
    return "Not recorded";
  }
};

const attemptRemainingText = (booking, now = Date.now()) => {
  const startedAt = new Date(booking.attemptStartTime || booking.startedAt || booking.startTime || "").getTime();
  const durationMinutes = Number(booking.durationMinutes);
  if (!Number.isFinite(startedAt) || !Number.isFinite(durationMinutes) || durationMinutes <= 0) return "Not recorded";
  const remainingSeconds = Math.max(0, Math.ceil((startedAt + durationMinutes * 60_000 - now) / 1000));
  if (remainingSeconds === 0) return "Time elapsed";
  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

const getExamTimestamp = (booking) => {
  return getScheduledExamTimestamp(booking);
};

const isUpcoming = (booking) => {
  const status = getBookingStatus(booking);
  const startsAt = getExamTimestamp(booking);

  return (
    ["Scheduled", "Upcoming", "Rescheduled"].includes(status) &&
    Number.isFinite(startsAt) &&
    startsAt + 30 * 60 * 1000 >= Date.now()
  );
};

const countdownText = (booking, detailed = false) => {
  const diff = getExamTimestamp(booking) - Date.now();

  if (!Number.isFinite(diff)) return "Date/time unavailable";
  if (diff <= 0) return diff >= -30 * 60 * 1000 ? "Start window is open" : "Exam time passed";

  const days = Math.floor(diff / ONE_DAY);
  const hours = Math.floor((diff % ONE_DAY) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);

  if (detailed) {
    return `${String(days).padStart(2, "0")} Days : ${String(hours).padStart(2, "0")} Hours : ${String(minutes).padStart(2, "0")} Minutes`;
  }

  if (days) return `${days}d ${hours}h remaining`;
  if (hours) return `${hours}h ${minutes}m remaining`;

  return `${minutes}m remaining`;
};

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

const displayLabel = (status) => status === "Canceled" ? "Cancelled" : status;

const statusClass = (status) => {
  if (["Scheduled", "Upcoming"].includes(status)) return "status-active";
  if (status === "Canceled") return "status-canceled";
  return `status-${status.toLowerCase().replace(/\s+/g, "-")}`;
};

const calendarStatusClass = (status) => {
  if (status === "Scheduled") return "status-scheduled";
  if (status === "Upcoming") return "status-upcoming";
  return statusClass(status);
};

const getCategory = (exam) => {
  const name = exam.toLowerCase();

  if (name.includes("jee")) return "JEE";
  if (name.includes("neet")) return "NEET";
  if (name.includes("cet")) return "CET";
  if (name.includes("fmge")) return "FMGE";

  return "Other";
};

const getExamIcon = (exam = "") => {
  const name = exam.toLowerCase();
  if (name.includes("neet")) return Stethoscope;
  if (name.includes("jee")) return Atom;
  if (name.includes("fmge")) return BriefcaseMedical;
  if (name.includes("cet")) return Calculator;
  return BookOpenCheck;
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
  const navigate = useNavigate();
  const { user } = useContext(AuthContext) || {};
  const [localBookings, setLocalBookings] = useState(() => loadScheduledExams());

  const bookings = Array.isArray(externalBookings)
    ? externalBookings
    : localBookings;

  // Keep a single visible row per booking ID without changing the persisted
  // booking array. If an upstream source repeats an ID, its last version wins.
  const uniqueBookings = useMemo(() => {
    const lastIndexById = new Map();
    bookings.forEach((booking, index) => {
      const id = booking?.id;
      if (id != null && String(id).trim()) {
        lastIndexById.set(String(id), index);
      }
    });

    return bookings.filter((booking, index) => {
      const id = booking?.id;
      return id == null || !String(id).trim() || lastIndexById.get(String(id)) === index;
    });
  }, [bookings]);

  const [search, setSearch] = useState(searchValue || "");
  const [activeStatus, setActiveStatus] = useState("All");
  const [examType, setExamType] = useState("All Exams");
  const [modeFilter, setModeFilter] = useState("All Modes");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("current");

  const [view, setView] = useState("list");
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState("");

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

  const startMockTest = (booking) => {
    if (!booking?.id || !Number.isFinite(getExamTimestamp(booking))) {
      setMessage("This booking does not have valid exam details.");
      return;
    }
    navigate(`/student/mock-tests/${encodeURIComponent(booking.id)}/verify`, {
      state: {
        booking,
        bookingId: booking.id,
        examId: booking.examId,
        studentId: booking.studentId,
        examDetails: {
          exam: booking.exam,
          durationMinutes: booking.durationMinutes,
          totalQuestions: booking.totalQuestions,
          totalMarks: booking.totalMarks,
          date: booking.date,
          time: booking.time,
          timeZone: booking.timeZone || EXAM_TIME_ZONE,
        },
      },
    });
  };

  useEffect(() => {
    if (searchValue !== undefined) setSearch(searchValue);
  }, [searchValue]);

  useEffect(() => {
    if (!isControlled) {
      setLocalBookings(loadScheduledExams());
    }
  }, [isControlled]);

  useEffect(() => {
    if (isControlled) return;
    const stale = loadScheduledExams().filter((booking) =>
      booking.status === "Scheduled" || booking.status === "Upcoming" || booking.status === "Rescheduled"
    ).filter((booking) => {
      const at = getExamTimestamp(booking);
      return Number.isFinite(at) && at + 30 * 60 * 1000 < Date.now();
    });
    stale.forEach((booking) => updateScheduledExam(booking.id, { status: "Missed" }));
    if (stale.length) setLocalBookings(loadScheduledExams());
  }, [isControlled]);

  useEffect(() => {
    writeStorage(REMINDER_STORAGE_KEY, reminders);
  }, [reminders]);

  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (showExamReminders) setRemindersOpen(true);
    else if (showExamReminders === false) setRemindersOpen(false);
  }, [showExamReminders]);

  const enriched = useMemo(() => {
    return uniqueBookings.map((booking) => ({
      booking,
      status: getBookingStatus(booking, clock),
    }));
  }, [uniqueBookings, clock]);

  const upcomingSchedule = useMemo(
    () => enriched
      .map(({ booking }) => booking)
      .filter(isUpcoming)
      .sort((a, b) => getExamTimestamp(a) - getExamTimestamp(b)),
    [enriched]
  );
  const nextExamBooking = upcomingSchedule[0] || null;

const counts = useMemo(() => {
  const allCounts = countBookingsByStatus(enriched);

  const activeBookings = enriched.filter(
    ({ status }) => !historyStatuses.includes(status)
  );

  return {
    ...allCounts,
    All: activeBookings.length,
    Upcoming: upcomingSchedule.length,
  };
}, [enriched, upcomingSchedule]);

 const filtered = useMemo(() => {
  const query = search.trim().toLowerCase();

  const start =
    dateFrom && dateTo && dateFrom > dateTo
      ? dateTo
      : dateFrom;

  const end =
    dateFrom && dateTo && dateFrom > dateTo
      ? dateFrom
      : dateTo;

  // All Exams मध्ये history statuses दाखवायचे नाहीत.
  const statusFiltered =
    activeStatus === "All"
      ? enriched.filter(
          ({ status }) => !historyStatuses.includes(status)
        )
      : filterBookingsByStatus(enriched, activeStatus);

  return statusFiltered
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

      return (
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

      if (aUpcoming !== bUpcoming) {
        return aUpcoming ? -1 : 1;
      }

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

  const cancellationHistory = uniqueBookings.flatMap((booking) => {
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

  const rescheduleHistory = uniqueBookings.flatMap((booking) => {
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

    const newExamAt = getExamDateTimeTimestamp(editDate, editTime, EXAM_TIME_ZONE);

    if (newExamAt <= Date.now()) {
      setMessage("Choose a future exam date and time.");
      return;
    }

    const rescheduledAt = new Date().toISOString();
    const rescheduledBy = currentActorName(user);
    const updated = {
      ...editing,
      date: editDate,
      time: editTime,
      scheduledAt: new Date(newExamAt).toISOString(),
      timeZone: EXAM_TIME_ZONE,
      mode: editMode,
      rescheduledAt,
      rescheduledBy,
      rescheduleCount: (editing.rescheduleCount || 0) + 1,
      rescheduleHistory: [
        ...(editing.rescheduleHistory || []),
        {
          fromDate: editing.date,
          fromTime: editing.time,
          toDate: editDate,
          toTime: editTime,
          rescheduledAt,
          rescheduledBy,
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
    const canceledBy = currentActorName(user);

    const cancellation = {
      cancellationReason: reason,
      refundEligible: isRefundEligible(canceling),
      canceledAt,
      canceledBy,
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
    setCalendarMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
    setSelectedCalendarDate("");
  };

  const statItems = [
    { label: "All Exams", status: "All", count: counts.All, icon: Layers3, color: "purple" },
    { label: "Scheduled", status: "Scheduled", count: counts.Scheduled, icon: CalendarCheck, color: "blue" },
    { label: "Upcoming", status: "Upcoming", count: counts.Upcoming, icon: Clock3, color: "cyan" },
    { label: "Rescheduled", status: "Rescheduled", count: counts.Rescheduled, icon: CalendarSync, color: "orange" },
    { label: "In Progress", status: "In Progress", count: counts["In Progress"], icon: Play, color: "violet" },
    { label: "Completed", status: "Completed", count: counts.Completed, icon: CircleCheck, color: "green" },
    { label: "Missed", status: "Missed", count: counts.Missed, icon: CircleAlert, color: "red" },
    { label: "Cancelled", status: "Canceled", count: counts.Canceled, icon: CircleX, color: "slate" },
  ];

  const monthLabel = calendarMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
  const resultTitle = sectionTitles[activeStatus] || "All Exams";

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
          <div className="schedule-hero-left">
            <div className="schedule-hero-icon"><CalendarRange size={42} strokeWidth={1.7} aria-hidden="true" /></div>
            <div className="schedule-hero-copy">
              <h1>My Schedule</h1>
              <p>Plan, manage and track your exam schedules.</p>
            </div>
          </div>
          <div className="schedule-next-exam" aria-live="polite">
            {nextExamBooking ? (
              <div className="schedule-next-content">
                <div className="schedule-next-details">
                  <strong>{nextExamBooking.exam || "Scheduled Exam"}</strong>
                  <span className="schedule-next-type">{nextExamBooking.subject || "Full Test"}</span>
                  <small className="schedule-next-booking">Booking ID: {nextExamBooking.id}</small>
                  <div className="schedule-next-meta">
                    <span><Clock3 size={15} aria-hidden="true" /> {nextExamBooking.durationMinutes ?? "—"} min</span>
                    <span><BookOpenCheck size={15} aria-hidden="true" /> {nextExamBooking.totalQuestions ?? "—"} questions</span>
                  </div>
                  <small className="schedule-next-when"><CalendarDays size={14} aria-hidden="true" /> {formatDate(nextExamBooking.date)} · {formatTime(nextExamBooking.time)} {nextExamBooking.timeZone || EXAM_TIME_ZONE}</small>
                </div>
                <small className="schedule-next-countdown"><Clock3 size={14} aria-hidden="true" /> {countdownText(nextExamBooking, true)}</small>
              </div>
            ) : (
              <div className="schedule-next-empty"><strong>No Upcoming Exams</strong><small>{upcomingSchedule.length} Upcoming Exams</small></div>
            )}
          </div>
        </div>
      </section>

      <main className="schedule-container">
        {/* SEARCH */}
        <div className="schedule-search">
          <Search size={19} strokeWidth={2.5} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search exams, booking ID or status..."
            aria-label="Search exams, booking ID or status"
            value={search}
            onChange={(event) => changeSearch(event.target.value)}
          />
          <div className="view-switch" aria-label="Schedule view">
            <button type="button" className={view === "list" ? "selected" : ""} aria-pressed={view === "list"} onClick={() => setView("list")}><List size={15} aria-hidden="true" /> List</button>
            <button type="button" className={view === "calendar" ? "selected" : ""} aria-pressed={view === "calendar"} onClick={() => setView("calendar")}><CalendarDays size={15} aria-hidden="true" /> Calendar</button>
          </div>
        </div>

        {/* LIVE STATUS FILTERS */}
        <section className="schedule-statistics" aria-label="Filter exams by status">
          {statItems.map((item) => (
            <button type="button" className={`stat-card ${item.color}${activeStatus === item.status ? " active" : ""}`} key={item.label}
              aria-pressed={activeStatus === item.status} onClick={() => setActiveStatus(item.status)}>
              <div className={`stat-icon ${item.color}`}>
                <item.icon size={20} strokeWidth={2} aria-hidden="true" />
              </div>

              <div>
                <h3>{item.count}</h3>
                <p>{item.label}</p>
              </div>
            </button>
          ))}
        </section>

        {/* FILTERS */}
        <section className="schedule-filter-card">
          <div className="filter-field">
              <label><Layers3 size={15} aria-hidden="true" /> Exam Category</label>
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
            <label><Zap size={15} aria-hidden="true" /> Mode</label>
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
            <label><CalendarDays size={15} aria-hidden="true" /> From Date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(event) => setDateFrom(event.target.value)}
            />
          </div>

          <div className="filter-field">
            <label><CalendarDays size={15} aria-hidden="true" /> To Date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(event) => setDateTo(event.target.value)}
            />
          </div>

          <div className="filter-field">
            <label><ArrowUpDown size={15} aria-hidden="true" /> Sort By</label>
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
            <RotateCcw size={15} aria-hidden="true" /> Reset Filters
          </button>
        </section>

        {/* RESULTS TOOLBAR */}
        <section className="results-toolbar"><div className="results-actions">
            <button onClick={openReminders}><BellRing size={15} aria-hidden="true" /> Reminders</button>
            <button onClick={handleScheduleAnother}><CalendarPlus size={15} aria-hidden="true" /> Schedule Exam</button>
            <button onClick={exportCSV}><Download size={15} aria-hidden="true" /> Export CSV</button>
            <button onClick={() => setHistoryOpen(true)}>
              <History size={15} aria-hidden="true" /> Booking History
            </button>
            <button onClick={() => window.print()}><Printer size={15} aria-hidden="true" /> Print</button>
          </div>
        </section>

        {(storageMessage || message) && (
          <div className="schedule-message" role="alert">
            {message || storageMessage}
            <button onClick={() => setMessage("")} aria-label="Dismiss message"><X size={16} aria-hidden="true" /></button>
          </div>
        )}

        {/* LIST VIEW */}
        {view === "list" && (
          <section className="schedule-list">
            {loading ? (
              <div className="schedule-empty">
                <div className="empty-icon"><Clock3 size={25} aria-hidden="true" /></div>
                <h3>Loading your schedule...</h3>
              </div>
            ) : filtered.length === 0 ? (
              <div className="schedule-empty">
                <div className="empty-icon"><CalendarDays size={25} aria-hidden="true" /></div>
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
                  <CalendarPlus size={16} aria-hidden="true" /> Schedule New Exam
                </button>
              </div>
            ) : (
              <>
                <section className="schedule-result-group" key={activeStatus}>
                      <div className="schedule-group-heading">
                        <span className="schedule-group-icon"><CalendarDays size={18} aria-hidden="true" /></span>
                        <h2>{resultTitle}</h2>
                        <span>{filtered.length} {resultTitle}</span>
                      </div>
                      {filtered.map(({ booking, status }, bookingIndex) => {
                        const isJeeMain = (booking.exam || "").trim().toLowerCase() === "jee main";
                        const ExamIcon = getExamIcon(booking.exam);
                        const reminderEnabled = Boolean(reminders[booking.id]);
                        const showStartAction = ["Scheduled", "Upcoming", "Rescheduled", "In Progress"].includes(status);
                        const isHistoryCard = historyStatuses.includes(status);
                        const rescheduleHistory = Array.isArray(booking.rescheduleHistory) ? booking.rescheduleHistory : [];
                        const originalReschedule = rescheduleHistory[0] || {};
                        const latestReschedule = rescheduleHistory[rescheduleHistory.length - 1] || {};
                        const cancellationHistoryForBooking = Array.isArray(booking.cancellationHistory) ? booking.cancellationHistory : [];
                        const latestCancellation = cancellationHistoryForBooking[cancellationHistoryForBooking.length - 1] || {};
                        const scheduledBy = personName(booking.scheduledByName || booking.scheduledBy || booking.createdByName || booking.createdBy || booking.bookedBy);
                        const scheduledByRole = booking.scheduledByRole || booking.createdByRole;
                        const rescheduledBy = personName(latestReschedule.rescheduledBy || booking.rescheduledBy || booking.updatedBy);
                        const canceledBy = personName(latestCancellation.canceledBy || booking.canceledBy);
                        const cancellationReason = latestCancellation.cancellationReason || booking.cancellationReason;
                        const completedScore = booking.score ?? booking.result?.score;
                        const completedTotal = booking.totalMarks ?? booking.result?.totalMarks;

                        return (
                  <article
                    key={booking.id != null ? String(booking.id) : `${activeStatus}-${bookingIndex}`}
                    className={`exam-card${isHistoryCard ? " exam-card-history" : ""}${isJeeMain ? " exam-card-no-icon" : ""}`}
                    tabIndex={0}
                    aria-label={`${booking.exam || "Exam"} booking details. Press Enter to view.`}
                    onClick={(event) => {
                      if (!event.target.closest("button, a, input, select, textarea")) {
                        setSelectedDetails(booking);
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
                        event.preventDefault();
                        setSelectedDetails(booking);
                      }
                    }}
                  >
                    <div className={`exam-accent ${statusClass(status)}`} />

                    <div className="exam-card-content">
                      <div className={`exam-card-main${isJeeMain ? " exam-card-main-no-icon" : ""}`}>
                        {!isJeeMain && <div className="exam-avatar"><ExamIcon size={25} strokeWidth={1.8} aria-hidden="true" /></div>}
                        <div className="exam-info">
                          <h3>{booking.exam || "Scheduled Exam"}</h3>
                          <p><span className="exam-type-pill">{booking.subject || "Full Test"}</span></p>
                          <small className="exam-booking-id" title={`Booking ID: ${booking.id}`}>Booking ID: {booking.id}</small>
                          <small>{booking.durationMinutes ?? "—"} min <span aria-hidden="true">·</span> {booking.totalQuestions ?? "—"} questions</small>
                        </div>
                      </div>

                      <div className="exam-card-details">
                        <div className="exam-date-info">
                          <span className="detail-label">EXAM DATE &amp; TIME</span>
                          <strong><CalendarDays size={15} aria-hidden="true" /> {formatDate(booking.date)}</strong>
                          <span><Clock3 size={15} aria-hidden="true" /> {formatTime(booking.time)} {booking.timeZone || EXAM_TIME_ZONE}</span>
                        </div>
                        <div className="exam-mode-info">
                          <span className="detail-label">MODE</span>
                          <strong><i className={`mode-dot ${booking.mode === "Offline" ? "offline" : ""}`} /> {booking.mode || "Online"}</strong>
                        </div>
                        <div className="exam-status-info">
                          <span className={`status-pill ${statusClass(status)}`}>{displayLabel(status)}</span>
                          {status === "Scheduled" && <>
                            <small className="exam-audit-info">Scheduled by{scheduledByRole ? ` (${scheduledByRole})` : ""}: {scheduledBy}</small>
                            <small className="exam-audit-info">Scheduled date: {formatAuditDate(booking.createdAt)}</small>
                          </>}
                          {status === "Upcoming" && <small className="exam-countdown"><Clock3 size={14} aria-hidden="true" /> {countdownText(booking)}</small>}
                          {status === "Rescheduled" && <>
                            <small className="exam-audit-info">Original: {formatDate(originalReschedule.fromDate || booking.originalDate)}{originalReschedule.fromTime ? ` · ${formatTime(originalReschedule.fromTime)}` : ""}</small>
                            <small className="exam-audit-info">Updated: {formatDate(booking.date)} · {formatTime(booking.time)}</small>
                            <small className="exam-audit-info">Rescheduled by: {rescheduledBy}</small>
                          </>}
                          {status === "In Progress" && <>
                            <small className="exam-audit-info">Start time: {formatAuditDate(booking.attemptStartTime)}</small>
                            <small className="exam-countdown">Remaining: {attemptRemainingText(booking, clock)}</small>
                            <small className="exam-audit-info">Duration: {booking.durationMinutes || "Not recorded"} min</small>
                          </>}
                          {status === "Completed" && completedScore != null && <small className="exam-countdown">Score: {completedScore}{completedTotal != null ? `/${completedTotal}` : ""}</small>}
                          {status === "Missed" && <small className="exam-audit-info">Scheduled: {formatDate(booking.date)} · {formatTime(booking.time)}</small>}
                          {status === "Canceled" && <>
                            <small className="exam-audit-info">Cancelled: {formatAuditDate(latestCancellation.canceledAt || latestCancellation.cancelledAt || booking.canceledAt || booking.cancelledAt)}</small>
                            <small className="exam-audit-info">Reason: {cancellationReason || "Not recorded"}</small>
                            {canceledBy !== "Not recorded" && <small className="exam-audit-info">Cancelled by: {canceledBy}</small>}
                          </>}
                        </div>
                      </div>

                      <div className="exam-actions">
                        <button type="button" className="exam-view-details" onClick={() => setSelectedDetails(booking)}><Eye size={16} aria-hidden="true" /> View Details</button>
                        {status === "Completed" && <button className="button button-outline exam-result-button" onClick={() => navigate("/student/results")}>View Result</button>}
                        {showStartAction && <button type="button" className="button button-primary schedule-instructions-button" title="Review instructions and verify your identity before the exam" onClick={() => startMockTest(booking)}><ClipboardCheck size={16} aria-hidden="true" /> {status === "In Progress" ? "Resume Test" : "Start Mock Test"}</button>}
                        <button type="button" className="icon-button" title="More actions" aria-label={`More actions for ${booking.exam}`} aria-expanded={menuId === booking.id} onClick={() => setMenuId(menuId === booking.id ? null : booking.id)}><MoreHorizontal size={20} aria-hidden="true" /></button>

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
                    </div>
                  </article>
                        );
                      })}
                </section>
              </>
            )}
          </section>
        )}

        {/* CALENDAR VIEW */}
        {view === "calendar" && (
          <section className="calendar-panel">
            <div className="calendar-header">
              <div className="calendar-navigation">
                <button onClick={() => changeMonth(-1)} aria-label="Previous month"><ChevronLeft size={18} aria-hidden="true" /></button>
                <h3>{monthLabel}</h3>
                <button onClick={() => changeMonth(1)} aria-label="Next month"><ChevronRight size={18} aria-hidden="true" /></button>
              </div>

              <button
                className="calendar-today-button"
                onClick={() => {
                  setCalendarMonth(new Date());
                  setSelectedCalendarDate(todayISO());
                }}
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
                    } ${dateKey === selectedCalendarDate ? "selected" : ""}`}
                  >
                    {day && (
                      <>
                        <button
                          type="button"
                          className="calendar-day-number"
                          aria-label={`View exams on ${new Date(`${dateKey}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`}
                          aria-pressed={dateKey === selectedCalendarDate}
                          onClick={() => setSelectedCalendarDate(dateKey)}
                        >
                          {day}
                        </button>

                        {dayBookings.slice(0, 3).map(({ booking, status }) => (
                          <button
                            key={booking.id}
                            className={`calendar-event ${calendarStatusClass(status)}`}
                            onClick={() => setSelectedDetails(booking)}
                            title={`${booking.exam} - ${formatTime(booking.time)}`}
                            aria-label={`${booking.exam}, ${displayLabel(status)}, ${formatTime(booking.time)}`}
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

            {selectedCalendarDate && (
              <section className="calendar-selected-date" aria-live="polite">
                <div className="calendar-selected-heading">
                  <h4>
                    {new Date(`${selectedCalendarDate}T00:00:00`).toLocaleDateString("en-IN", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </h4>
                  <span>{filtered.filter(({ booking }) => booking.date === selectedCalendarDate).length} exams</span>
                </div>
                {filtered.filter(({ booking }) => booking.date === selectedCalendarDate).length ? (
                  <div className="calendar-selected-list">
                    {filtered
                      .filter(({ booking }) => booking.date === selectedCalendarDate)
                      .map(({ booking, status }) => (
                        <button
                          type="button"
                          className={`calendar-selected-event ${calendarStatusClass(status)}`}
                          key={booking.id}
                          onClick={() => setSelectedDetails(booking)}
                        >
                          <strong>{booking.exam}</strong>
                          <span>{formatTime(booking.time)} · {displayLabel(status)}</span>
                        </button>
                      ))}
                  </div>
                ) : (
                  <p className="calendar-selected-empty">No exams scheduled for this date.</p>
                )}
              </section>
            )}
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
                <X size={18} aria-hidden="true" />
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
                  {displayLabel(getBookingStatus(selectedDetails, clock))}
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
                <X size={18} aria-hidden="true" />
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
              <label>Mode</label>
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
                <X size={18} aria-hidden="true" />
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
                  ? "Refund eligible"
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
                <X size={18} aria-hidden="true" />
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
                      <span className="reminder-option-icon"><BellRing size={19} aria-hidden="true" /></span>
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
                <X size={18} aria-hidden="true" />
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
