import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import MySchedule from "./MySchedule";
import ScheduleExam from "./ScheduleExam";

export default function ScheduleRoutes() {
  return (
    <Routes>
      <Route
        path="/student/schedule-exam"
        element={<ScheduleExam />}
      />
      <Route
        path="/student/schedule"
        element={<ScheduleExam />}
      />
      <Route
        path="/schedule-exam.html"
        element={<ScheduleExam />}
      />
      <Route
        path="/student/my-schedule"
        element={<MySchedule />}
      />
      <Route
        path="/my-schedule.html"
        element={<MySchedule />}
      />
      <Route
        path="*"
        element={<Navigate to="/student/my-schedule" replace />}
      />
    </Routes>
  );
}
