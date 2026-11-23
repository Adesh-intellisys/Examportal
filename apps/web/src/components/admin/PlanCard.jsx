import {
  Calendar, Check, ClipboardList, Crown, Flame, Gem, Pencil, Power,
  Sparkles, Star, Trash2, Users,
} from "lucide-react";

const ICONS = { crown: Crown, star: Star, gem: Gem, calendar: Calendar };
const RIBBONS = {
  popular: { label: "Most Popular", Icon: Flame },
  value: { label: "Best Value", Icon: Sparkles },
};

// colour + icon are chosen by plan name; any other plan gets a colour from its id
const BY_NAME = {
  free:    { tone: "mint",  icon: "crown" },
  premium: { tone: "rose",  icon: "star" },
  pro:     { tone: "sky",   icon: "gem" },
  annual:  { tone: "peach", icon: "calendar" },
};
const CYCLE = ["mint", "rose", "sky", "peach"];

function look(plan) {
  const named = BY_NAME[plan.name.trim().toLowerCase()];
  if (named) return named;
  return { tone: CYCLE[Math.abs(Number(plan.id) || 0) % CYCLE.length], icon: plan.icon };
}

export const formatPrice = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
const limitText = (n) => (Number(n) > 0 ? Number(n) : "Unlimited");

export default function PlanCard({
  plan, index = 0, removing, students = 0, savings = 0, onEdit, onToggle, onDelete,
}) {
  const { tone, icon } = look(plan);
  const Icon = ICONS[icon] || Star;
  const ribbon = RIBBONS[plan.badge];

  return (
    <article
      className={`plan-card plan-card--${tone} ${ribbon ? "plan-card--badged" : ""} ${plan.active ? "" : "plan-card--off"} ${removing ? "plan-card--removing" : ""}`}
      style={{ "--i": index }}
    >
      {ribbon && (
        <span className={`plan-ribbon plan-ribbon--${plan.badge}`}>
          <ribbon.Icon size={11} /> {ribbon.label}
        </span>
      )}

      <span className={`plan-status ${plan.active ? "on" : "off"}`}>
        {plan.active ? "Active" : "Inactive"}
      </span>

      <div className="plan-card__top">
        <div className="plan-icon"><Icon size={22} /></div>
        <div className="plan-card__title">
          <h3>{plan.name}</h3>
          <p className="plan-price">
            {formatPrice(plan.price)}
            {plan.period && <span> /{plan.period}</span>}
          </p>
          <p className="plan-tagline">{plan.tagline}</p>
          {savings > 0 && <span className="save-chip">Save {savings}% vs monthly</span>}
        </div>
      </div>

      <div className="plan-students">
        <Users size={13} /> {students} active student{students === 1 ? "" : "s"}
      </div>

      <div className="plan-limits">
        <div className="plan-limit">
          <span><ClipboardList size={12} /> Mock tests</span>
          <b>{limitText(plan.mockTests)}</b>
        </div>
      </div>

      <ul className="plan-features">
        {plan.features.map((f) => (
          <li key={f}><Check size={14} /> {f}</li>
        ))}
      </ul>

      <div className="plan-exams-label">Applicable Exams</div>
      <div className="plan-exams">
        {plan.exams.map((e) => (
          <span key={e} className="pill pill--purple">{e}</span>
        ))}
      </div>

      <div className="plan-actions">
        <button className="btn btn--primary btn--sm" onClick={() => onEdit(plan)}>
          <Pencil size={13} /> Edit Plan
        </button>
        <button className="btn btn--outline btn--sm" onClick={() => onToggle(plan)}>
          <Power size={13} /> {plan.active ? "Deactivate" : "Activate"}
        </button>
        <button className="btn btn--danger btn--sm" onClick={() => onDelete(plan)}>
          <Trash2 size={13} /> Delete Plan
        </button>
      </div>
    </article>
  );
}