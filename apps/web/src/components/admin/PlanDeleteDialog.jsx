import { AlertTriangle } from "lucide-react";

export default function PlanDeleteDialog({ plan, students, onDeactivate, onDelete, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="warn-icon"><AlertTriangle size={26} /></div>
        <h2 className="warn-title">Delete “{plan.name}”?</h2>
        <p className="warn-text">
          <b>{students} active student{students === 1 ? "" : "s"}</b>{" "}
          {students === 1 ? "is" : "are"} on this plan. Deleting it can leave them without a plan.
        </p>
        {plan.active && (
          <p className="warn-text">
            Deactivating hides the plan from new students but keeps their access.
          </p>
        )}
        <div className="warn-actions">
          {plan.active && (
            <button className="btn btn--primary" onClick={onDeactivate}>Deactivate instead</button>
          )}
          <button className="btn btn--danger" onClick={onDelete}>Delete anyway</button>
          <button className="btn btn--outline" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}