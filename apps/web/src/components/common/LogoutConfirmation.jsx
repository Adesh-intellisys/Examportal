import React from "react";
import "../../styles/LogoutConfirmation.css";

export default function LogoutConfirmation({ open, onCancel, onConfirm }) {
  if (!open) return null;

  return (
    <div className="logout-dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onCancel();
    }}>
      <section
        className="logout-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-dialog-title"
        aria-describedby="logout-dialog-description"
      >
        <span className="logout-dialog-icon" aria-hidden="true">🚪</span>
        <h2 id="logout-dialog-title">Log out?</h2>
        <p id="logout-dialog-description">Are you sure you want to log out of your student account?</p>
        <div className="logout-dialog-actions">
          <button type="button" className="logout-cancel" onClick={onCancel}>Cancel</button>
          <button type="button" className="logout-confirm" onClick={onConfirm}>Logout</button>
        </div>
      </section>
    </div>
  );
}
