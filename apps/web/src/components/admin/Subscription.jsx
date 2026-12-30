/* =====================================================
   SUBSCRIPTION PAGES (web): everything in one file
   1. helpers          2. plan card + form + delete dialog
   3. subscriptions table, row menu, details
   4. Subscription Management page (default export)
   5. All Subscriptions page (named export: AllSubscriptions)
   ===================================================== */
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  AlertTriangle, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BadgeCheck, Ban, Calendar, Check,
  ChevronsUpDown, ClipboardList, Crown, EllipsisVertical, Eye, Flame, Gem, Layers, Pencil, Power,
  RotateCcw, Search, Settings, ShieldCheck, Sparkles, Star, Trash2, Users, Wallet, X,
} from "lucide-react";
import "../../styles/admin-subscriptions.css";

const ALL_EXAMS = ["JEE", "NEET", "CET", "FMGE"];
const readStored = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const getPlans = async () => readStored("examportal_admin_plans", []);
const savePlan = async (plan) => {
  const list = readStored("examportal_admin_plans", []);
  const saved = { ...plan, id: plan.id || Date.now() };
  localStorage.setItem("examportal_admin_plans", JSON.stringify(plan.id ? list.map((item) => item.id === plan.id ? saved : item) : [...list, saved]));
  return saved;
};
const setPlanActive = async (id, active) => {
  const list = readStored("examportal_admin_plans", []);
  localStorage.setItem("examportal_admin_plans", JSON.stringify(list.map((item) => item.id === id ? { ...item, active } : item)));
};
const deletePlan = async (id) => {
  const list = readStored("examportal_admin_plans", []);
  localStorage.setItem("examportal_admin_plans", JSON.stringify(list.filter((item) => item.id !== id)));
};
const restorePlan = async (plan, index) => {
  const list = readStored("examportal_admin_plans", []);
  list.splice(index, 0, plan);
  localStorage.setItem("examportal_admin_plans", JSON.stringify(list));
};
const RECENT_SUBSCRIPTION_SAMPLES = [
  { id: "demo-sub-annual-001", student: "Priya Varma", plan: "Annual", exam: "CET", amount: 3999, startDate: "2026-10-30", status: "Active" },
  { id: "demo-sub-pro-002", student: "Riya Singh", plan: "Pro", exam: "NEET", amount: 1499, startDate: "2026-10-24", status: "Active" },
  { id: "demo-sub-premium-003", student: "Rohit Sharma", plan: "Premium", exam: "JEE", amount: 499, startDate: "2026-10-20", status: "Active" },
];

const getSubscriptions = async () => {
  const key = "examportal_admin_subscriptions";
  const stored = localStorage.getItem(key);
  const list = stored === null ? [] : readStored(key, []);

  if (Array.isArray(list) && list.length > 0) return list;

  // Show the reference rows when the browser has no subscriptions yet.
  localStorage.setItem(key, JSON.stringify(RECENT_SUBSCRIPTION_SAMPLES));
  return RECENT_SUBSCRIPTION_SAMPLES;
};
const updateSubscriptionStatuses = async (changes) => {
  const updates = new Map(changes.map(({ id, status }) => [id, status]));
  const list = readStored("examportal_admin_subscriptions", []);
  localStorage.setItem("examportal_admin_subscriptions", JSON.stringify(list.map((item) => updates.has(item.id) ? { ...item, status: updates.get(item.id) } : item)));
};
const getFreeExamPolicy = async () => readStored("examportal_free_exam_policy", "1");
const saveFreeExamPolicy = async (value) => localStorage.setItem("examportal_free_exam_policy", JSON.stringify(value));

/* ---------------------------------------------------
   1. HELPERS
   --------------------------------------------------- */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const StatsCard = ({ icon: Icon, tone, label, value }) => <div className={`panel admin-stat-card tone-${tone}`}><span className="admin-stat-icon">{Icon && <Icon size={19} />}</span><span className="admin-stat-copy"><small>{label}</small><strong>{value}</strong></span></div>;
