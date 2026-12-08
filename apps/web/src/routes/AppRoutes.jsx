import React from "react";
import { Link, Route, Routes } from "react-router-dom";
import HomePage from "../pages/HomePage.jsx";

function NotFound() {
  return <main style={{ padding: 32 }}><h1>Page not found</h1><Link to="/">Return home</Link></main>;
}

export default function AppRoutes() {
  return <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="*" element={<NotFound />} />
  </Routes>;
}
