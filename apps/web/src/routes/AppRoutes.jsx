import React from "react";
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
}