const StatSkeletons = () => <div className="stats-grid">{[0, 1, 2, 3].map((i) => <div className="panel" key={i} style={{ height: 92, background: "#f3f6fb" }} />)}</div>;
const PlanSkeletons = () => <div className="plans-grid">{[0, 1, 2].map((i) => <div className="panel" key={i} style={{ height: 210, background: "#f3f6fb" }} />)}</div>;
const TableSkeleton = ({ rows = 4 }) => <div>{Array.from({ length: rows }, (_, i) => <div key={i} style={{ height: 52, borderBottom: "1px solid #edf0f5" }} />)}</div>;
const formatPrice = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const formatDate = (iso) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
};

const initials = (name) =>
  name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

const PILL = {
  JEE: "purple", NEET: "green", CET: "orange", FMGE: "blue",
  Free: "green", Premium: "purple", Pro: "blue", Annual: "orange",
};

function StatusBadge({ status }) {
  const cls =
    status === "Active" ? "badge--active" : status === "Expired" ? "badge--expired" : "badge--inactive";
  return <span className={`badge ${cls}`}>{status}</span>;
}

/* ---------------------------------------------------
   2. PLAN CARD, PLAN FORM, DELETE DIALOG
   --------------------------------------------------- */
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

const limitText = (n) => (Number(n) > 0 ? Number(n) : "Unlimited");

