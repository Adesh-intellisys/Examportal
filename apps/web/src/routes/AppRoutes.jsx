import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "../components/layout/AdminLayout.jsx";
import ExamsManagement from "../pages/admin/ExamsManagement.jsx";
import SubscriptionManagement from "../pages/admin/SubscriptionManagement.jsx";
import AllSubscriptions from "../pages/admin/AllSubscriptions.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/exams" replace />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="exams" replace />} />
        <Route path="exams" element={<ExamsManagement />} />
        <Route path="subscriptions" element={<SubscriptionManagement />} />
        <Route path="subscriptions/all" element={<AllSubscriptions />} />
      </Route>
    </Routes>
  );
}