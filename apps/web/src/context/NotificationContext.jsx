import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuthContext } from "./AuthContext";

const NotificationContext = createContext(null);

// Restored from the original student notifications page. Its original read
// state was three unread records and five read records.
const initialNotifications = [
  { id: "1", category: "Exam Reminder", title: "NEET Exam Reminder", text: "Your NEET mock exam is coming up. Review your schedule and get ready!", time: "10 min ago", path: "/student/mock-tests", read: false },
  { id: "2", category: "Schedule Update", title: "Exam Schedule Confirmed", text: "Your JEE Main exam schedule has been confirmed.", time: "1 hour ago", path: "/student/my-schedule", read: false },
  { id: "3", category: "Result", title: "CET Result Published", text: "Your examination result is now available to view.", time: "3 hours ago", path: "/student/results", read: false },
  { id: "4", category: "Subscription", title: "Subscription Activated", text: "Your Premium plan is now active.", time: "5 hours ago", path: "/student/subscriptions", read: true },
  { id: "5", category: "Payment", title: "Payment Successful", text: "Your subscription payment has been verified successfully.", time: "Yesterday", path: "/student/payment-history", read: true },
  { id: "6", category: "Announcement", title: "New Exam Announcement", text: "A new JEE mock test is now available.", time: "Oct 17", path: "/student/mock-tests", read: true },
  { id: "7", category: "General Updates", title: "Coupon Available", text: "A discount coupon is available for your account.", time: "Oct 18", path: "/student/offers", read: true },
  { id: "8", category: "General Updates", title: "System Announcement", text: "Read the latest update from the ExamPrep team.", time: "Oct 5", path: "/student/dashboard", read: true },
];

function loadReadIds(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function NotificationProvider({ children }) {
  const { user } = useAuthContext();
  const storageKey = `examhub-notifications-read:${user?.id || user?.email || user?.name || "student"}`;
  const [readIds, setReadIds] = useState(() => loadReadIds(storageKey));

  useEffect(() => setReadIds(loadReadIds(storageKey)), [storageKey]);

  const persist = useCallback((next) => {
    setReadIds(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* storage may be unavailable */ }
  }, [storageKey]);

  const notifications = useMemo(
    () => initialNotifications.map((item) => ({ ...item, read: item.read || readIds.includes(item.id) })),
    [readIds],
  );
  const markRead = useCallback((id) => {
    if (!readIds.includes(id)) persist([...readIds, id]);
  }, [persist, readIds]);
  const markAllRead = useCallback(() => persist(notifications.map((item) => item.id)), [notifications, persist]);
  const unreadCount = notifications.filter((item) => !item.read).length;
  const value = useMemo(() => ({ notifications, unreadCount, markRead, markAllRead }), [notifications, unreadCount, markRead, markAllRead]);

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotifications must be used within NotificationProvider");
  return context;
}
