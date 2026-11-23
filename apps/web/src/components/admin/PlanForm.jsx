import { useState } from "react";
import { Check, X } from "lucide-react";
import { ALL_EXAMS } from "../../services/subscriptionService.js";

const BADGES = [
  { key: "", label: "None" },
  { key: "popular", label: "Most Popular" },
  { key: "value", label: "Best Value" },
];

export default function PlanForm({ plan, onSave, onClose, saving }) {
  const isNew = !plan.id;
  const [form, setForm] = useState({
    ...plan,
    price: String(plan.price),
    mockTests: String(plan.mockTests ?? 0),
    maxExams: String(plan.maxExams ?? 0),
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
    if (!Number.isInteger(maxExams) || maxExams < 0)
      return setError("Exams must be a whole number, 0 or more (0 = unlimited).");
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
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={submit} noValidate>
          <div className="form-head">
            <h2>{isNew ? "Add New Plan" : `Edit ${plan.name}`}</h2>
            <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>

          <label className="form-label" htmlFor="planName">Plan Name</label>
          <input
            id="planName" className="text-input" autoComplete="off"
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

          <div className="form-actions">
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