import { Navigate, Route, Routes } from "react-router-dom";

import AdminLayout from "../components/layout/AdminLayout.jsx";
import AdminCoupons from "../components/admin/admincoupons.jsx";
import AdminOffers from "../components/admin/offers.jsx";
import Dashboard from "../components/admin/Dashboard.jsx";
import AdminOrdersPayments from "../components/admin/adminpayment.jsx";
import Exam from "../components/admin/Exam.jsx";
import Subscription, { AllSubscriptions } from "../components/admin/Subscription.jsx";
import AdminReports from "../components/admin/adminReports.jsx";
import AdminSettings from "../components/admin/adminSettings.jsx";
import Notifications from "../components/admin/NotificationsPage.jsx";
import Questions from "../components/admin/QuestionsPage.jsx";
import UsersManagement from "../components/admin/UsersManagement.jsx";
import AdminLogin from "../pages/auth/AdminLogin.jsx";
import Register from "../pages/auth/Register.jsx";


function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/register" element={<Register />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="users" element={<UsersManagement />} />
        <Route path="exams" element={<Exam />} />
        <Route path="questions" element={<Questions />} />
        <Route path="subscriptions" element={<Subscription />} />
        <Route path="subscriptions/all" element={<AllSubscriptions />} />
        <Route path="offer" element={<AdminOffers />} />
        <Route path="offers" element={<Navigate to="/admin/offer" replace />} />
        <Route path="orders" element={<AdminOrdersPayments initialNav="Payments" />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="settings/support" element={<AdminSettings initialTab="support" />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
  );
}

export default AppRoutes;
