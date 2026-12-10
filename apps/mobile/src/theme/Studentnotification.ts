export type NotificationTone = "blue" | "green" | "orange" | "purple" | "cyan" | "gold" | "coupon" | "red";

export type StudentNotification = {
  id: number;
  icon: string;
  tone: NotificationTone;
  title: string;
  detail: string;
  body: string;
  category: string;
  time: string;
  unread: boolean;
  group: "TODAY" | "EARLIER";
};

export const initialNotifications: StudentNotification[] = [
  { id: 1, icon: "♟", tone: "blue", title: "NEET Exam Reminder", detail: "Your NEET mock exam is coming up. Review your schedule and get ready!", body: "Your NEET mock exam is coming up soon. Review your exam schedule, keep your admit details ready and revise the key chapters before you start.", category: "Exam reminder", time: "10 min ago", unread: true, group: "TODAY" },
  { id: 2, icon: "▦", tone: "green", title: "Exam Schedule Confirmed", detail: "Your JEE Main exam schedule has been confirmed.", body: "Your JEE Main exam schedule has been confirmed. You can view the date, time and duration from the Schedule Exam section.", category: "Schedule update", time: "1 hour ago", unread: true, group: "TODAY" },
  { id: 3, icon: "▱", tone: "orange", title: "CET Result Published", detail: "Your examination result is now available to view.", body: "Your CET examination result is now available. Open My Results to see your score, rank and detailed performance report.", category: "Result", time: "3 hours ago", unread: true, group: "TODAY" },
  { id: 4, icon: "▱", tone: "purple", title: "Subscription Activated", detail: "Your Premium plan is now active.", body: "Your Premium plan is now active. You can access all mock tests, practice papers and analytics from your dashboard.", category: "Subscription", time: "5 hours ago", unread: false, group: "TODAY" },
  { id: 5, icon: "▤", tone: "cyan", title: "Payment Successful", detail: "Your subscription payment has been verified successfully.", body: "Your subscription payment has been verified successfully. A receipt is available in the Subscriptions section.", category: "Payment", time: "Yesterday", unread: false, group: "TODAY" },
  { id: 6, icon: "⌑", tone: "gold", title: "New Exam Announcement", detail: "A new JEE mock test is now available.", body: "A new JEE mock test is now available. Schedule it from My Exams whenever you are ready.", category: "Announcement", time: "Oct 17", unread: false, group: "EARLIER" },
  { id: 7, icon: "✉", tone: "coupon", title: "Coupon Available", detail: "A discount coupon is available for your account.", body: "A discount coupon is available for your account. Apply it at checkout on your next subscription purchase.", category: "Coupon", time: "Oct 18", unread: false, group: "EARLIER" },
  { id: 8, icon: "✉", tone: "red", title: "System Announcement", detail: "Read the latest update from the ExamPrep team.", body: "The ExamPrep team has released a platform update with performance improvements and small bug fixes.", category: "System", time: "Oct 5", unread: false, group: "EARLIER" },
];