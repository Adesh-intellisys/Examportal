import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  Share,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import type { ScheduledExam } from "../../services/scheduleService";
import { styles } from "../../theme/MyScheduleScreen.styles";
import {
  statuses,
  modes,
  RESCHEDULE_CUTOFF_MS,
  MAX_RESCHEDULE_DAYS,
  MAX_RESCHEDULES,
  REFUND_CUTOFF_MS,
  DESKTOP_BREAKPOINT,
  cancellationReasons,
  REMINDER_STORAGE_KEY,
  REMINDER_GRACE_MS,
  reminderTimes,
  isValidDate,
  isRefundEligible,
  historyTimestamp,
  formatHistoryTimestamp,
  todayISO,
  getStatus,
  isUpcomingExam,
  formatDate,
  formatTime,
  toDateInput,
  getMaxRescheduleDate,
  getReschedulePolicyError,
  toDate,
  statusColor,
  type Reminder,
  type Reminders,
} from "../../theme/myScheduleHelpers";

type Props = {
  bookings: ScheduledExam[];
  onStatusChange: (
    id: string,
    status: ScheduledExam["status"],
    cancellation?: Pick<ScheduledExam, "cancellationReason" | "refundEligible" | "canceledAt">
  ) => Promise<string | null>;
  onUpdate: (booking: ScheduledExam) => Promise<string | null>;
  onScheduleAnother: () => void;
  loading: boolean;
  storageMessage: string;
  showExamReminders: boolean;
  onOpenExamReminders?: () => void;
  onCloseExamReminders?: () => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  /** Optional student + calendar picture for the title band, e.g. require("../../assets/student.png") */
  heroImage?: ImageSourcePropType;
  /** Optional target / dartboard picture for the "Up next" banner */
  bannerImage?: ImageSourcePropType;
};

/* ---------- design helpers ---------- */

const ALL_EXAMS = "All Exams";
const ALL_MODES = "All Modes";
const DAY_MS = 24 * 60 * 60 * 1000;
/** Remembers when each booking first appeared, so a newly scheduled exam goes on top. */
const FIRST_SEEN_STORAGE_KEY = "my-schedule-first-seen";

type Colors = { color: string; background: string };

/** "Scheduled" and "Upcoming" bookings read "Active" on screen. */
const displayLabel = (status: string) =>
  status === "Scheduled" || status === "Upcoming" ? "Active" : status;

const pillColors: Record<string, Colors> = {
  Active: { color: "#14854E", background: "#D9F6E5" },
  Rescheduled: { color: "#E2561C", background: "#FFE7D9" },
  Completed: { color: "#0C8671", background: "#DDF6F0" },
  Missed: { color: "#D1243E", background: "#FFE3E8" },
  Canceled: { color: "#5F6B86", background: "#ECEEF4" },
};

const accentColors: Record<string, string> = {
  Active: "#6957FF",
  Rescheduled: "#4D9CFF",
  Completed: "#12B59A",
  Missed: "#F0334D",
  Canceled: "#8A94AD",
};

const tagColors: Record<string, Colors> = {
  Today: { color: "#14854E", background: "#DDF7E8" },
  Tomorrow: { color: "#4636D8", background: "#EAE6FF" },
  Upcoming: { color: "#1B5FD6", background: "#DFEBFF" },
};

const time12 = (value: string) => formatTime(value).toLowerCase();

const startOfDay = (timestamp: number) => {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};

/** Small tag under the time: Today / Tomorrow / Upcoming (within a week). */
const dayTag = (
  booking: ScheduledExam,
  status: ReturnType<typeof getStatus>,
  now: number
) => {
  if (!isUpcomingExam(booking, status)) return "";
  const examAt = new Date(`${booking.date}T${booking.time}:00`).getTime();
  if (!Number.isFinite(examAt) || examAt <= now) return "";
  const days = Math.round((startOfDay(examAt) - startOfDay(now)) / DAY_MS);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days <= 7) return "Upcoming";
  return "";
};

