<<<<<<< HEAD
=======
import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "../components/layout/AdminLayout.jsx";
import Exam from "../pages/admin/Exam.jsx";
import Subscription, { AllSubscriptions } from "../pages/admin/Subscription.jsx";
import NotificationsPage from "../components/admin/NotificationsPage.jsx";
import QuestionsPage from "../components/admin/QuestionsPage.jsx";
>>>>>>> 6312349fd13f7e909f08aa056185505c383355a1

import { Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "../components/layout/AdminLayout.jsx";
import Dashboard from "../components/admin/Dashboard.jsx";
import UsersManagement from "../components/admin/UsersManagement.jsx";
import Notifications from "../components/admin/NotificationsPage.jsx";
import Questions from "../components/admin/Questions.jsx";
import AdminLogin from "../pages/auth/AdminLogin";

function AppRoutes() {
  return (
    <Routes>

      {/* Default route */}
      <Route
        path="/"
        element={<Navigate to="/admin/dashboard" replace />}
      />

      {/* Admin Login */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Admin Layout */}
      <Route path="/admin" element={<AdminLayout />}>
<<<<<<< HEAD

        <Route
          index
          element={<Navigate to="dashboard" replace />}
        />

        <Route path="dashboard" element={<Dashboard />} />

        <Route path="users" element={<UsersManagement />} />

        <Route path="notifications" element={<Notifications />} />

        <Route path="questions" element={<Questions />} />

=======
        <Route index element={<Navigate to="exams" replace />} />
        <Route path="exams" element={<Exam />} />
        <Route path="subscriptions" element={<Subscription />} />
        <Route path="subscriptions/all" element={<AllSubscriptions />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="questions" element={<QuestionsPage />} />
>>>>>>> 6312349fd13f7e909f08aa056185505c383355a1
      </Route>

      {/* Invalid routes */}
      <Route
        path="*"
        element={<Navigate to="/admin/dashboard" replace />}
      />

    </Routes>
  );
}
<<<<<<< HEAD

export default AppRoutes;
=======
>>>>>>> 6312349fd13f7e909f08aa056185505c383355a1
