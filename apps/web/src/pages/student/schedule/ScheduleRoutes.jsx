import React from "react";
import { Route, Routes } from "react-router-dom";
import StudentLayout from "../../../layouts/student/StudentLayout.jsx";
import MySchedule from "./MySchedule.jsx";
import ScheduleExam from "./ScheduleExam.jsx";

/** Reuse the shared student shell for the existing standalone schedule URLs. */
export default function ScheduleRoutes() {
  return (
    <Routes>
      <Route element={<StudentLayout />}>
        <Route path="/schedule-exam.html" element={<ScheduleExam />} />
        <Route path="/my-schedule.html" element={<MySchedule />} />
      </Route>
    </Routes>
  );
}