export default function MyScheduleScreen({
  bookings,
  onStatusChange,
  onUpdate,
  onScheduleAnother,
  loading,
  storageMessage,
  showExamReminders,
  onOpenExamReminders,
  onCloseExamReminders,
  searchValue,
  onSearchChange,
  heroImage,
  bannerImage,
}: Props) {
  // Layout is driven by the real screen width, not by Platform.OS,
  // so a phone browser (web) gets the mobile layout too.
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === "web" && width >= DESKTOP_BREAKPOINT;
  const isCompact = !isDesktop;
  // The picture / 3-column layout needs ~600px; below that everything stacks.
  const showArt = width >= 600;

  // The reminders popup also works when the parent does not pass open/close handlers.
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [remindersDismissed, setRemindersDismissed] = useState(false);
  const openReminders = () => {
    setRemindersDismissed(false);
    if (onOpenExamReminders) onOpenExamReminders();
    else setRemindersOpen(true);
  };
  const closeReminders = () => {
    setRemindersOpen(false);
    if (onCloseExamReminders) onCloseExamReminders();
    else setRemindersDismissed(true);
  };

  const [activeStatus, setActiveStatus] =
    useState<(typeof statuses)[number]>("All");
  const [localSearch, setLocalSearch] = useState("");
  const [examType, setExamType] = useState(ALL_EXAMS);
  const [modeFilter, setModeFilter] = useState(ALL_MODES);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState<"current" | "date-asc" | "date-desc" | "name">("current");
  const [firstSeen, setFirstSeen] = useState<Record<string, number>>({});
  const [view, setView] = useState<"list" | "calendar">("list");
  const [menuId, setMenuId] = useState<string | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [message, setMessage] = useState("");
  const [selectedDetails, setSelectedDetails] = useState<ScheduledExam | null>(null);
  const [editing, setEditing] = useState<ScheduledExam | null>(null);
  const [canceling, setCanceling] = useState<ScheduledExam | null>(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [customCancellationReason, setCustomCancellationReason] = useState("");
  const [showBookingHistory, setShowBookingHistory] = useState(false);
  const [historyTab, setHistoryTab] = useState<"Canceled" | "Rescheduled">("Canceled");
  const [reminderExam, setReminderExam] = useState<ScheduledExam | null>(null);
  const [reminderMessage, setReminderMessage] = useState("");
  const [reminders, setReminders] = useState<Reminders>({});
  const [remindersLoaded, setRemindersLoaded] = useState(false);
  const [clock, setClock] = useState(Date.now());
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editMode, setEditMode] = useState("Online");
  const [picker, setPicker] = useState<"date" | "time" | null>(null);
  const [filterPicker, setFilterPicker] = useState<"from" | "to" | null>(null);

  useEffect(() => {
    if (!showExamReminders) setRemindersDismissed(false);
  }, [showExamReminders]);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(REMINDER_STORAGE_KEY)
      .then((stored) => {
        if (!stored) return;
        const parsed: unknown = JSON.parse(stored);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          throw new Error("Saved exam reminders have an invalid format.");
        }

        const loaded: Reminders = {};
        Object.entries(parsed).forEach(([id, value]) => {
          if (
            value &&
            typeof value === "object" &&
            "examAt" in value &&
            typeof value.examAt === "number" &&
            "attempted" in value &&
            Array.isArray(value.attempted) &&
            value.attempted.every((item: unknown) => typeof item === "string")
          ) {
            loaded[id] = {
              examAt: value.examAt,
              attempted: value.attempted,
            };
          }
        });
        if (active) setReminders(loaded);
      })
      .catch((error: unknown) => {
        console.error("Unable to load exam reminders:", error);
        if (active) {
          setMessage("Unable to load exam reminder settings.");
        }
      })
      .finally(() => {
        if (active) setRemindersLoaded(true);
      });

    const timer = setInterval(() => setClock(Date.now()), 30_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!remindersLoaded) return;

    const now = Date.now();
    const nextReminders = { ...reminders };
    const due: Array<{ booking: ScheduledExam; reminder: (typeof reminderTimes)[number] }> = [];
    let changed = false;

    bookings.forEach((booking) => {
      const saved = reminders[booking.id];
      if (!saved) return;

      const status = getStatus(booking);
      if (!isUpcomingExam(booking, status)) {
        delete nextReminders[booking.id];
        changed = true;
        return;
      }

      const examAt = new Date(`${booking.date}T${booking.time}:00`).getTime();
      const attempted = saved.examAt === examAt ? new Set(saved.attempted) : new Set<string>();

      reminderTimes.forEach((reminder) => {
        if (attempted.has(reminder.key)) return;
        const notifyAt = examAt - reminder.minutes * 60 * 1000;
        if (notifyAt > now) return;

        attempted.add(reminder.key);
        if (now - notifyAt <= REMINDER_GRACE_MS) {
          due.push({ booking, reminder });
        }
      });

      const attemptedList = Array.from(attempted);
      if (
        saved.examAt !== examAt ||
        attemptedList.length !== saved.attempted.length
      ) {
        nextReminders[booking.id] = { examAt, attempted: attemptedList };
        changed = true;
      }
    });

    if (changed) {
      setReminders(nextReminders);
      AsyncStorage.setItem(
        REMINDER_STORAGE_KEY,
        JSON.stringify(nextReminders)
      ).catch((error: unknown) => {
        console.error("Unable to save exam reminder state:", error);
        setMessage("Unable to save exam reminder state.");
      });
    }

    due.forEach(({ booking, reminder }) => {
      try {
        if (
          Platform.OS !== "web" ||
          typeof Notification === "undefined" ||
          Notification.permission !== "granted"
        ) {
          throw new Error("Browser notification permission is unavailable.");
        }
        new Notification(`${booking.exam} exam reminder`, {
          body: `Your ${booking.exam} exam starts in ${reminder.label}.`,
          tag: `exam-reminder-${booking.id}-${reminder.key}`,
        });
      } catch (error) {
        console.error("Unable to deliver exam reminder:", error);
        setMessage(
          "Unable to show an exam reminder. Allow browser notifications and keep My Schedule open."
        );
      }
    });
  }, [bookings, clock, reminders, remindersLoaded]);

  const enriched = useMemo(
    () => bookings.map((booking) => ({ booking, status: getStatus(booking) })),
    [bookings]
  );

  // Record newly scheduled bookings. Wait for loading so old bookings are not marked as new.
  useEffect(() => {
    if (loading) return;
    let active = true;

    const syncFirstSeen = async () => {
      const stored = await AsyncStorage.getItem(FIRST_SEEN_STORAGE_KEY);
      const saved: Record<string, number> = stored ? JSON.parse(stored) : {};
      const next = { ...saved };
      let changed = !stored;

      bookings.forEach((booking) => {
        if (next[booking.id] !== undefined) return;
        // On the very first run every existing booking counts as old (0).
        next[booking.id] = stored ? Date.now() : 0;
        changed = true;
      });

      if (changed) {
        await AsyncStorage.setItem(FIRST_SEEN_STORAGE_KEY, JSON.stringify(next));
      }
      if (active) setFirstSeen(next);
    };

    syncFirstSeen().catch((error: unknown) => {
      console.error("Unable to track new bookings:", error);
    });

    return () => {
      active = false;
    };
  }, [bookings, loading]);
  const cancellationHistoryRecords = useMemo(
    () =>
      bookings
        .flatMap((booking) => {
          const savedHistory = Array.isArray(booking.cancellationHistory)
            ? booking.cancellationHistory
            : [];
          const entries = savedHistory.length
            ? savedHistory
            : booking.status === "Canceled"
              ? [{
                  reason: booking.cancellationReason || "Not recorded",
                  canceledAt: booking.canceledAt,
                  refundEligible: booking.refundEligible,
                }]
              : [];
          return entries.map((entry, index) => ({
            ...entry,
            booking,
            key: `${booking.id}-cancellation-${index}`,
          }));
        })
        .sort(
          (a, b) => historyTimestamp(b.canceledAt) - historyTimestamp(a.canceledAt)
        ),
    [bookings]
  );
  const rescheduleHistoryRecords = useMemo(
    () =>
      bookings
        .flatMap((booking) => {
          const savedHistory = Array.isArray(booking.rescheduleHistory)
            ? booking.rescheduleHistory
            : [];
          const entries = savedHistory.length
            ? savedHistory
            : (booking.rescheduleCount ?? 0) > 0 || booking.status === "Rescheduled"
              ? [{
                  fromDate: "",
                  fromTime: "",
                  toDate: booking.date,
                  toTime: booking.time,
                }]
              : [];
          return entries.map((entry, index) => ({
            ...entry,
            booking,
            key: `${booking.id}-reschedule-${index}`,
          }));
        })
        .sort(
          (a, b) =>
            historyTimestamp(b.rescheduledAt) - historyTimestamp(a.rescheduledAt)
        ),
    [bookings]
  );
  const search = searchValue ?? localSearch;
  const changeSearch = onSearchChange ?? setLocalSearch;

  const counts = useMemo(
    () =>
      statuses.reduce(
        (result, status) => {
          result[status] =
            status === "All"
              ? bookings.length
              : enriched.filter((item) => item.status === status).length;
          return result;
        },
        {} as Record<(typeof statuses)[number], number>
      ),
    [bookings.length, enriched]
  );
  const upcomingCount = useMemo(
    () =>
      enriched.filter(({ booking, status }) =>
        isUpcomingExam(booking, status)
      ).length,
    [enriched]
  );
  const upcomingTodayCount = useMemo(
    () =>
      enriched.filter(
        ({ booking, status }) =>
          isUpcomingExam(booking, status) && booking.date === todayISO()
      ).length,
    [enriched]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    // If From is after To, treat them as the two ends of the range.
    const reversed = Boolean(dateFrom && dateTo && dateFrom > dateTo);
    const rangeStart = reversed ? dateTo : dateFrom;
    const rangeEnd = reversed ? dateFrom : dateTo;
    return enriched
      .filter(({ booking, status }) => {
        const searchable =
          `${booking.exam} ${booking.id} ${booking.mode} ${status} ${displayLabel(status)} ${formatDate(booking.date)}`.toLowerCase();
        const name = booking.exam.toLowerCase();
        const category = name.includes("jee")
          ? "JEE"
          : name.includes("neet")
            ? "NEET"
            : name.includes("cet")
              ? "CET"
              : name.includes("fmge")
                ? "FMGE"
                : "Other";
        const matchesStatus =
          activeStatus === "All" ||
          (activeStatus === "Upcoming"
            ? isUpcomingExam(booking, status)
            : status === activeStatus);
        return (
          matchesStatus &&
          (!query || searchable.includes(query)) &&
          (examType === ALL_EXAMS || category === examType) &&
          (modeFilter === ALL_MODES ||
            booking.mode.trim().toLowerCase() === modeFilter.toLowerCase()) &&
          (!rangeStart || booking.date.slice(0, 10) >= rangeStart) &&
          (!rangeEnd || booking.date.slice(0, 10) <= rangeEnd)
        );
      })
      .sort((a, b) => {
        if (sortBy === "name") return String(a.booking?.exam ?? '').localeCompare(String(b.booking?.exam ?? ''));
        const aDate = new Date(`${a.booking.date}T${a.booking.time}:00`).getTime();
        const bDate = new Date(`${b.booking.date}T${b.booking.time}:00`).getTime();
        const result = (Number.isNaN(aDate) ? 0 : aDate) - (Number.isNaN(bDate) ? 0 : bDate);
        if (sortBy === "current") {
          const aCurrent = isUpcomingExam(a.booking, a.status);
          const bCurrent = isUpcomingExam(b.booking, b.status);
          // 1. Current exams above completed / missed / canceled ones.
          if (aCurrent !== bCurrent) return aCurrent ? -1 : 1;
          // 2. Older exams: latest first.
          if (!aCurrent) return -result;
          // 3. Current exams: newly scheduled first, then nearest date.
          const added = (firstSeen[b.booking.id] ?? 0) - (firstSeen[a.booking.id] ?? 0);
          return added || result;
        }
        return sortBy === "date-desc" ? -result : result;
      });
  }, [activeStatus, dateFrom, dateTo, enriched, examType, firstSeen, modeFilter, search, sortBy]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      1
    ).getDay();
    const daysInMonth = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + 1,
      0
    ).getDate();
    return Array.from({ length: 42 }, (_, index) => {
      const day = index - firstWeekday + 1;
      return day > 0 && day <= daysInMonth ? day : null;
    });
  }, [calendarMonth]);

  const calendarMonthLabel = calendarMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const resetFilters = () => {
    setActiveStatus("All");
    setFilterPicker(null);
    changeSearch("");
    setExamType(ALL_EXAMS);
    setModeFilter(ALL_MODES);
    setDateFrom("");
    setDateTo("");
    setSortBy("current");
  };

  const shareCSV = async () => {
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
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    try {
      if (Platform.OS === "web") {
        const url = URL.createObjectURL(
          new Blob([csv], { type: "text/csv;charset=utf-8;" })
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = "my-exam-schedule.csv";
        link.click();
        URL.revokeObjectURL(url);
      } else {
        await Share.share({ title: "My exam schedule", message: csv });
      }
    } catch (error) {
      console.error("Unable to share schedule:", error);
      setMessage("Unable to export your schedule.");
    }
  };

  const upcoming = useMemo(
    () =>
      enriched
        .filter(({ booking, status }) => isUpcomingExam(booking, status))
        .sort(
          (a, b) =>
            new Date(`${a.booking.date}T${a.booking.time}:00`).getTime() -
            new Date(`${b.booking.date}T${b.booking.time}:00`).getTime()
        )[0]?.booking,
    [enriched]
  );
  const reminderBookings = useMemo(
    () =>
      enriched
        .filter(({ booking, status }) => isUpcomingExam(booking, status))
        .sort(
          (a, b) =>
            new Date(`${a.booking.date}T${a.booking.time}:00`).getTime() -
            new Date(`${b.booking.date}T${b.booking.time}:00`).getTime()
        ),
    [enriched]
  );
  const upcomingAt = useMemo(() => {
    if (!upcoming) return null;
    const value = new Date(`${upcoming.date}T${upcoming.time}:00`).getTime();
    return Number.isFinite(value) ? value : null;
  }, [upcoming]);

  const startEdit = (booking: ScheduledExam) => {
    const policyError = getReschedulePolicyError(booking);
    if (policyError) {
      setMessage(policyError);
      return;
    }

    setEditing(booking);
    setEditDate(booking.date);
    setEditTime(booking.time);
    setEditMode(booking.mode === "Offline" ? "Online" : booking.mode);
    setMessage("");
  };

  const saveEdit = async () => {
    if (!editing) return;

    if (editDate === editing.date && editTime === editing.time) {
      setMessage("Change the exam date or time before saving.");
      return;
    }

    const policyError = getReschedulePolicyError(editing);
    if (policyError) {
      setMessage(policyError);
      return;
    }

    if (!isValidDate(editDate) || editDate < todayISO() || !/^\d{2}:\d{2}$/.test(editTime)) {
      setMessage("Choose a valid date (today or later) and time.");
      return;
    }

    const [hours, minutes] = editTime.split(":").map(Number);
    if (hours > 23 || minutes > 59) {
      setMessage("Choose a valid exam time.");
      return;
    }

    if (editDate !== editing.date && editDate > getMaxRescheduleDate()) {
      setMessage(
        `A rescheduled exam date must be within the next ${MAX_RESCHEDULE_DAYS} days.`
      );
      return;
    }

    const newExamAt = new Date(`${editDate}T${editTime}:00`).getTime();
    if (newExamAt <= Date.now()) {
      setMessage("Choose a future exam date and time.");
      return;
    }

    const error = await onUpdate({
      ...editing,
      date: editDate,
      time: editTime,
      mode: editMode,
      rescheduleCount: (editing.rescheduleCount || 0) + 1,
      rescheduleHistory: [
        ...(Array.isArray(editing.rescheduleHistory)
          ? editing.rescheduleHistory
          : []),
        {
          fromDate: editing.date,
          fromTime: editing.time,
          toDate: editDate,
          toTime: editTime,
          rescheduledAt: new Date().toISOString(),
        },
      ],
      status: "Rescheduled",
    });
    if (error) {
      setMessage(error);
      return;
    }
    setEditing(null);
    setMessage("");
  };

  const onPickerChange = (event: DateTimePickerEvent, value?: Date) => {
    const currentPicker = picker;
    setPicker(null);
    if (event.type === "dismissed" || !value) return;
    if (currentPicker === "date") {
      setEditDate(toDateInput(value));
    } else if (currentPicker === "time") {
      setEditTime(
        `${String(value.getHours()).padStart(2, "0")}:${String(value.getMinutes()).padStart(2, "0")}`
      );
    }
  };

  const onFilterPickerChange = (
    event: DateTimePickerEvent,
    value?: Date
  ) => {
    const currentPicker = filterPicker;
    setFilterPicker(null);
    if (event.type === "dismissed" || !value) return;
    if (currentPicker === "from") {
      setDateFrom(toDateInput(value));
    } else if (currentPicker === "to") {
      setDateTo(toDateInput(value));
    }
  };

  const updateStatus = async (
    booking: ScheduledExam,
    status: ScheduledExam["status"],
    cancellation?: Pick<ScheduledExam, "cancellationReason" | "refundEligible" | "canceledAt">
  ) => {
    const error = await onStatusChange(booking.id, status, cancellation);
    setMessage(error || "");
    return !error;
  };

  const startCancel = (booking: ScheduledExam) => {
    setCanceling(booking);
    setCancellationReason("");
    setCustomCancellationReason("");
    setMessage("");
  };

  const confirmCancel = async () => {
    if (!canceling) return;
    const reason =
      cancellationReason === "Other"
        ? customCancellationReason.trim()
        : cancellationReason;
    if (!reason) {
      setMessage("Select or enter a cancellation reason.");
      return;
    }

    const examAt = new Date(
      `${canceling.date}T${canceling.time}:00`
    ).getTime();
    const canceledAtTime = Date.now();
    const canceledAt = new Date(canceledAtTime).toISOString();
    const success = await updateStatus(canceling, "Canceled", {
      cancellationReason: reason,
      refundEligible:
        Number.isFinite(examAt) &&
        examAt - canceledAtTime >= REFUND_CUTOFF_MS,
      canceledAt,
    });
    if (success) {
      setCanceling(null);
      setMessage("");
    }
  };

  const enableReminders = async () => {
    if (!reminderExam) return;
    if (
      Platform.OS !== "web" ||
      typeof Notification === "undefined"
    ) {
      setReminderMessage("Exam reminders are currently available in the web app only.");
      return;
    }

    const examAt = new Date(
      `${reminderExam.date}T${reminderExam.time}:00`
    ).getTime();
    const now = Date.now();
    if (!Number.isFinite(examAt) || examAt <= now) {
      setReminderMessage("This exam has no valid upcoming date and time.");
      return;
    }

    const pending = reminderTimes.filter(
      ({ minutes }) =>
        examAt - minutes * 60 * 1000 > now ||
        now - (examAt - minutes * 60 * 1000) <= REMINDER_GRACE_MS
    );
    if (!pending.length) {
      setReminderMessage("Both reminder times have passed for this exam.");
      return;
    }

    let permission: NotificationPermission;
    try {
      permission =
        Notification.permission === "granted"
          ? "granted"
          : await Notification.requestPermission();
    } catch (error) {
      console.error("Unable to request notification permission:", error);
      setReminderMessage("Unable to request browser notification permission.");
      return;
    }
    if (permission !== "granted") {
      setReminderMessage("Allow browser notifications to enable exam reminders.");
      return;
    }

    const previous = reminders[reminderExam.id];
    const attempted =
      previous?.examAt === examAt
        ? new Set(previous.attempted)
        : new Set<string>();
    reminderTimes.forEach(({ key, minutes }) => {
      if (examAt - minutes * 60 * 1000 < now - REMINDER_GRACE_MS) {
        attempted.add(key);
      }
    });
    const next = {
      ...reminders,
      [reminderExam.id]: { examAt, attempted: Array.from(attempted) },
    };

    try {
      await AsyncStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      console.error("Unable to save exam reminders:", error);
      setReminderMessage("Unable to save exam reminders.");
      return;
    }

    setReminders(next);
    setMessage(
      `Reminders enabled for ${pending.map(({ label }) => label).join(" and ")} before ${reminderExam.exam}. Keep My Schedule open.`
    );
    setReminderExam(null);
  };

  const disableReminders = async () => {
    if (!reminderExam) return;
    const next = { ...reminders };
    delete next[reminderExam.id];
    try {
      await AsyncStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      console.error("Unable to remove exam reminders:", error);
      setReminderMessage("Unable to remove exam reminders.");
      return;
    }
    setReminders(next);
    setMessage(`Reminders disabled for ${reminderExam.exam}.`);
    setReminderExam(null);
  };

  const statItems = [
    { label: "Total Exams", count: counts.All, icon: "📅", wrap: styles.statIconTotal, glyph: "#1BAA63" },
    { label: "Scheduled", count: counts.Scheduled, icon: "✓", wrap: styles.statIconScheduled, glyph: "#FFFFFF" },
    { label: "Upcoming Today", count: upcomingTodayCount, icon: "◷", wrap: styles.statIconUpcoming, glyph: "#5B49F5" },
    { label: "Completed", count: counts.Completed, icon: "✓", wrap: styles.statIconCompleted, glyph: "#FFFFFF" },
    { label: "Missed", count: counts.Missed, icon: "✕", wrap: styles.statIconMissed, glyph: "#FFFFFF" },
    { label: "Canceled", count: counts.Canceled, icon: "❚❚", wrap: styles.statIconCanceled, glyph: "#1D6FF0" },
  ];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* TITLE BAND */}
      <View style={[styles.hero, isCompact && styles.heroCompact]}>
        <View pointerEvents="none" style={styles.heroBubbleA} />
        <View pointerEvents="none" style={styles.heroBubbleB} />
        {showArt ? (
          heroImage ? (
            <Image
              source={heroImage}
              style={[styles.heroImage, isCompact && styles.heroImageCompact]}
              resizeMode="contain"
            />
          ) : (
            <Text style={[styles.heroArt, isCompact && styles.heroArtCompact]}>🗓️🧑‍💻</Text>
          )
        ) : null}

        <View
          style={[
            styles.heroInner,
            showArt && (isDesktop ? styles.heroInnerArt : styles.heroInnerArtCompact),
          ]}
        >
          <View style={[styles.heroIcon, isCompact && styles.heroIconCompact]}>
            <Text style={[styles.heroIconText, isCompact && styles.heroIconTextCompact]}>▦</Text>
          </View>
          <View style={styles.heroCopy}>
            <Text style={[styles.heading, isCompact && styles.headingCompact]}>My Schedule</Text>
            <Text style={[styles.subtitle, isCompact && styles.subtitleCompact]}>
              Plan, manage and track your exam schedules.
            </Text>
            {isCompact ? (
              <View style={styles.heroButtons}>
                <Pressable onPress={openReminders} style={styles.reminderPageButton}>
                  <Text style={styles.reminderPageButtonText}>🔔 Exam reminders</Text>
                </Pressable>
                <Pressable onPress={onScheduleAnother} style={styles.addButton}>
                  <Text style={styles.addButtonText}>＋ Schedule New Exam</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <View style={[styles.body, isCompact && styles.bodyCompact]}>
        {/* UP NEXT BANNER */}
        {upcoming ? (
          <View style={[styles.upcomingCard, !showArt && styles.upcomingCardStack]}>
            <View pointerEvents="none" style={styles.upcomingGlow} />
            <View style={[styles.upcomingCopy, !showArt && styles.upcomingCopyStack]}>
              <Text style={styles.upcomingEyebrow}>UP NEXT</Text>
              <Text style={[styles.upcomingName, !showArt && styles.upcomingNameStack]}>
                {upcoming.exam}
              </Text>
              <View style={styles.upcomingDetails}>
                <Text style={styles.upcomingDetailItem}>▦  {formatDate(upcoming.date)}</Text>
                <Text style={styles.upcomingDetailSep}>|</Text>
                <Text style={styles.upcomingDetailItem}>◷  {time12(upcoming.time)}</Text>
                <Text style={styles.upcomingDetailSep}>|</Text>
                <View style={styles.onlineRow}>
                  <View
                    style={[
                      styles.onlineDot,
                      upcoming.mode === "Offline" && styles.onlineDotOffline,
                    ]}
                  />
                  <Text style={styles.upcomingDetailItem}>{upcoming.mode}</Text>
                </View>
              </View>
              {upcomingAt !== null ? (
                <Countdown examAt={upcomingAt} compact={!showArt} />
              ) : null}
            </View>
            {showArt ? (
              <View pointerEvents="none" style={styles.upcomingArtWrap}>
                {bannerImage ? (
                  <Image source={bannerImage} style={styles.upcomingArt} resizeMode="contain" />
                ) : (
                  <Text style={styles.upcomingArtEmoji}>🎯</Text>
                )}
              </View>
            ) : null}
            <Pressable
              accessibilityRole="button"
              onPress={() => setSelectedDetails(upcoming)}
              style={[styles.upcomingViewButton, !showArt && styles.upcomingViewButtonStack]}
            >
              <Text style={styles.upcomingViewText}>View Details  →</Text>
            </Pressable>
          </View>
        ) : null}

        {/* STATS */}
        <View style={styles.statistics}>
          {statItems.map((item) => (
            <View
              key={item.label}
              style={[styles.statCard, isCompact && styles.statCardCompact]}
            >
              <View style={[styles.statIconWrap, item.wrap]}>
                <Text style={[styles.statIcon, { color: item.glyph }]}>{item.icon}</Text>
              </View>
              <View style={styles.statTextArea}>
                <Text style={styles.statCount}>{item.count}</Text>
                <Text numberOfLines={1} style={styles.statLabel}>{item.label}</Text>
              </View>
            </View>
          ))}
        </View>

        {!isDesktop ? (
          <TextInput
            accessibilityLabel="Search exams"
            placeholder="Search exams..."
            placeholderTextColor="#66728C"
            value={search}
            onChangeText={changeSearch}
            style={styles.search}
          />
        ) : null}

        {/* TABS + VIEW SWITCH */}
        <View style={[styles.statusToolbar, isDesktop && styles.statusToolbarDesktop]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabs}
            style={styles.statusTabs}
          >
            {statuses.map((status) => {
              const selected = activeStatus === status;
              return (
                <Pressable
                  key={status}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setActiveStatus(status)}
                  style={[styles.tab, selected && styles.selectedTab]}
                >
                  <Text style={[styles.tabText, selected && styles.selectedTabText]}>
                    {status} ({status === "Upcoming" ? upcomingCount : counts[status]})
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={[styles.viewSwitch, isDesktop && styles.viewSwitchDesktop]}>
            {(["list", "calendar"] as const).map((nextView) => (
              <Pressable
                key={nextView}
                accessibilityRole="button"
                accessibilityState={{ selected: view === nextView }}
                onPress={() => setView(nextView)}
                style={[styles.viewButton, view === nextView && styles.viewButtonSelected]}
              >
                <Text
                  style={[
                    styles.viewButtonText,
                    view === nextView && styles.viewButtonTextSelected,
                  ]}
                >
                  {nextView === "list" ? "☷ List" : "▦ Calendar"}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* FILTERS */}
        <View style={[styles.filterCard, isDesktop ? styles.filterCardDesktop : styles.filterCardCompact]}>
          <FilterSelect
            label="Exam Category"
            labelIcon="📖"
            leadIcon="👤"
            value={examType}
            options={[ALL_EXAMS, "JEE", "NEET", "CET", "FMGE", "Other"]}
            onChange={setExamType}
            compact={isCompact}
            first
          />
          <FilterSelect
            label="Mode"
            labelIcon="◉"
            leadIcon="👤"
            value={modeFilter}
            options={[ALL_MODES, ...modes]}
            onChange={setModeFilter}
            compact={isCompact}
          />
          <FilterDate
            label="From"
            value={dateFrom}
            onChange={setDateFrom}
            onPress={() => setFilterPicker("from")}
            compact={isCompact}
          />
          <FilterDate
            label="To"
            value={dateTo}
            onChange={setDateTo}
            onPress={() => setFilterPicker("to")}
            compact={isCompact}
          />
          <FilterSelect
            label="Sort"
            labelIcon="⇅"
            leadIcon="⇅"
            value={
              sortBy === "current"
                ? "Current First"
                : sortBy === "date-asc"
                ? "Date (Earliest)"
                : sortBy === "date-desc"
                  ? "Date (Latest)"
                  : "Exam name"
            }
            options={["Current First", "Date (Earliest)", "Date (Latest)", "Exam name"]}
            onChange={(value) =>
              setSortBy(
                value === "Current First"
                  ? "current"
                  : value === "Date (Latest)"
                  ? "date-desc"
                  : value === "Exam name"
                    ? "name"
                    : "date-asc"
              )
            }
            compact={isCompact}
          />
          <Pressable
            onPress={resetFilters}
            style={[styles.resetFilterButton, isCompact && styles.resetFilterButtonCompact]}
          >
            <Text style={styles.resetFilterText}>▽  Reset Filters</Text>
          </Pressable>
        </View>
        {filterPicker && Platform.OS !== "web" ? (
          <DateTimePicker
            value={toDate(filterPicker === "from" ? dateFrom : dateTo)}
            mode="date"
            onChange={onFilterPickerChange}
          />
        ) : null}

        {/* RESULTS BAR */}
        <View style={styles.toolbar}>
          <Text style={styles.resultsText}>
            {filtered.length} {filtered.length === 1 ? "exam" : "exams"} found
          </Text>
          <View style={styles.utilityButtons}>
            <Pressable onPress={openReminders} style={styles.sortButton}>
              <Text style={styles.sortText}>🔔 Reminders</Text>
            </Pressable>
            <Pressable onPress={shareCSV} style={styles.sortButton}>
              <Text style={styles.sortText}>⇩ Export CSV</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setShowBookingHistory(true)}
              style={styles.sortButton}
            >
              <Text style={styles.sortText}>◷ Booking History</Text>
            </Pressable>
            {isDesktop ? (
              <Pressable
                onPress={() => window.print()}
                style={styles.sortButton}
              >
                <Text style={styles.sortText}>⎙ Print</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        {storageMessage ? (
          <Text accessibilityRole="alert" style={styles.errorMessage}>
            {storageMessage}
          </Text>
        ) : null}
        {message ? (
          <Text accessibilityRole="alert" style={styles.errorMessage}>
            {message}
          </Text>
        ) : null}

        {/* CALENDAR / LIST */}
        {view === "calendar" ? (
          <View style={styles.calendarPanel}>
            <View style={styles.calendarHeader}>
              <Pressable
                onPress={() =>
                  setCalendarMonth(
                    new Date(
                      calendarMonth.getFullYear(),
                      calendarMonth.getMonth() - 1,
                      1
                    )
                  )
                }
                style={styles.calendarNavButton}
              >
                <Text style={styles.calendarNavText}>‹</Text>
              </Pressable>
              <Text style={styles.calendarTitle}>{calendarMonthLabel}</Text>
              <Pressable
                onPress={() =>
                  setCalendarMonth(
                    new Date(
                      calendarMonth.getFullYear(),
                      calendarMonth.getMonth() + 1,
                      1
                    )
                  )
                }
                style={styles.calendarNavButton}
              >
                <Text style={styles.calendarNavText}>›</Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  setCalendarMonth(
                    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
                  )
                }
                style={styles.todayButton}
              >
                <Text style={styles.todayButtonText}>Today</Text>
              </Pressable>
            </View>
            <View style={styles.calendarGrid}>
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <Text key={day} style={styles.weekday}>
                  {day}
                </Text>
              ))}
              {calendarCells.map((day, index) => {
                const dateKey = day
                  ? `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
                  : "";
                const dayBookings = filtered.filter(
                  ({ booking }) => booking.date === dateKey
                );
                return (
                  <View
                    key={`${dateKey}-${index}`}
                    style={[
                      styles.calendarDay,
                      isCompact && styles.calendarDayCompact,
                      dateKey === todayISO() && styles.calendarToday,
                    ]}
                  >
                    {day ? (
                      <>
                        <Text
                          style={[
                            styles.calendarDayNumber,
                            dateKey === todayISO() && styles.calendarTodayNumber,
                          ]}
                        >
                          {day}
                        </Text>
                        {isCompact ? (
                          dayBookings.length ? (
                            <Pressable
                              onPress={() => setSelectedDetails(dayBookings[0].booking)}
                              style={styles.calendarDot}
                            >
                              <Text style={styles.calendarDotText}>
                                {dayBookings.length}
                              </Text>
                            </Pressable>
                          ) : null
                        ) : (
                          <>
                            {dayBookings.slice(0, 2).map(({ booking }) => (
                              <Pressable
                                key={booking.id}
                                onPress={() => setSelectedDetails(booking)}
                                style={styles.calendarEvent}
                              >
                                <Text numberOfLines={1} style={styles.calendarEventText}>
                                  {booking.exam}
                                </Text>
                              </Pressable>
                            ))}
                            {dayBookings.length > 2 ? (
                              <Text style={styles.moreEvents}>
                                +{dayBookings.length - 2} more
                              </Text>
                            ) : null}
                          </>
                        )}
                      </>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>
        ) : loading ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Loading your schedule...</Text>
          </View>
        ) : filtered.length ? (
          filtered.map(({ booking, status }) => {
            const label = displayLabel(status);
            const pill = pillColors[label] ?? statusColor[status];
            const tag = dayTag(booking, status, clock);
            const tagStyle = tag ? tagColors[tag] : undefined;
            const canManage =
              status === "Scheduled" || status === "Upcoming" || status === "Rescheduled";

            return (
              <View
                key={booking.id}
                style={[styles.card, isDesktop && styles.cardDesktop]}
              >
                <View
                  pointerEvents="none"
                  style={[
                    styles.accentBar,
                    { backgroundColor: accentColors[label] ?? "#6957FF" },
                  ]}
                />

                <View style={[styles.cardTop, isDesktop && styles.cardTopDesktop]}>
                  <View style={styles.examBadge}>
                    <Text style={styles.examBadgeText}>
                      {booking.exam.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.examCopy}>
                    <Text numberOfLines={1} style={styles.examName}>{booking.exam}</Text>
                    <Text style={styles.examMode}>{booking.mode} Exam • Full Test</Text>
                    <Text numberOfLines={1} style={styles.bookingId}>Booking ID: {booking.id}</Text>
                  </View>
                  {isCompact ? (
                    <Text
                      style={[
                        styles.status,
                        { color: pill.color, backgroundColor: pill.background },
                      ]}
                    >
                      {label}
                    </Text>
                  ) : null}
                </View>

                <View style={[styles.details, isDesktop && styles.detailsDesktop]}>
                  <Text style={styles.detail}>▦  {formatDate(booking.date)}</Text>
                  <Text style={styles.detail}>◷  {time12(booking.time)}</Text>
                  {tag && tagStyle ? (
                    <Text
                      style={[
                        styles.dayTag,
                        { color: tagStyle.color, backgroundColor: tagStyle.background },
                      ]}
                    >
                      {tag}
                    </Text>
                  ) : null}
                </View>

                <View style={[styles.modeRow, isDesktop && styles.modeRowDesktop]}>
                  <View
                    style={[
                      styles.modeDot,
                      booking.mode === "Offline" && styles.modeDotOffline,
                    ]}
                  />
                  <Text style={styles.modeValue}>{booking.mode}</Text>
                </View>

                {isDesktop ? (
                  <View style={[styles.statusSlot, styles.statusSlotDesktop]}>
                    <Text
                      style={[
                        styles.status,
                        { color: pill.color, backgroundColor: pill.background },
                      ]}
                    >
                      {label}
                    </Text>
                  </View>
                ) : null}

                <View style={[styles.cardActions, isDesktop && styles.cardActionsDesktop]}>
                  {isDesktop ? (
                    <View style={styles.menuContainer}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Actions for ${booking.exam}`}
                        onPress={() =>
                          setMenuId((current) =>
                            current === booking.id ? null : booking.id
                          )
                        }
                        style={styles.menuButton}
                      >
                        <Text style={styles.menuButtonText}>⋮</Text>
                      </Pressable>
                      {menuId === booking.id ? (
                        <View style={styles.actionMenu}>
                          <MenuAction
                            label="View details"
                            onPress={() => {
                              setSelectedDetails(booking);
                              setMenuId(null);
                            }}
                          />
                          {canManage ? (
                            <>
                              <MenuAction
                                label={
                                  reminders[booking.id]
                                    ? "Reminder settings"
                                    : "Set reminder"
                                }
                                onPress={() => {
                                  setReminderExam(booking);
                                  setReminderMessage("");
                                  setMessage("");
                                  setMenuId(null);
                                }}
                              />
                              <MenuAction
                                label="Edit schedule"
                                onPress={() => {
                                  startEdit(booking);
                                  setMenuId(null);
                                }}
                              />
                              <MenuAction
                                label="Cancel exam"
                                onPress={() => {
                                  startCancel(booking);
                                  setMenuId(null);
                                }}
                              />
                            </>
                          ) : null}
                          {status === "Canceled" ? (
                            <MenuAction
                              label="Restore exam"
                              onPress={() => {
                                updateStatus(booking, "Scheduled");
                                setMenuId(null);
                              }}
                            />
                          ) : null}
                        </View>
                      ) : null}
                    </View>
                  ) : (
                    <>
                      <Pressable
                        onPress={() => setSelectedDetails(booking)}
                        style={styles.actionButton}
                      >
                        <Text style={styles.editText}>View details</Text>
                      </Pressable>
                      {canManage ? (
                        <>
                          <Pressable
                            onPress={() => {
                              setReminderExam(booking);
                              setReminderMessage("");
                              setMessage("");
                            }}
                            style={styles.actionButton}
                          >
                            <Text style={styles.editText}>
                              {reminders[booking.id] ? "Reminder settings" : "Set reminder"}
                            </Text>
                          </Pressable>
                          <Pressable onPress={() => startEdit(booking)} style={styles.actionButton}>
                            <Text style={styles.editText}>Edit schedule</Text>
                          </Pressable>
                          <Pressable
                            onPress={() => startCancel(booking)}
                            style={styles.actionButton}
                          >
                            <Text style={styles.cancelText}>Cancel exam</Text>
                          </Pressable>
                        </>
                      ) : null}
                      {status === "Canceled" ? (
                        <Pressable
                          onPress={() => updateStatus(booking, "Scheduled")}
                          style={styles.actionButton}
                        >
                          <Text style={styles.restoreText}>Restore exam</Text>
                        </Pressable>
                      ) : null}
                    </>
                  )}
                </View>
              </View>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No {activeStatus.toLowerCase()} exams found</Text>
            <Text style={styles.emptyText}>
              Schedule an exam and it will appear here.
            </Text>
            <Pressable onPress={onScheduleAnother} style={styles.emptyButton}>
              <Text style={styles.emptyButtonText}>Schedule an exam</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* EXAM REMINDERS LIST */}
      <Modal
        animationType="fade"
        transparent
        visible={remindersOpen || (Boolean(showExamReminders) && !remindersDismissed)}
        onRequestClose={closeReminders}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Exam reminders</Text>
            <Text style={styles.modalSubtitle}>
              Set notifications for 24 hours and 1 hour before an upcoming exam.
            </Text>
            {!remindersLoaded ? (
              <Text style={styles.emptyText}>Loading reminder settings...</Text>
            ) : reminderBookings.length ? (
              <ScrollView style={styles.reminderList}>
                {reminderBookings.map(({ booking }) => (
                  <View key={booking.id} style={styles.reminderPageRow}>
                    <View style={styles.reminderPageCopy}>
                      <Text style={styles.examName}>{booking.exam}</Text>
                      <Text style={styles.summaryLabel}>
                        {formatDate(booking.date)} · {formatTime(booking.time)}
                      </Text>
                      <Text style={styles.summaryLabel}>
                        {reminders[booking.id] ? "Reminders enabled" : "No reminders set"}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => {
                        setReminderExam(booking);
                        setReminderMessage("");
                        closeReminders();
                      }}
                      style={styles.reminderPageAction}
                    >
                      <Text style={styles.reminderPageActionText}>
                        {reminders[booking.id] ? "Manage" : "Set reminder"}
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            ) : (
              <Text style={styles.emptyText}>No upcoming exams to remind you about.</Text>
            )}
            <View style={styles.modalActions}>
              <Pressable
                onPress={closeReminders}
                style={styles.modalSave}
              >
                <Text style={styles.modalSaveText}>Done</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* EXAM DETAILS */}
      <Modal
        animationType="fade"
        transparent
        visible={selectedDetails !== null}
        onRequestClose={() => setSelectedDetails(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Exam details</Text>
            <Text style={styles.modalSubtitle}>{selectedDetails?.exam}</Text>
            <View style={styles.summary}>
              <Detail label="Exam mode" value={selectedDetails?.mode || ""} />
              <Detail
                label="Date"
                value={formatDate(selectedDetails?.date || "")}
              />
              <Detail
                label="Time"
                value={formatTime(selectedDetails?.time || "")}
              />
              <Detail
                label="Status"
                value={
                  selectedDetails ? displayLabel(getStatus(selectedDetails)) : ""
                }
              />
              {selectedDetails?.status === "Canceled" ? (
                <>
                  <Detail
                    label="Cancellation reason"
                    value={selectedDetails.cancellationReason || "Not recorded"}
                  />
                  <Detail
                    label="Refund eligibility"
                    value={
                      selectedDetails.refundEligible === true
                        ? "Eligible for a full refund"
                        : selectedDetails.refundEligible === false
                          ? "Not eligible for a refund"
                          : "Not recorded"
                    }
                  />
                </>
              ) : null}
              <Detail label="Booking ID" value={selectedDetails?.id || ""} />
            </View>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setSelectedDetails(null)}
                style={styles.modalSave}
              >
                <Text style={styles.modalSaveText}>Done</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* BOOKING HISTORY */}
      <Modal
        animationType="fade"
        transparent
        visible={showBookingHistory}
        onRequestClose={() => setShowBookingHistory(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Booking History</Text>
            <Text style={styles.modalSubtitle}>
              Review canceled and rescheduled exam bookings.
            </Text>
            <View style={styles.historyTabs}>
              {(["Canceled", "Rescheduled"] as const).map((tab) => (
                <Pressable
                  key={tab}
                  accessibilityRole="button"
                  accessibilityState={{ selected: historyTab === tab }}
                  onPress={() => setHistoryTab(tab)}
                  style={[
                    styles.historyTab,
                    historyTab === tab && styles.historyTabSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.historyTabText,
                      historyTab === tab && styles.historyTabTextSelected,
                    ]}
                  >
                    {tab === "Canceled" ? "Cancel history" : "Reschedule history"}
                  </Text>
                </Pressable>
              ))}
            </View>
            {historyTab === "Canceled" ? (
              cancellationHistoryRecords.length ? (
                <ScrollView style={styles.historyList}>
                  {cancellationHistoryRecords.map((record) => (
                    <View key={record.key} style={styles.historyRow}>
                      <Text style={styles.historyTitle}>{record.booking.exam}</Text>
                      <Text style={styles.historyMeta}>
                        Canceled: {formatHistoryTimestamp(record.canceledAt)}
                      </Text>
                      <Text style={styles.historyCopy}>
                        Reason: {record.reason || "Not recorded"}
                      </Text>
                      <Text style={styles.historyCopy}>
                        Refund: {record.refundEligible === true
                          ? "Eligible for a full refund"
                          : record.refundEligible === false
                            ? "Not eligible"
                            : "Eligibility not recorded"}
                      </Text>
                      <Text style={styles.historyMeta}>
                        Booking ID: {record.booking.id}
                      </Text>
                    </View>
                  ))}
                </ScrollView>
              ) : (
                <Text style={styles.emptyText}>No cancellation history yet.</Text>
              )
            ) : rescheduleHistoryRecords.length ? (
              <ScrollView style={styles.historyList}>
                {rescheduleHistoryRecords.map((record) => (
                  <View key={record.key} style={styles.historyRow}>
                    <Text style={styles.historyTitle}>{record.booking.exam}</Text>
                    <Text style={styles.historyCopy}>
                      Previous schedule: {record.fromDate
                        ? `${formatDate(record.fromDate)} · ${formatTime(record.fromTime)}`
                        : "Not recorded (rescheduled before history tracking)"}
                    </Text>
                    <Text style={styles.historyCopy}>
                      New schedule: {formatDate(record.toDate)} · {formatTime(record.toTime)}
                    </Text>
                    <Text style={styles.historyMeta}>
                      Rescheduled: {formatHistoryTimestamp(record.rescheduledAt)}
                    </Text>
                    <Text style={styles.historyMeta}>
                      Booking ID: {record.booking.id}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            ) : (
              <Text style={styles.emptyText}>No reschedule history yet.</Text>
            )}
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setShowBookingHistory(false)}
                style={styles.modalSave}
              >
                <Text style={styles.modalSaveText}>Done</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* EDIT SCHEDULE */}
      <Modal
        animationType="fade"
        transparent
        visible={editing !== null}
        onRequestClose={() => {
          setEditing(null);
          setPicker(null);
          setMessage("");
        }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit exam schedule</Text>
            <Text style={styles.modalSubtitle}>
              {editing?.exam}. One reschedule is allowed until 24 hours before
              the exam; a new date must be within the next 30 days.
            </Text>
            <Text style={styles.label}>Exam date</Text>
            <Pressable
              onPress={() => setPicker("date")}
              style={styles.editField}
            >
              <Text style={styles.editFieldText}>{formatDate(editDate)}</Text>
              <Text style={styles.editAction}>Change</Text>
            </Pressable>
            <Text style={styles.label}>Exam time</Text>
            <Pressable
              onPress={() => setPicker("time")}
              style={styles.editField}
            >
              <Text style={styles.editFieldText}>{formatTime(editTime)}</Text>
              <Text style={styles.editAction}>Change</Text>
            </Pressable>
            <Text style={styles.label}>Exam mode</Text>
            <View style={styles.modeOptions}>
              {["Online"].map((mode) => (
                <Pressable
                  key={mode}
                  onPress={() => setEditMode(mode)}
                  style={[styles.modeOption, editMode === mode && styles.modeSelected]}
                >
                  <Text style={[styles.modeText, editMode === mode && styles.modeTextSelected]}>
                    {mode}
                  </Text>
                </Pressable>
              ))}
            </View>
            {picker
              ? Platform.OS === "web"
                ? React.createElement("input", {
                    type: picker,
                    value: picker === "date" ? editDate : editTime,
                    min: picker === "date" ? todayISO() : undefined,
                    max:
                      picker === "date" && editDate !== editing?.date
                        ? getMaxRescheduleDate()
                        : undefined,
                    onChange: (
                      event: React.ChangeEvent<HTMLInputElement>
                    ) => {
                      if (picker === "date") {
                        setEditDate(event.target.value);
                      } else {
                        setEditTime(event.target.value);
                      }
                      setPicker(null);
                    },
                    style: {
                      backgroundColor: "#FFFFFF",
                      border: "1px solid #DCE2F2",
                      borderRadius: 8,
                      fontSize: 14,
                      marginTop: 10,
                      padding: 10,
                      width: "100%",
                    },
                  })
                : (
                  <DateTimePicker
                    value={
                      picker === "date"
                        ? toDate(editDate)
                        : new Date(`2000-01-01T${editTime || "09:00"}:00`)
                    }
                    mode={picker}
                    minimumDate={
                      picker === "date"
                        ? new Date(new Date().setHours(0, 0, 0, 0))
                        : undefined
                    }
                    maximumDate={
                      picker === "date" && editDate !== editing?.date
                        ? toDate(getMaxRescheduleDate())
                        : undefined
                    }
                    onChange={onPickerChange}
                  />
                )
              : null}
            {message ? (
              <Text accessibilityRole="alert" style={styles.errorMessage}>
                {message}
              </Text>
            ) : null}
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => {
                  setEditing(null);
                  setPicker(null);
                  setMessage("");
                }}
                style={styles.modalCancel}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={saveEdit} style={styles.modalSave}>
                <Text style={styles.modalSaveText}>Save changes</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* CANCEL BOOKING */}
      <Modal
        animationType="fade"
        transparent
        visible={canceling !== null}
        onRequestClose={() => {
          setCanceling(null);
          setMessage("");
        }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Cancel booking?</Text>
            <Text style={styles.modalSubtitle}>
              Confirm cancellation of {canceling?.exam}.
            </Text>
            <Text style={styles.label}>Cancellation reason</Text>
            <View style={styles.cancellationReasons}>
              {cancellationReasons.map((reason) => (
                <Pressable
                  key={reason}
                  accessibilityRole="button"
                  accessibilityState={{ selected: cancellationReason === reason }}
                  onPress={() => {
                    setCancellationReason(reason);
                    setMessage("");
                  }}
                  style={[
                    styles.cancellationReason,
                    cancellationReason === reason && styles.cancellationReasonSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.cancellationReasonText,
                      cancellationReason === reason && styles.cancellationReasonTextSelected,
                    ]}
                  >
                    {reason}
                  </Text>
                </Pressable>
              ))}
            </View>
            {cancellationReason === "Other" ? (
              <TextInput
                accessibilityLabel="Other cancellation reason"
                placeholder="Tell us why you are canceling"
                value={customCancellationReason}
                onChangeText={setCustomCancellationReason}
                style={styles.cancellationInput}
                multiline
              />
            ) : null}
            {canceling ? (
              <View
                style={[
                  styles.refundNotice,
                  isRefundEligible(canceling)
                    ? styles.refundEligible
                    : styles.refundIneligible,
                ]}
              >
                <Text style={styles.refundTitle}>
                  {isRefundEligible(canceling)
                    ? "Eligible for a full refund"
                    : "Not eligible for a refund"}
                </Text>
                <Text style={styles.refundCopy}>
                  {isRefundEligible(canceling)
                    ? "Cancel at least 24 hours before the exam to qualify. Refund processing depends on your payment provider."
                    : "Full refunds are available only when canceled at least 24 hours before the exam."}
                </Text>
              </View>
            ) : null}
            {message ? (
              <Text accessibilityRole="alert" style={styles.errorMessage}>
                {message}
              </Text>
            ) : null}
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => {
                  setCanceling(null);
                  setMessage("");
                }}
                style={styles.modalCancel}
              >
                <Text style={styles.modalCancelText}>Keep booking</Text>
              </Pressable>
              <Pressable onPress={confirmCancel} style={styles.dangerButton}>
                <Text style={styles.modalSaveText}>Confirm cancellation</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* SET REMINDER */}
      <Modal
        animationType="fade"
        transparent
        visible={reminderExam !== null}
        onRequestClose={() => setReminderExam(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Exam reminders</Text>
            <Text style={styles.modalSubtitle}>
              {reminderExam?.exam} · {formatDate(reminderExam?.date || "")} at{" "}
              {formatTime(reminderExam?.time || "")}
            </Text>
            <View style={styles.summary}>
              {reminderTimes.map(({ key, label }) => (
                <View key={key} style={styles.reminderItem}>
                  <Text style={styles.reminderIcon}>🔔</Text>
                  <View>
                    <Text style={styles.summaryValue}>{label} before</Text>
                    <Text style={styles.summaryLabel}>
                      {reminders[reminderExam?.id || ""]
                        ? reminders[reminderExam?.id || ""]?.attempted.includes(key)
                          ? "Sent or time passed"
                          : "Enabled"
                        : "Will notify if enabled"}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
            <Text style={styles.reminderNote}>
              Allow browser notifications and keep My Schedule open for
              reminders. Notifications are not sent while the app is closed.
            </Text>
            {Platform.OS !== "web" ? (
              <Text style={styles.reminderNote}>
                Background notifications are not configured in the native app.
              </Text>
            ) : null}
            {reminderMessage ? (
              <Text accessibilityRole="alert" style={styles.errorMessage}>
                {reminderMessage}
              </Text>
            ) : null}
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => {
                  setReminderExam(null);
                  setReminderMessage("");
                }}
                style={styles.modalCancel}
              >
                <Text style={styles.modalCancelText}>Close</Text>
              </Pressable>
              {reminders[reminderExam?.id || ""] ? (
                <Pressable
                  onPress={disableReminders}
                  style={styles.modalCancel}
                >
                  <Text style={styles.modalCancelText}>Disable</Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={enableReminders}
                style={styles.modalSave}
              >
                <Text style={styles.modalSaveText}>
                  {reminders[reminderExam?.id || ""]
                    ? "Update reminders"
                    : "Enable reminders"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

/* ---------- small components ---------- */

function groupStyle(compact?: boolean, first?: boolean) {
  return [
    styles.filterGroup,
    compact ? styles.filterGroupCompact : styles.filterGroupDesktop,
    !compact && first ? styles.filterGroupFirst : null,
    !compact && !first ? styles.filterGroupDivider : null,
  ];
}

function FilterSelect({
  label,
  labelIcon,
  leadIcon,
  value,
  options,
  onChange,
  compact,
  first,
}: {
  label: string;
  labelIcon: string;
  leadIcon: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  compact?: boolean;
  first?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <View style={groupStyle(compact, first)}>
      <View style={styles.filterLabelRow}>
        <Text style={styles.filterLabelIcon}>{labelIcon}</Text>
        <Text style={styles.filterLabel}>{label}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        onPress={() => setVisible(true)}
        style={styles.filterSelect}
      >
        <Text style={styles.filterLeadIcon}>{leadIcon}</Text>
        <Text numberOfLines={1} style={styles.filterSelectText}>{value}</Text>
        <Text style={styles.filterSelectArrow}>⌄</Text>
      </Pressable>
      <Modal
        animationType="fade"
        transparent
        visible={visible}
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.filterMenu}>
            <Text style={styles.modalTitle}>{label}</Text>
            {options.map((option) => (
              <Pressable
                key={option}
                onPress={() => {
                  onChange(option);
                  setVisible(false);
                }}
                style={styles.filterMenuOption}
              >
                <Text
                  style={[
                    styles.filterMenuText,
                    option === value && styles.filterMenuTextSelected,
                  ]}
                >
                  {option}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}

function FilterDate({
  label,
  value,
  onChange,
  onPress,
  compact,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onPress: () => void;
  compact?: boolean;
}) {
  return (
    <View style={groupStyle(compact)}>
      <View style={styles.filterLabelRow}>
        <Text style={styles.filterLabelIcon}>▦</Text>
        <Text style={styles.filterLabel}>{label}</Text>
      </View>
      {Platform.OS === "web" ? (
        <View style={styles.filterSelect}>
          {React.createElement("input", {
            type: "date",
            value,
            "aria-label": `${label} date`,
            onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
              onChange(event.target.value),
            style: {
              background: "transparent",
              border: "none",
              color: "#2A3556",
              flex: 1,
              fontSize: 14,
              minWidth: 0,
              width: "100%",
            },
          })}
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label} date: ${value ? formatDate(value) : "Any date"}`}
          onPress={onPress}
          style={styles.filterSelect}
        >
          <Text style={styles.filterLeadIcon}>▦</Text>
          <Text numberOfLines={1} style={styles.filterSelectText}>
            {value ? formatDate(value) : "Any Date"}
          </Text>
          <Text style={styles.filterSelectArrow}>▦</Text>
        </Pressable>
      )}
    </View>
  );
}

function MenuAction({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.menuAction}>
      <Text style={styles.menuActionText}>{label}</Text>
    </Pressable>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

/** Live DAYS / HRS / MINS / SECS counter. Ticks on its own so the screen doesn't re-render every second. */
function Countdown({ examAt, compact }: { examAt: number; compact?: boolean }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [examAt]);

  const total = Math.max(0, Math.floor((examAt - now) / 1000));
  const cells = [
    { value: Math.floor(total / 86400), label: "DAYS" },
    { value: Math.floor((total % 86400) / 3600), label: "HRS" },
    { value: Math.floor((total % 3600) / 60), label: "MINS" },
    { value: total % 60, label: "SECS" },
  ];

  return (
    <View accessibilityRole="timer" style={styles.countdown}>
      {cells.map((cell, index) => (
        <View
          key={cell.label}
          style={[
            styles.countdownCell,
            compact && styles.countdownCellCompact,
            index > 0 && styles.countdownCellDivider,
          ]}
        >
          <Text style={[styles.countdownValue, compact && styles.countdownValueCompact]}>
            {String(cell.value).padStart(2, "0")}
          </Text>
          <Text style={styles.countdownLabel}>{cell.label}</Text>
        </View>
      ))}
    </View>
  );
}
