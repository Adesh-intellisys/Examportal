import type { ScheduledExam } from "../services/scheduleService";

export const statuses: Array<"All" | ScheduledExam["status"]> = [
  "All",
  "Scheduled",
  "Upcoming",
  "Rescheduled",
  "Completed",
  "Missed",
  "Canceled",
];
export const modes = ["Online", "Offline"];
export const RESCHEDULE_CUTOFF_MS = 24 * 60 * 60 * 1000;
export const MAX_RESCHEDULE_DAYS = 30;
export const MAX_RESCHEDULES = 1;
export const REFUND_CUTOFF_MS = 24 * 60 * 60 * 1000;
export const DESKTOP_BREAKPOINT = 900;
export const cancellationReasons = [
  "Plans changed",
  "Unable to attend",
  "Booked by mistake",
  "Payment issue",
  "Other",
];
export const REMINDER_STORAGE_KEY = "examScheduleReminders";
export const REMINDER_GRACE_MS = 60 * 1000;
export const reminderTimes = [
  { key: "24-hours", minutes: 1440, label: "24 hours" },
  { key: "1-hour", minutes: 60, label: "1 hour" },
] as const;

export type Reminder = {
  examAt: number;
  attempted: string[];
};
export type Reminders = Record<string, Reminder>;

export const isValidDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

export const isRefundEligible = (booking: ScheduledExam) => {
  if (!isValidDate(booking.date) || !/^\d{2}:\d{2}$/.test(booking.time)) {
    return false;
  }
  const examAt = new Date(`${booking.date}T${booking.time}:00`).getTime();
  return Number.isFinite(examAt) && examAt - Date.now() >= REFUND_CUTOFF_MS;
};

export const historyTimestamp = (value?: string) => {
  const timestamp = value ? Date.parse(value) : Number.NaN;
  return Number.isFinite(timestamp) ? timestamp : 0;
};

export const formatHistoryTimestamp = (value?: string) => {
  const timestamp = value ? new Date(value) : null;
  return timestamp && Number.isFinite(timestamp.getTime())
    ? timestamp.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Date not recorded";
};

export const todayISO = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

export const getStatus = (booking: ScheduledExam): ScheduledExam["status"] => {
  if (
    booking.status === "Completed" ||
    booking.status === "Canceled" ||
    booking.status === "Missed"
  ) {
    return booking.status;
  }
  if (!isValidDate(booking.date) || !/^\d{2}:\d{2}$/.test(booking.time)) {
    return booking.status;
  }
  const date = new Date(`${booking.date}T${booking.time}:00`);
  if (Number.isNaN(date.getTime())) return booking.status;
  if (date.getTime() < Date.now()) return "Missed";
  if (booking.status === "Rescheduled" || (booking.rescheduleCount ?? 0) > 0) {
    return "Rescheduled";
  }
  if (booking.date === todayISO()) return "Upcoming";
  return "Scheduled";
};

export const isUpcomingExam = (
  booking: ScheduledExam,
  status: ScheduledExam["status"]
) =>
  (status === "Scheduled" || status === "Upcoming" || status === "Rescheduled") &&
  isValidDate(booking.date) &&
  /^\d{2}:\d{2}$/.test(booking.time) &&
  new Date(`${booking.date}T${booking.time}:00`).getTime() > Date.now();

export const formatDate = (value: string) => {
  if (!isValidDate(value)) return "Date not set";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatTime = (value: string) => {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return "Time not set";
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return "Invalid time";
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const countdownText = (booking: ScheduledExam) => {
  if (!isValidDate(booking.date) || !/^\d{2}:\d{2}$/.test(booking.time)) {
    return "Date/time unavailable";
  }
  const date = new Date(`${booking.date}T${booking.time}:00`);
  const diff = date.getTime() - Date.now();
  if (Number.isNaN(diff)) return "Date/time unavailable";
  if (diff <= 0) return "Exam time passed";
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  if (days) return `${days}d ${hours}h remaining`;
  if (hours) return `${hours}h ${minutes}m remaining`;
  return `${minutes}m remaining`;
};

export const toDateInput = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export const getMaxRescheduleDate = () => {
  const maxDate = new Date();
  maxDate.setHours(0, 0, 0, 0);
  maxDate.setDate(maxDate.getDate() + MAX_RESCHEDULE_DAYS);
  return toDateInput(maxDate);
};

export const getReschedulePolicyError = (booking: ScheduledExam) => {
  const rescheduleCount = booking.rescheduleCount ?? 0;
  if (rescheduleCount >= MAX_RESCHEDULES) {
    return "This exam has already used its one allowed reschedule.";
  }

  if (!isValidDate(booking.date) || !/^\d{2}:\d{2}$/.test(booking.time)) {
    return "This exam does not have a valid date and time.";
  }

  const examAt = new Date(`${booking.date}T${booking.time}:00`).getTime();
  if (examAt - Date.now() < RESCHEDULE_CUTOFF_MS) {
    return "Rescheduling is allowed until 24 hours before the exam.";
  }

  return "";
};

export const toDate = (value: string) => {
  if (!isValidDate(value)) return new Date();
  return new Date(`${value}T00:00:00`);
};

export const statusColor: Record<ScheduledExam["status"], { color: string; background: string }> = {
  Scheduled: { color: "#5846E8", background: "#EEEAFE" },
  Upcoming: { color: "#17629A", background: "#E4F2FF" },
  Rescheduled: { color: "#78520B", background: "#FFF2D6" },
  Completed: { color: "#176B42", background: "#E3F5EA" },
  Missed: { color: "#A13C3C", background: "#FBE8E8" },
  Canceled: { color: "#A13C3C", background: "#FBE8E8" },
};