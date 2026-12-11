
import React from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";

import "../../styles/AdminLayout.css";

function AdminLayout() {
  return (
    <div className="admin-layout">

      <Sidebar />

      <div className="admin-main-content">

        <Header />

        <main className="admin-page-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default AdminLayout;
