import React from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import HomePage from "../pages/HomePage.jsx";
import QuestionsPage from "../components/admin/QuestionsPage.jsx";
import NotificationsPage from "../components/admin/NotificationsPage.jsx";
import Profile from "../components/student/Profile.jsx";
import ExamPage from "../components/student/ExamPage.jsx";

function NotFound() {
  return <main style={{ padding: 32 }}><h1>Page not found</h1><Link to="/">Return home</Link></main>;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/admin/questions" element={<QuestionsPage />} />
      <Route path="/admin/notifications" element={<NotificationsPage />} />
      <Route path="/student/profile" element={<Profile />} />
      <Route path="/student/exams" element={<ExamPage />} />
      <Route path="/student/my-exams" element={<Navigate to="/student/exams" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
