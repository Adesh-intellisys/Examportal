const STORAGE_KEY = "scheduledExams";

/** Load scheduled exams from this browser's local storage. */
export function loadScheduledExams() {
  if (typeof window === "undefined") return [];

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];

  const bookings = JSON.parse(stored);
  if (!Array.isArray(bookings)) {
    throw new Error("Saved exam schedule has an invalid format.");
  }

  return bookings;
}

/** Save a new exam booking locally without contacting a backend. */
export function saveScheduledExam(booking) {
  if (!booking || typeof booking !== "object" || !booking.id) {
    return "The exam booking is invalid.";
  }

  try {
    const bookings = loadScheduledExams();
    if (bookings.some((item) => item.id === booking.id)) {
      return "This exam booking already exists.";
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([...bookings, booking])
    );
    return null;
  } catch (error) {
    return error?.message || "Unable to save your exam schedule in this browser.";
  }
}