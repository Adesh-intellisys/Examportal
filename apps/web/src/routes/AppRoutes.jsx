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
}
