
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

        <Route
          index
          element={<Navigate to="dashboard" replace />}
        />

        <Route path="dashboard" element={<Dashboard />} />

        <Route path="users" element={<UsersManagement />} />

        <Route path="notifications" element={<Notifications />} />

        <Route path="questions" element={<Questions />} />

      </Route>

      {/* Invalid routes */}
      <Route
        path="*"
        element={<Navigate to="/admin/dashboard" replace />}
      />

    </Routes>
  );
}

export default AppRoutes;
