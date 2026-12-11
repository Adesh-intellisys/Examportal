<<<<<<< HEAD
import React from "react";
import { Link, Route, Routes } from "react-router-dom";
import HomePage from "../pages/HomePage.jsx";
import QuestionsPage from "../components/admin/QuestionsPage.jsx";
import NotificationsPage from "../components/admin/NotificationsPage.jsx";
import MySchedule from "../pages/student/schedule/MySchedule.jsx";
import ScheduleExam from "../pages/student/schedule/ScheduleExam.jsx";
=======
import AdminOrdersPayments from "../components/admin/adminpayment.jsx";
>>>>>>> origin/shraddha

const pageByPath = {
  "/": "Payments",
  "/payments": "Payments",
  "/admin/payments": "Payments",
  "/admin/orders-payments": "Payments",
  "/admin/coupons": "Coupons",
};

export default function AppRoutes() {
<<<<<<< HEAD
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/admin/questions" element={<QuestionsPage />} />
      <Route path="/admin/notifications" element={<NotificationsPage />} />
      <Route path="/student/schedule-exam" element={<ScheduleExam />} />
      <Route path="/student/schedule" element={<ScheduleExam />} />
      <Route path="/schedule-exam.html" element={<ScheduleExam />} />
      <Route path="/student/my-schedule" element={<MySchedule />} />
      <Route path="/my-schedule.html" element={<MySchedule />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
=======
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const initialNav = pageByPath[path] ?? "Payments";

  return <AdminOrdersPayments initialNav={initialNav} />;
}
>>>>>>> origin/shraddha
