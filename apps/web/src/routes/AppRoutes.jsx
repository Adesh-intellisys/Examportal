import { Route, Routes } from "react-router-dom";
import HomePage from "../pages/HomePage";
import Notifications from "../pages/student/notifications/Notifications";
import BookmarkPage from "../components/student/BookmarkButton";
import StudentNotification from "../components/student/Studentnotification";
import Login from "../pages/auth/Login";
import Signup from "../pages/auth/Signup";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/bookmarks/:resourceId?" element={<BookmarkPage />} />
      <Route path="/notifications/:notificationId" element={<Notifications />} />
      <Route path="/notifications" element={<StudentNotification />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  );
}