function PlanCard({ plan, index = 0, removing, students = 0, savings = 0, onEdit, onToggle, onDelete }) {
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

const BADGES = [
  { key: "", label: "None" },
  { key: "popular", label: "Most Popular" },
  { key: "value", label: "Best Value" },
];

function PlanForm({ plan, onSave, onClose, saving }) {
  const isNew = !plan.id;
  const [form, setForm] = useState({
    ...plan,
    price: String(plan.price),
    mockTests: String(plan.mockTests ?? 0),
    maxExams: String(plan.maxExams ?? 0), // kept in the data, not shown in the form
    badge: plan.badge ?? "",
    featuresText: plan.features.join("\n"),
  });
  const [error, setError] = useState("");

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const toggleExam = (name) =>
    set({
      exams: form.exams.includes(name)
        ? form.exams.filter((e) => e !== name)
        : [...form.exams, name],
    });

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Please enter the plan name.");
    const price = Number(form.price);
    if (form.price === "" || Number.isNaN(price) || price < 0)
      return setError("Please enter a valid price (0 or more).");
    const mockTests = Number(form.mockTests || 0);
    const maxExams = Number(form.maxExams || 0);
    if (!Number.isInteger(mockTests) || mockTests < 0)
      return setError("Mock tests must be a whole number, 0 or more (0 = unlimited).");
    if (form.exams.length === 0) return setError("Select at least one applicable exam.");

    const { featuresText, ...rest } = form;
    onSave({
      ...rest,
      name: form.name.trim(),
      price,
      mockTests,
      maxExams,
      tagline: form.tagline.trim(),
      features: featuresText.split("\n").map((l) => l.trim()).filter(Boolean),
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal--plan" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={submit} noValidate>
          <div className="form-head">
            <h2>{isNew ? "Add New Plan" : `Edit ${plan.name}`}</h2>
            <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>

          <div className="plan-form__body">
          <label className="form-label" htmlFor="planName">Plan Name <span aria-hidden="true">*</span></label>
          <input
            id="planName" className="text-input" autoComplete="off"
            placeholder="Enter plan name (e.g. Premium)" required
            value={form.name} onChange={(e) => set({ name: e.target.value })}
          />

          <div className="two-cols">
            <div>
              <label className="form-label" htmlFor="planPrice">Price (₹)</label>
              <input
                id="planPrice" className="text-input" type="number" min="0"
                value={form.price} onChange={(e) => set({ price: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label" htmlFor="planPeriod">Billing</label>
              <select
                id="planPeriod" className="text-input"
                value={form.period} onChange={(e) => set({ period: e.target.value })}
              >
                <option value="">One time / Free</option>
                <option value="month">Per month</option>
                <option value="year">Per year</option>
              </select>
            </div>
          </div>

          <label className="form-label" htmlFor="planTagline">Short description</label>
          <input
            id="planTagline" className="text-input" autoComplete="off"
            value={form.tagline} onChange={(e) => set({ tagline: e.target.value })}
          />

          <label className="form-label" htmlFor="planMock">Mock tests (0 = unlimited)</label>
          <input
            id="planMock" className="text-input" type="number" min="0"
            value={form.mockTests} onChange={(e) => set({ mockTests: e.target.value })}
          />

          <span className="form-label" style={{ marginTop: 18 }}>Badge</span>
          <div className="chip-row">
            {BADGES.map((b) => (
              <button
                type="button" key={b.label}
                className={`chip ${form.badge === b.key ? "selected" : ""}`}
                onClick={() => set({ badge: b.key })}
              >
                {form.badge === b.key && <Check size={14} />} {b.label}
              </button>
            ))}
          </div>

          <label className="form-label" htmlFor="planFeatures">Features (one per line)</label>
          <textarea
            id="planFeatures" className="text-input text-area" rows={4}
            value={form.featuresText} onChange={(e) => set({ featuresText: e.target.value })}
          />

          <span className="form-label" style={{ marginTop: 18 }}>Applicable Exams</span>
          <div className="chip-row">
            {ALL_EXAMS.map((name) => {
              const on = form.exams.includes(name);
              return (
                <button
                  type="button" key={name}
                  className={`chip ${on ? "selected" : ""}`}
                  onClick={() => toggleExam(name)}
                >
                  {on && <Check size={14} />} {name}
                </button>
              );
            })}
          </div>

          <label className="toggle" style={{ marginTop: 18 }}>
            <input
              type="checkbox" checked={form.active}
              onChange={(e) => set({ active: e.target.checked })}
            />
            <span className="toggle__track" />
            <span>Active</span>
          </label>

          {error && <p className="form-error">{error}</p>}
          </div>

          <div className="form-actions plan-form__actions">
            <button type="button" className="btn btn--outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? "Saving..." : "Save Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PlanDeleteDialog({ plan, students, onDeactivate, onDelete, onClose }) {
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

/* ---------------------------------------------------
   3. SUBSCRIPTIONS: ROW MENU, DETAILS, TABLE
   --------------------------------------------------- */
// the ⋮ menu is drawn on top of the page, so the scrolling table can't cut it off
function SubscriptionRowMenu({ sub, onView, onStatus }) {
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const outside = (e) => {
      if (btnRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
      close();
    };
    document.addEventListener("mousedown", outside);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", outside);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [pos]);

  const toggle = () => {
    if (pos) return setPos(null);
    const r = btnRef.current.getBoundingClientRect();
    setPos({ top: r.bottom + 6, right: Math.max(8, window.innerWidth - r.right) });
  };

  const run = (fn) => () => {
    setPos(null);
    fn();
  };

  return (
    <>
      <button ref={btnRef} className="menu-btn" onClick={toggle} aria-label="Row actions">
        <EllipsisVertical size={16} />
      </button>

      {pos &&
        createPortal(
          <div ref={menuRef} className="row-menu" style={{ top: pos.top, right: pos.right }}>
            <button onClick={run(() => onView(sub))}>
              <Eye size={15} /> View details
            </button>
            {sub.status === "Active" ? (
              <button className="danger" onClick={run(() => onStatus(sub, "Cancelled"))}>
                <Ban size={15} /> Cancel subscription
              </button>
            ) : (
              <button onClick={run(() => onStatus(sub, "Active"))}>
                <RotateCcw size={15} /> Reactivate
              </button>
            )}
          </div>,
          document.body
        )}
    </>
  );
}

function SubscriptionDetails({ sub, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal subscription-details-modal" onClick={(e) => e.stopPropagation()}>
        <div className="form-head subscription-details-head">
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

        <div className="form-actions subscription-details-actions">
          <button className="btn btn--outline" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

const COLUMNS = [
  { key: "student", label: "Student" },
  { key: "plan", label: "Plan" },
  { key: "exam", label: "Exam" },
  { key: "amount", label: "Amount" },
  { key: "startDate", label: "Start Date" },
  { key: "status", label: "Status" },
];

// sort and selection props are optional: the dashboard table uses neither
function SubscriptionTable({
  subs, onView, onStatus, emptyText = "No subscriptions found.",
  sort, onSort,
  selectable, selected, onToggle, onToggleAll,
}) {
  const allSelected = selectable && subs.length > 0 && subs.every((s) => selected.has(s.id));
  const someSelected = selectable && subs.some((s) => selected.has(s.id));

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {selectable && (
              <th className="check-col">
                <input
                  type="checkbox"
                  aria-label="Select all on this page"
                  checked={!!allSelected}
                  ref={(el) => { if (el) el.indeterminate = !!someSelected && !allSelected; }}
                  onChange={(e) => onToggleAll(e.target.checked)}
                />
              </th>
            )}
            {COLUMNS.map((c) => {
              const active = sort?.key === c.key;
              const Icon = !active ? ChevronsUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
              return (
                <th
                  key={c.key}
                  aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
                >
                  {onSort ? (
                    <button
                      type="button"
                      className={`th-sort ${active ? "active" : ""}`}
                      onClick={() => onSort(c.key)}
                    >
                      {c.label} <Icon size={13} />
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              );
            })}
            <th className="action-col">Action</th>
          </tr>
        </thead>
        <tbody>
          {subs.length === 0 ? (
            <tr>
              <td colSpan={selectable ? 8 : 7} className="empty-cell">{emptyText}</td>
            </tr>
          ) : (
            subs.map((s) => (
              <tr key={s.id} className={selectable && selected.has(s.id) ? "row--selected" : ""}>
                {selectable && (
                  <td className="check-col">
                    <input
                      type="checkbox"
                      aria-label={`Select ${s.student}`}
                      checked={selected.has(s.id)}
                      onChange={() => onToggle(s.id)}
                    />
                  </td>
                )}
                <td>
                  <div className="student">
                    <span className="avatar">{initials(s.student)}</span>
                    {s.student}
                  </div>
                </td>
                <td><span className={`pill pill--${PILL[s.plan] || "purple"}`}>{s.plan}</span></td>
                <td><span className={`pill pill--${PILL[s.exam] || "purple"}`}>{s.exam}</span></td>
                <td>{formatPrice(s.amount)}</td>
                <td>{formatDate(s.startDate)}</td>
                <td><StatusBadge status={s.status} /></td>
                <td><SubscriptionRowMenu sub={s} onView={onView} onStatus={onStatus} /></td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------------------------------------------
   4. SUBSCRIPTION MANAGEMENT PAGE (default export)
   --------------------------------------------------- */
const blankPlan = () => ({
  id: null, name: "", icon: "star", price: 0, period: "month",
  tagline: "", features: [], exams: [...ALL_EXAMS], active: true,
  badge: "", mockTests: 0, maxExams: 0,
});

export { PlanForm, blankPlan };

export default function Subscription() {
  const toast = (message, options = {}) => window.alert(message);
  const [plans, setPlans] = useState([]);
  const [subs, setSubs] = useState([]);
  const [policy, setPolicy] = useState("1");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);           // a plan object, or null
  const [details, setDetails] = useState(null);           // a subscription, or null
  const [deleteTarget, setDeleteTarget] = useState(null); // plan with students, or null
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  // the short wait lets the loading skeletons show; remove it once data comes from the API
  useEffect(() => {
    (async () => {
      const [p, s, n] = await Promise.all([getPlans(), getSubscriptions(), getFreeExamPolicy(), sleep(500)]);
      setPlans(p);
      setSubs(s);
      setPolicy(String(n));
      setLoading(false);
    })();
  }, []);

  const reloadPlans = async () => setPlans(await getPlans());
  const reloadSubs = async () => setSubs(await getSubscriptions());

  const activeStudents = (planName) =>
    subs.filter((s) => s.status === "Active" && s.plan === planName).length;

  // "Save 33% vs monthly" for yearly plans, compared with the cheapest paid monthly plan
  const cheapestMonthly = Math.min(
    ...plans.filter((p) => p.period === "month" && p.price > 0).map((p) => p.price),
    Infinity
  );
  const savingsFor = (p) =>
    p.period === "year" && Number.isFinite(cheapestMonthly)
      ? Math.max(0, Math.round((1 - p.price / (cheapestMonthly * 12)) * 100))
      : 0;

  /* ---- plans ---- */
  const handleSave = async (plan) => {
    const isNew = !plan.id;
    setSaving(true);
    await savePlan(plan);
    await reloadPlans();
    setSaving(false);
    setEditing(null);
    toast(isNew ? `"${plan.name}" plan created` : `"${plan.name}" plan updated`);
  };

  const handleToggle = async (plan) => {
    await setPlanActive(plan.id, !plan.active);
    await reloadPlans();
    if (plan.active) {
      toast(`"${plan.name}" deactivated`, {
        actionLabel: "Undo",
        onAction: async () => {
          await setPlanActive(plan.id, true);
          await reloadPlans();
        },
      });
    } else {
      toast(`"${plan.name}" activated`);
    }
  };

  const performDelete = async (plan) => {
    setDeleteTarget(null);
    const index = plans.findIndex((p) => p.id === plan.id);
    setRemovingId(plan.id);
    await sleep(320); // lets the card shrink away first
    await deletePlan(plan.id);
    await reloadPlans();
    setRemovingId(null);
    toast(`"${plan.name}" deleted`, {
      actionLabel: "Undo",
      onAction: async () => {
        await restorePlan(plan, index);
        await reloadPlans();
        toast(`"${plan.name}" restored`, { type: "info" });
      },
    });
  };

  // plans with active students get a warning dialog first
  const requestDelete = (plan) =>
    activeStudents(plan.name) > 0 ? setDeleteTarget(plan) : performDelete(plan);

  /* ---- subscriptions ---- */
  const changeStatus = async (sub, status) => {
    const previous = sub.status;
    await updateSubscriptionStatuses([{ id: sub.id, status }]);
    await reloadSubs();
    toast(`${sub.student}'s subscription ${status === "Cancelled" ? "cancelled" : "reactivated"}`, {
      actionLabel: "Undo",
      onAction: async () => {
        await updateSubscriptionStatuses([{ id: sub.id, status: previous }]);
        await reloadSubs();
      },
    });
  };

  /* ---- policy ---- */
  const handlePolicy = async () => {
    const n = Number(policy);
    if (policy === "" || Number.isNaN(n) || n < 0) {
      toast("Enter a free exam count of 0 or more.", { type: "error" });
      return;
    }
    await saveFreeExamPolicy(n);
    toast("Free exam policy updated");
  };

  const activePlans = plans.filter((p) => p.active).length;
  const recent = [...subs].sort((a, b) => b.startDate.localeCompare(a.startDate)).slice(0, 3);

  return (
    <div className="subscription-page-root">
      <div className="page-header page-header--banner">
        <div>
          <h1>Subscription Management</h1>
          <p>Manage Plans, Pricing and student access</p>
        </div>
      </div>

      {/* stats */}
      {loading ? (
        <StatSkeletons />
      ) : (
        <div className="stats-grid">
          <StatsCard icon={Layers} tone="purple" label="Total Plans" value={plans.length} />
          <StatsCard icon={Users} tone="mint" label="Total Subscribers" value="1,249" />
          <StatsCard icon={Wallet} tone="peach" label="Monthly Revenue" value="₹4,85,000" />
          <StatsCard icon={BadgeCheck} tone="sky" label="Active Plans" value={activePlans} />
        </div>
      )}

      {/* plans */}
      <section className="panel section-panel">
        <div className="section-head">
          <h2>Subscription Plans</h2>
          <button className="btn btn--primary btn--sm" onClick={() => setEditing(blankPlan())}>
            + Add New plan
          </button>
        </div>

        {loading ? (
          <PlanSkeletons />
        ) : plans.length === 0 ? (
          <p className="empty-note">No plans yet. Click "+ Add New plan" to create one.</p>
        ) : (
          <div className="plans-grid">
            {plans.map((plan, i) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                index={Math.min(i, 4)}
                removing={removingId === plan.id}
                students={activeStudents(plan.name)}
                savings={savingsFor(plan)}
                onEdit={setEditing}
                onToggle={handleToggle}
                onDelete={requestDelete}
              />
            ))}
          </div>
        )}
      </section>

      {/* recent subscriptions + free exam policy */}
      <div className="bottom-grid">
        <section className="panel section-panel recent-subscriptions-panel">
          <div className="section-head">
            <h2>Recent Subscriptions</h2>
            <Link to="/admin/subscriptions/all" className="link-btn link-btn--arrow">
              View All <ArrowRight size={15} />
            </Link>
          </div>
          {loading ? (
            <TableSkeleton rows={3} />
          ) : (
            <SubscriptionTable subs={recent} onView={setDetails} onStatus={changeStatus} />
          )}
        </section>

        <section className="panel section-panel policy-panel">
          <div className="section-head">
            <h2 className="with-icon"><ShieldCheck size={18} /> Free Exam Policy</h2>
          </div>
          <label className="form-label" htmlFor="policy">Free exams allowed per student</label>
          <input
            id="policy" className="text-input policy-input" type="number" min="0"
            value={policy} onChange={(e) => setPolicy(e.target.value)}
          />
          <p className="policy-note">
            Students can access {policy || 0} free exam before subscribing to a plan.
          </p>
          <button className="btn btn--outline btn--block" onClick={handlePolicy}>
            <Settings size={15} /> Manage Policy
          </button>
        </section>
      </div>

      {editing && (
        <PlanForm
          key={editing.id || "new"}
          plan={editing}
          saving={saving}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}

      {deleteTarget && (
        <PlanDeleteDialog
          plan={deleteTarget}
          students={activeStudents(deleteTarget.name)}
          onClose={() => setDeleteTarget(null)}
          onDeactivate={async () => {
            const plan = deleteTarget;
            setDeleteTarget(null);
            await handleToggle(plan);
          }}
          onDelete={() => performDelete(deleteTarget)}
        />
      )}

      {details && <SubscriptionDetails sub={details} onClose={() => setDetails(null)} />}
    </div>
  );
}

/* ---------------------------------------------------
   5. ALL SUBSCRIPTIONS PAGE (named export)
   --------------------------------------------------- */
const PAGE_SIZE = 8;
const TABS = ["All", "Active", "Cancelled", "Expired"];
const DEFAULT_SORT = { key: "startDate", dir: "desc" };

const COMPARE = {
  student: (a, b) => a.student.localeCompare(b.student),
  plan: (a, b) => a.plan.localeCompare(b.plan),
  exam: (a, b) => a.exam.localeCompare(b.exam),
  status: (a, b) => a.status.localeCompare(b.status),
  amount: (a, b) => a.amount - b.amount,
  startDate: (a, b) => a.startDate.localeCompare(b.startDate),
};

export function AllSubscriptions() {
  const toast = (message, options = {}) => window.alert(message);
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [plan, setPlan] = useState("All");
  const [exam, setExam] = useState("All");
  const [tab, setTab] = useState("All");
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [page, setPage] = useState(1);
  const [details, setDetails] = useState(null);
  const [selected, setSelected] = useState(() => new Set());

  // the short wait lets the loading skeleton show; remove it once data comes from the API
  useEffect(() => {
    Promise.all([getSubscriptions(), sleep(500)]).then(([list]) => {
      setSubs(list);
      setLoading(false);
    });
  }, []);

  const reload = async () => setSubs(await getSubscriptions());

  // back to page 1 and no selection whenever the view changes
  useEffect(() => setPage(1), [query, plan, exam, tab, sort]);
  useEffect(() => setSelected(new Set()), [query, plan, exam, tab, sort, page]);

  const planNames = useMemo(() => [...new Set(subs.map((s) => s.plan))], [subs]);

  const counts = useMemo(() => {
    const c = { All: subs.length, Active: 0, Cancelled: 0, Expired: 0 };
    subs.forEach((s) => { c[s.status] = (c[s.status] || 0) + 1; });
    return c;
  }, [subs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = subs.filter(
      (s) =>
        (tab === "All" || s.status === tab) &&
        (plan === "All" || s.plan === plan) &&
        (exam === "All" || s.exam === exam) &&
        (!q || s.student.toLowerCase().includes(q))
    );
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => COMPARE[sort.key](a, b) * dir);
  }, [subs, query, plan, exam, tab, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const filtersOn =
    !!query || plan !== "All" || exam !== "All" || tab !== "All" ||
    sort.key !== DEFAULT_SORT.key || sort.dir !== DEFAULT_SORT.dir;

  const clearFilters = () => {
    setQuery(""); setPlan("All"); setExam("All"); setTab("All"); setSort(DEFAULT_SORT);
  };

  // clicking a header sorts by it; clicking again flips the direction
  const handleSort = (key) =>
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === "asc" ? "desc" : "asc" }
        : { key, dir: key === "amount" || key === "startDate" ? "desc" : "asc" }
    );

  /* ---- selection (bulk actions) ---- */
  const toggleOne = (id) =>
    setSelected((s) => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  const toggleAll = (checked) => setSelected(checked ? new Set(rows.map((r) => r.id)) : new Set());

  const picked = subs.filter((s) => selected.has(s.id));
  const cancellable = picked.filter((s) => s.status === "Active");
  const reactivatable = picked.filter((s) => s.status !== "Active");

  const bulkChange = async (list, status, verb) => {
    const previous = list.map((s) => ({ id: s.id, status: s.status }));
    await updateSubscriptionStatuses(list.map((s) => ({ id: s.id, status })));
    await reload();
    setSelected(new Set());
    toast(`${list.length} subscription${list.length === 1 ? "" : "s"} ${verb}`, {
      actionLabel: "Undo",
      onAction: async () => {
        await updateSubscriptionStatuses(previous);
        await reload();
      },
    });
  };

  const changeStatus = async (sub, status) => {
    const previous = sub.status;
    await updateSubscriptionStatuses([{ id: sub.id, status }]);
    await reload();
    toast(`${sub.student}'s subscription ${status === "Cancelled" ? "cancelled" : "reactivated"}`, {
      actionLabel: "Undo",
      onAction: async () => {
        await updateSubscriptionStatuses([{ id: sub.id, status: previous }]);
        await reload();
      },
    });
  };

  return (
    <div className="subscription-page-root all-subscriptions-page-root">
      <Link to="/admin/subscriptions" className="back-link">
        <ArrowLeft size={15} /> Back to Subscription Management
      </Link>

      <div className="page-header">
        <div>
          <h1>All Subscriptions</h1>
          <p>Search, filter and manage every student subscription</p>
        </div>
      </div>

      <section className="panel section-panel">
        {/* status tabs */}
        <div className="tabs">
          {TABS.map((t) => (
            <button
              key={t}
              className={`tab ${tab === t ? "selected" : ""}`}
              onClick={() => setTab(t)}
            >
              {t} <span className="tab__count">{counts[t] ?? 0}</span>
            </button>
          ))}
        </div>

        {/* filters (sorting is done by clicking the table headers) */}
        <div className="filters-bar filters-bar--4">
          <div className="search-box">
            <Search size={16} />
            <input
              className="text-input"
              placeholder="Search student name"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select className="text-input" value={plan} onChange={(e) => setPlan(e.target.value)}>
            <option value="All">All plans</option>
            {planNames.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="text-input" value={exam} onChange={(e) => setExam(e.target.value)}>
            <option value="All">All exams</option>
            {ALL_EXAMS.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
          <button className="btn btn--outline btn--sm" onClick={clearFilters} disabled={!filtersOn}>
            Clear
          </button>
        </div>

        {/* bulk actions bar */}
        {selected.size > 0 && (
          <div className="bulk-bar">
            <span className="bulk-bar__count"><Check size={16} /> {selected.size} selected</span>
            <div className="bulk-bar__actions">
              <button
                className="btn btn--danger btn--sm"
                disabled={cancellable.length === 0}
                onClick={() => bulkChange(cancellable, "Cancelled", "cancelled")}
              >
                <Ban size={13} /> Cancel ({cancellable.length})
              </button>
              <button
                className="btn btn--primary btn--sm"
                disabled={reactivatable.length === 0}
                onClick={() => bulkChange(reactivatable, "Active", "reactivated")}
              >
                <RotateCcw size={13} /> Reactivate ({reactivatable.length})
              </button>
              <button className="btn btn--outline btn--sm" onClick={() => setSelected(new Set())}>
                Clear selection
              </button>
            </div>
          </div>
        )}

        <p className="result-note">
          Showing {rows.length} of {filtered.length} subscription{filtered.length === 1 ? "" : "s"}
        </p>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : (
          <SubscriptionTable
            subs={rows}
            onView={setDetails}
            onStatus={changeStatus}
            emptyText="No subscriptions match your filters."
            sort={sort}
            onSort={handleSort}
            selectable
            selected={selected}
            onToggle={toggleOne}
            onToggleAll={toggleAll}
          />
        )}

        {/* pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <span className="result-note">Page {current} of {totalPages}</span>
            <div className="pagination__pages">
              <button className="page-btn" disabled={current === 1} onClick={() => setPage(current - 1)}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  className={`page-btn ${n === current ? "selected" : ""}`}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              <button className="page-btn" disabled={current === totalPages} onClick={() => setPage(current + 1)}>›</button>
            </div>
          </div>
        )}
      </section>

      {details && <SubscriptionDetails sub={details} onClose={() => setDetails(null)} />}
    </div>
  );
}
