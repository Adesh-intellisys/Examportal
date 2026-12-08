import React from "react";
import { BrowserRouter } from "react-router-dom";
<<<<<<< Updated upstream
import AppRoutes from "./routes/AppRoutes.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
=======
import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";
>>>>>>> Stashed changes

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
<<<<<<< Updated upstream
}
=======
}
>>>>>>> Stashed changes
