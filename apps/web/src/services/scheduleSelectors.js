import { getScheduledExamTimestamp } from "./scheduleService.js";

export const scheduleStatuses = [
  "All",
  "Scheduled",
  "Upcoming",
  "Rescheduled",
  "In Progress",
  "Completed",
  "Missed",
  "Canceled",
];

const canonicalStatus = (status) => status === "Cancelled" ? "Canceled" : status;

export function getBookingStatus(booking, now = Date.now()) {
  const persistedStatus = canonicalStatus(booking?.status);
  const attemptStatus = canonicalStatus(booking?.attemptStatus);
  const finalStatus = ["Completed", "Canceled", "Missed", "In Progress"].find(
    (status) => persistedStatus === status || attemptStatus === status
  );
  if (finalStatus) return finalStatus;

  const examAt = getScheduledExamTimestamp(booking);
  if (!Number.isFinite(examAt)) return persistedStatus || attemptStatus || "Scheduled";
  if (examAt + 30 * 60 * 1000 < now) return "Missed";
  if (persistedStatus === "Rescheduled" || (booking.rescheduleCount || 0) > 0) return "Rescheduled";
  if (persistedStatus === "Upcoming" || attemptStatus === "Upcoming") return "Upcoming";
  if (persistedStatus === "Scheduled" || attemptStatus === "Scheduled") return "Scheduled";

  return persistedStatus || attemptStatus || "Scheduled";
}

export function filterBookingsByStatus(enrichedBookings, selectedStatus) {
  if (selectedStatus === "All") return enrichedBookings;
  const status = canonicalStatus(selectedStatus);
  return enrichedBookings.filter((item) => canonicalStatus(item.status) === status);
}

export function countBookingsByStatus(enrichedBookings) {
  const counts = { All: enrichedBookings.length };
  scheduleStatuses.slice(1).forEach((status) => {
    counts[status] = enrichedBookings.filter(
      (item) => canonicalStatus(item.status) === status
    ).length;
  });
  return counts;
}
