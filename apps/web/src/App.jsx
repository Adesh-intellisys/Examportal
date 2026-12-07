<<<<<<< Updated upstream
import React from "react";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
=======
import React, { useEffect, useState } from "react";
import AdminReports from "./pages/admin/AdminReports";
import AdminSettings from "./pages/admin/AdminSettings";
import Welcome from "./pages/Welcome";
import AIStudyCoach from "./pages/student/AIStudyCoach";

function getExamFromHash(hash) {
  const queryIndex = hash.indexOf("?");
  if (queryIndex === -1) return "JEE Main & Advanced";
  const params = new URLSearchParams(hash.slice(queryIndex + 1));
  return params.get("exam") || "JEE Main & Advanced";
}

export default function App() {
  const [route, setRoute] = useState(window.location.hash);
  // Always show the welcome screen at the start of a browser session. Routes
  // become active only after the visitor chooses an action on that screen.
  const [hasEnteredSite, setHasEnteredSite] = useState(false);

  useEffect(() => {
    const update = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  const openCoach = (exam = "JEE Main & Advanced") => {
    setHasEnteredSite(true);
    const mapped = exam === "Other Exams" ? "FMGE" : exam;
    window.location.hash = `/ai-coach?exam=${encodeURIComponent(mapped)}`;
  };

  if (hasEnteredSite && route.includes("/admin/settings")) return <AdminSettings />;
  if (hasEnteredSite && route.includes("/admin")) return <AdminReports />;
  if (hasEnteredSite && route.includes("/ai-coach")) {
    return (
      <AIStudyCoach
        initialExam={getExamFromHash(route)}
        onBackHome={() => {
          window.location.hash = "/";
        }}
      />
    );
  }

  return (
    <Welcome
      onGetStarted={() => openCoach()}
      onOpenCoach={() => openCoach()}
      onSelectExam={(examTitle) => openCoach(examTitle)}
      onLogin={() => {
        setHasEnteredSite(true);
        window.location.hash = "/admin";
      }}
      onSignUp={() => openCoach()}
    />
>>>>>>> Stashed changes
  );
}
