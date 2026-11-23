import { X } from "lucide-react";
import { formatPrice } from "./PlanCard.jsx";
import { PILL, StatusBadge, formatDate, initials } from "./SubscriptionTable.jsx";

export default function SubscriptionDetails({ sub, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="form-head">
          <h2 className="with-icon">
            <span className="avatar avatar--lg">{initials(sub.student)}</span>
            {sub.student}
          </h2>
          <button className="modal__close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="detail-list">
          <div className="detail-row"><span>Subscription ID</span><span>#SUB-{sub.id}</span></div>
          <div className="detail-row"><span>Email</span><span>{sub.email}</span></div>
          <div className="detail-row">
            <span>Plan</span>
            <span><span className={`pill pill--${PILL[sub.plan] || "purple"}`}>{sub.plan}</span></span>
          </div>
          <div className="detail-row">
            <span>Exam</span>
            <span><span className={`pill pill--${PILL[sub.exam] || "purple"}`}>{sub.exam}</span></span>
          </div>
          <div className="detail-row"><span>Amount</span><span>{formatPrice(sub.amount)}</span></div>
          <div className="detail-row"><span>Start Date</span><span>{formatDate(sub.startDate)}</span></div>
          <div className="detail-row"><span>Status</span><span><StatusBadge status={sub.status} /></span></div>
          
        </div>

        <div className="form-actions">
          <button className="btn btn--outline" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}