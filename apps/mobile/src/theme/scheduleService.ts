import AsyncStorage from "@react-native-async-storage/async-storage";

/* =========================================================
   Types
========================================================= */

export type ScheduleStatus = "Scheduled" | "Completed" | "Canceled";
export type SlotStatus = "available" | "limited" | "full";

export type ScheduledExam = {
  id: string;
  exam: string;
  mode: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: ScheduleStatus;
  subject?: string;
  createdAt?: string;
};

/* =========================================================
   Shared schedule data (same values as the web page)
========================================================= */

export const exams = ["JEE Main", "JEE Advanced", "NEET", "MHT CET", "FMGE"];
export const modes = ["Online"];
export const steps = ["Select Exam", "Select Date", "Select Time", "Confirm"];

export const SLOT_CAPACITY = 30;
export const LIMITED_SEATS_THRESHOLD = 5;

export const timeSlots = [
  { value: "09:00", remaining: 18 },
  { value: "10:00", remaining: 4 },
  { value: "11:00", remaining: 0 },
  { value: "12:00", remaining: 12 },
  { value: "14:00", remaining: 5 },
  { value: "16:00", remaining: 2 },
];

export const getSlotStatus = (remaining: number): SlotStatus => {
  if (remaining === 0) return "full";
  if (remaining <= LIMITED_SEATS_THRESHOLD) return "limited";
  return "available";
};

/* =========================================================
   Date / time helpers
========================================================= */

const pad = (value: number) => String(value).padStart(2, "0");

export const toDateInput = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const getToday = () => toDateInput(new Date());

export const formatDate = (value: string) => {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatTime = (value: string) => {
  const [hours, minutes] = value.split(":").map(Number);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return "";
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export const isValidDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

/* =========================================================
   Storage (same key as the web version)
========================================================= */

export const STORAGE_KEY = "scheduledExams";
const ONE_HOUR_MS = 60 * 60 * 1000;

export async function getScheduledExams(): Promise<ScheduledExam[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as ScheduledExam[]) : [];
  } catch (error) {
    console.error("Unable to load scheduled exams:", error);
    return [];
  }
}

/** Saves a booking. Returns an error message, or null when saved. */
export async function addScheduledExam(booking: ScheduledExam): Promise<string | null> {
  try {
    const existing = await getScheduledExams();
    const candidate = new Date(`${booking.date}T${booking.time}:00`).getTime();

    if (Number.isNaN(candidate)) return "Invalid exam date or time.";

    const conflict = existing.some((item) => {
      if (!item || item.status === "Canceled" || item.status === "Completed") return false;
      const other = new Date(`${item.date}T${item.time}:00`).getTime();
      return !Number.isNaN(other) && Math.abs(other - candidate) < ONE_HOUR_MS;
    });

    if (conflict) return "Another exam is scheduled within one hour of this time.";

    const saved: ScheduledExam = {
      ...booking,
      subject: booking.subject ?? "Full Test",
      createdAt: booking.createdAt ?? new Date().toISOString(),
    };

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...existing, saved]));
    return null;
  } catch (error) {
    console.error("Schedule save error:", error);
    return "Unable to save your exam. Please try again.";
  }
}

export async function cancelScheduledExam(id: string): Promise<void> {
  const existing = await getScheduledExams();
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(existing.map((item) => (item.id === id ? { ...item, status: "Canceled" } : item)))
  );
}