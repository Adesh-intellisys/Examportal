import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "../components/layout/AdminLayout.jsx";
import Exam from "../pages/admin/Exam.jsx";
import Subscription, { AllSubscriptions } from "../pages/admin/Subscription.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/exams" replace />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="exams" replace />} />
        <Route path="exams" element={<Exam />} />
        <Route path="subscriptions" element={<Subscription />} />
        <Route path="subscriptions/all" element={<AllSubscriptions />} />
      </Route>
    </Routes>
  );
}