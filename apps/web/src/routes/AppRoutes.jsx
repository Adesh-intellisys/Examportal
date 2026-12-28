
import React from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";

// Admin Pages
import QuestionsPage from "../components/admin/QuestionsPage.jsx";
import NotificationsPage from "../components/admin/NotificationsPage.jsx";

// Student Layout
import StudentLayout from "../layouts/student/StudentLayout";

// Student Pages
import Dashboard from "../pages/student/Dashboard";
import Profile from "../pages/student/exams/Profile.jsx";
import Results from "../pages/student/results/Results";
import Settings from "../pages/student/settings/Settings";
import ExamPage from "../pages/student/exams/ExamPage.jsx";
import MockTest from "../pages/student/mock-test/MockTest.jsx";
import MockTestInstructions from "../pages/student/mock-test/MockTestInstructions.jsx";
import StudentVerification from "../pages/student/mock-test/StudentVerification.jsx";
import StudentNotification from "../pages/student/notifications/Notifications.jsx";
import MySchedule from "../pages/student/schedule/MySchedule.jsx";
import ScheduleExam from "../pages/student/schedule/ScheduleExam.jsx";

// Common Components
import ComingSoon from "../components/layout/Comingsoon";

const placeholder = (icon, title, description) => (
  <ComingSoon
    icon={icon}
    title={title}
    description={description}
  />
);

const studentRoutes = [
  { path: "dashboard", element: <Dashboard /> },
  { path: "profile", element: <Profile /> },
  { path: "exams", element: <ExamPage /> },
  { path: "my-exams", element: <Navigate to="/student/exams" replace /> },

  { path: "exam-selection", element: <ExamPage /> },
  { path: "jee-main", element: placeholder("🏆", "JEE Main", "Your JEE Main preparation dashboard is coming soon.") },
  { path: "jee-advanced", element: placeholder("🎓", "JEE Advanced", "Your JEE Advanced preparation dashboard is coming soon.") },
  { path: "neet", element: placeholder("🩺", "NEET", "Your NEET preparation dashboard is coming soon.") },
  { path: "cet-pcm", element: placeholder("🏛️", "CET PCM", "Your CET PCM preparation dashboard is coming soon.") },
  { path: "cet-pcb", element: placeholder("🧪", "CET PCB", "Your CET PCB preparation dashboard is coming soon.") },
  { path: "fmge", element: placeholder("🩻", "FMGE", "Your FMGE preparation dashboard is coming soon.") },
{ path: "subject-tests", element: placeholder("📚", "Subject Tests", "Practise chapter-wise and subject-wise tests.") },

// Mock Test Flow
{ path: "mock-tests", element: <Navigate to="/student/my-schedule" replace /> },
{ path: "mock-tests/:bookingId/verify", element: <StudentVerification /> },
{ path: "mock-tests/:bookingId/instructions", element: <MockTestInstructions /> },
{ path: "mock-tests/:bookingId", element: <MockTest /> },
  { path: "practice", element: placeholder("❓", "Practice Questions", "Solve topic-wise questions and track your accuracy.") },
  { path: "online-exam", element: placeholder("💻", "Online Exam", "Take your scheduled exam online.") },
  { path: "history", element: placeholder("🕒", "History", "See all the tests you have attempted.") },

  { path: "schedule-exam", element: <ScheduleExam /> },
  { path: "my-schedule", element: <MySchedule /> },
  { path: "results", element: <Results /> },
  { path: "bookmarks/*", element: <Navigate to="/student/dashboard" replace /> },
  { path: "notifications", element: <StudentNotification /> },
  { path: "subscriptions", element: placeholder("👑", "Subscriptions", "Manage your study plan and subscription.") },
  { path: "offers", element: placeholder("🎁", "Offers", "Available study plan offers will appear here.") },
  { path: "checkout", element: placeholder("🛒", "Checkout", "Review your order before checkout.") },
  { path: "payment", element: placeholder("💳", "Payment", "Complete your plan payment securely.") },
  { path: "payment-success", element: placeholder("✅", "Payment Successful", "Your payment was completed successfully.") },
  { path: "payment-failure", element: placeholder("⚠️", "Payment Failed", "Please try your payment again.") },
  { path: "payment-history", element: placeholder("📜", "Payment History", "Your past payments will appear here.") },
  { path: "settings", element: <Settings /> },
];

function NotFound() {
  return (
    <main style={{ padding: 32 }}>
      <h1>Page not found</h1>
      <Link to="/">Return home</Link>
    </main>
  );
}

export default function AppRoutes() {
  return (
    <Routes>

      {/* Default entry and logout target */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Admin Routes */}
      <Route path="/admin/questions" element={<QuestionsPage />} />
      <Route path="/admin/notifications" element={<NotificationsPage />} />

      {/* Student Authentication */}
      <Route path="/login" element={placeholder("👋", "Welcome Back", "Sign-in will be available soon.")} />
      <Route path="/signup" element={placeholder("🎓", "Create Your Account", "Student registration will be available soon.")} />
      <Route path="/forgot-password" element={placeholder("🔐", "Reset Password", "Password recovery will be available soon.")} />
      <Route path="/reset-password" element={placeholder("🔑", "Set a New Password", "Password reset will be available soon.")} />

      {/* Student Layout */}
      <Route path="/student" element={<StudentLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />

        {studentRoutes.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={route.element}
          />
        ))}
      </Route>

      {/* Invalid Routes */}
      <Route path="*" element={<NotFound />} />

    </Routes>
  );
}
