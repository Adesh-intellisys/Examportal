import AsyncStorage from "@react-native-async-storage/async-storage";

export type CancellationHistoryEntry = {
  reason: string;
  canceledAt?: string;
  refundEligible?: boolean;
};

export type RescheduleHistoryEntry = {
  fromDate: string;
  fromTime: string;
  toDate: string;
  toTime: string;
  rescheduledAt?: string;
};

export type ScheduledExam = {
  id: string;
  exam: string;
  mode: string;
  date: string;
  time: string;
  rescheduleCount?: number;
  cancellationReason?: string;
  refundEligible?: boolean;
  canceledAt?: string;
  cancellationHistory?: CancellationHistoryEntry[];
  rescheduleHistory?: RescheduleHistoryEntry[];
  status:
    | "Scheduled"
    | "Upcoming"
    | "Rescheduled"
    | "Completed"
    | "Missed"
    | "Canceled";
};

const STORAGE_KEY = "scheduledExams";
const statuses: ScheduledExam["status"][] = [
  "Scheduled",
  "Upcoming",
  "Rescheduled",
  "Completed",
  "Missed",
  "Canceled",
];

const isScheduledExam = (value: unknown): value is ScheduledExam => {
  if (!value || typeof value !== "object") return false;
  const booking = value as Record<string, unknown>;

  return (
    typeof booking.id === "string" &&
    typeof booking.exam === "string" &&
    typeof booking.mode === "string" &&
    typeof booking.date === "string" &&
    typeof booking.time === "string" &&
    statuses.includes(booking.status as ScheduledExam["status"])
  );
};

export const loadScheduledExams = async (): Promise<ScheduledExam[]> => {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (stored === null) return [];

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isScheduledExam)) {
    throw new Error("Saved exams have an invalid format.");
  }

  return parsed;
};

export const saveScheduledExams = async (
  bookings: ScheduledExam[]
): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
};