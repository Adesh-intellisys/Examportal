<<<<<<< HEAD
import React from "react";
import { Link, Route, Routes } from "react-router-dom";
import HomePage from "../pages/HomePage.jsx";
import QuestionsPage from "../components/admin/QuestionsPage.jsx";
import NotificationsPage from "../components/admin/NotificationsPage.jsx";

function NotFound() {
  return <main style={{ padding: 32 }}><h1>Page not found</h1><Link to="/">Return home</Link></main>;
}

export default function AppRoutes() {
  return <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/admin/questions" element={<QuestionsPage />} />
    <Route path="/admin/notifications" element={<NotificationsPage />} />
    <Route path="*" element={<NotFound />} />
  </Routes>;
=======
﻿import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import MySchedule from "../pages/student/schedule/MySchedule";
import ScheduleExam from "../pages/student/schedule/ScheduleExam";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/my-schedule.html" replace />} />
      <Route path="/student/schedule-exam" element={<ScheduleExam />} />
      <Route path="/student/schedule" element={<ScheduleExam />} />
      <Route path="/schedule-exam.html" element={<ScheduleExam />} />
      <Route path="/student/my-schedule" element={<MySchedule />} />
      <Route path="/my-schedule.html" element={<MySchedule />} />
      <Route path="*" element={<Navigate to="/my-schedule.html" replace />} />
    </Routes>
  );
>>>>>>> main
}
