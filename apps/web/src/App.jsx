<<<<<<< HEAD
import React from "react";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
=======
﻿import React from "react";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
>>>>>>> main

export default function App() {
  return (
    <BrowserRouter>
<<<<<<< HEAD
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
=======
      <AppRoutes />
>>>>>>> main
    </BrowserRouter>
  );
}
