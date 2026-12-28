const LEGACY_STORAGE_KEY = "scheduledExams";
export const EXAM_TIME_ZONE = "Asia/Kolkata";

// Interpret the date/time selected in the schedule form in the exam's named
// timezone, independent of the student's computer timezone.
export function getExamDateTimeTimestamp(date, time, timeZone = EXAM_TIME_ZONE) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "") || !/^\d{2}:\d{2}$/.test(time || "")) return NaN;
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) return NaN;
  const checkDate = new Date(Date.UTC(year, month - 1, day));
  if (checkDate.getUTCFullYear() !== year || checkDate.getUTCMonth() !== month - 1 || checkDate.getUTCDate() !== day) return NaN;
  const targetUtc = Date.UTC(year, month - 1, day, hour, minute);
  let guess = targetUtc;
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    });
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const parts = Object.fromEntries(formatter.formatToParts(new Date(guess))
        .filter((part) => part.type !== "literal")
        .map(({ type, value }) => [type, Number(value)]));
      const representedUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
      const adjustment = targetUtc - representedUtc;
      guess += adjustment;
      if (adjustment === 0) break;
    }
    return guess;
  } catch {
    return NaN;
  }
}

export function getCurrentStudentId() {
  try {
    const explicitId = localStorage.getItem("examportal.studentId");
    if (explicitId) return explicitId;
    for (const key of ["examportal.user", "user", "currentUser"]) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const user = JSON.parse(raw);
      const id = user?.id ?? user?.studentId ?? user?.user?.id;
      if (id != null) return String(id);
    }
    let guestId = localStorage.getItem("examportal.anonymousStudentId");
    if (!guestId) {
      guestId = typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem("examportal.anonymousStudentId", guestId);
    }
    return guestId;
  } catch {
    return "anonymous";
  }
}

export function getScheduledExamsStorageKey() {
  const key = `${LEGACY_STORAGE_KEY}:${getCurrentStudentId()}`;
  try {
    if (!localStorage.getItem(key) && localStorage.getItem(LEGACY_STORAGE_KEY)) {
      localStorage.setItem(key, localStorage.getItem(LEGACY_STORAGE_KEY));
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }
  } catch {
    // loadScheduledExams returns an empty list if storage is unavailable.
  }
  return key;
}

const getStorageKey = getScheduledExamsStorageKey;

export function getScheduledExamTimestamp(booking) {
  if (booking?.scheduledAt) {
    const instant = new Date(booking.scheduledAt).getTime();
    if (Number.isFinite(instant)) return instant;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(booking?.date || "") || !/^\d{2}:\d{2}$/.test(booking?.time || "")) return NaN;
  return getExamDateTimeTimestamp(booking.date, booking.time, booking.timeZone || EXAM_TIME_ZONE);
}

export function getScheduledExamStartState(booking, now = Date.now(), graceMinutes = 30) {
  if (booking?.status === "Completed" || booking?.attemptStatus === "Completed") {
    return { canStart: false, canResume: false, reason: "This scheduled attempt is already complete." };
  }
  if (booking?.status === "In Progress" || booking?.attemptStatus === "In Progress") {
    return { canStart: false, canResume: true, reason: "Resume your in-progress attempt." };
  }
  if (["Canceled", "Cancelled", "Missed"].includes(booking?.status)) {
    return { canStart: false, canResume: false, reason: `This exam is ${booking.status.toLowerCase()}.` };
  }
  const limit = Math.max(1, Number(booking?.attemptLimit) || 1);
  const used = Number(booking?.attemptCount) || (booking?.attemptId ? 1 : 0);
  if (used >= limit) return { canStart: false, canResume: false, reason: "The attempt limit for this booking has been reached." };
  const scheduledAt = getScheduledExamTimestamp(booking);
  if (!Number.isFinite(scheduledAt)) return { canStart: false, canResume: false, reason: "This booking has an invalid scheduled date or time." };
  if (now < scheduledAt) return { canStart: false, canResume: false, reason: "This test is not open yet. Start at the scheduled time." };
  if (now > scheduledAt + graceMinutes * 60 * 1000) return { canStart: false, canResume: false, reason: "The start window for this exam has passed." };
  if (!["Scheduled", "Upcoming", "Rescheduled"].includes(booking?.status)) {
    return { canStart: false, canResume: false, reason: "This booking is not eligible to start." };
  }
  return { canStart: true, canResume: false, reason: "" };
}

export function startScheduledExam(id, now = Date.now()) {
  const bookings = loadScheduledExams();
  const index = bookings.findIndex((item) => String(item.id) === String(id));
  if (index < 0) return { error: "This exam booking could not be found." };
  const current = bookings[index];
  const eligibility = getScheduledExamStartState(current, now);
  if (eligibility.canResume) return { booking: current, resumed: true };
  if (!eligibility.canStart) return { error: eligibility.reason };
  const attemptId = typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `attempt-${now}-${Math.random().toString(36).slice(2)}`;
  const updated = {
    ...current,
    status: "In Progress",
    attemptStatus: "In Progress",
    attemptId,
    attemptCount: (Number(current.attemptCount) || 0) + 1,
    attemptStartTime: new Date(now).toISOString(),
  };
  bookings[index] = updated;
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify(bookings));
    return { booking: updated, resumed: false };
  } catch {
    return { error: "Unable to save this exam attempt in the browser." };
  }
}

export function createDevelopmentTestBooking() {
  if (!import.meta.env.DEV) return { error: "Test bookings are available in development only." };
  const now = new Date();
  const date = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const id = `test-${typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${now.getTime()}`}`;
  const booking = {
    id,
    studentId: getCurrentStudentId(),
    examId: "jee-main",
    exam: "JEE Main",
    category: "Engineering Entrance",
    durationMinutes: 60,
    totalQuestions: 9,
    mode: "Online",
    date,
    time,
    scheduledAt: now.toISOString(),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "local",
    status: "Scheduled",
    attemptStatus: "Scheduled",
    attemptLimit: 1,
    attemptCount: 0,
    testBooking: true,
  };
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify([...loadScheduledExams(), booking]));
    return { booking };
  } catch {
    return { error: "Unable to save the development test booking." };
  }
}

// Keeps the current browser session's schedule available across the schedule,
// mock test, and result screens. The API/auth scaffold in this project does not
// yet expose student accounts or a database-backed schedule endpoint.
export function loadScheduledExams() {
  try {
    const value = JSON.parse(localStorage.getItem(getStorageKey()) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export async function saveScheduledExam(booking) {
  const bookings = loadScheduledExams();
  if (bookings.some((item) => item.id === booking.id)) return "This booking already exists.";
  const start = new Date(`${booking.date}T${booking.time}:00`).getTime();
  const conflict = bookings.some((item) => {
    if (["Completed", "Canceled", "Missed"].includes(item.status)) return false;
    const other = new Date(`${item.date}T${item.time}:00`).getTime();
    return Number.isFinite(other) && Math.abs(other - start) < 60 * 60 * 1000;
  });
  if (conflict) return "Another exam is scheduled within one hour of this time.";
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify([...bookings, booking]));
    return "";
  } catch {
    return "Unable to save your schedule in this browser.";
  }
}

export function updateScheduledExam(id, updates) {
  const bookings = loadScheduledExams();
  const index = bookings.findIndex((item) => item.id === id);
  if (index < 0) return false;
  bookings[index] = { ...bookings[index], ...updates };
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify(bookings));
    return true;
  } catch {
    return false;
  }
}
