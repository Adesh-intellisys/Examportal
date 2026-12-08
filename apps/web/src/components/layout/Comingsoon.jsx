import React from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/Comingsoon.css";

/** Temporary page for sections you have not built yet. */
export default function ComingSoon({ icon = "🚀", title, description }) {
  const navigate = useNavigate();
  return (
    <div className="soon">
      <div className="soon-card">
        <span className="soon-icon">{icon}</span>
        <h2>{title}</h2>
        <p>{description || "This section is being built. Check back soon!"}</p>
        <button type="button" className="soon-btn" onClick={() => navigate("/student/dashboard")}>
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
}
