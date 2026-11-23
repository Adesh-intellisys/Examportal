import { useEffect, useRef, useState } from "react";
import {
  Calendar, CalendarRange, Check, Clock, Copy, FileText, Infinity as InfinityIcon, Layers,
  LayoutGrid, Plus, Repeat, SlidersHorizontal, Timer, Trophy,
} from "lucide-react";
import {
  NEGATIVE_OPTIONS, examInitials, examPhase, examTone, formatDuration, fmtDate,
  negativeLabel, withDefaults,
} from "../../utils/examTone.js";

const MODES = [
  { key: "timed", label: "Timed Test", Icon: Timer },
  { key: "sectional", label: "Sectional", Icon: Layers },
];

const AVAILABILITY = [
  { key: "always", label: "Always", Icon: InfinityIcon },
  { key: "dateRange", label: "Date Range", Icon: CalendarRange },
  { key: "weekly", label: "Weekly", Icon: Repeat },
];

const MODE_LABEL = { timed: "Timed Test", sectional: "Sectional" };

function availabilityNote(form) {
  if (form.availability === "always") return "Available to students all the time.";
  if (form.availability === "weekly") return "Repeats every week.";
  if (form.startDate && form.endDate)
    return `Open from ${fmtDate(form.startDate)} to ${fmtDate(form.endDate)}.`;
  return "Pick a start date and an end date.";
}

const num = (v) => (v === "" ? 0 : Math.max(0, parseInt(v, 10) || 0));

function Section({ icon: Icon, title, children }) {
  return (
    <div className="form-section">
      <div className="form-section__title">
        <span className="form-section__icon"><Icon size={14} /></span>
        {title}
      </div>
      {children}
    </div>
  );
}

export default function ExamForm({
  exam, onSave, onCancel, onDelete, onDuplicate, onDirtyChange, saving,
}) {
  const [form, setForm] = useState(exam ? withDefaults(exam) : null);
  const [error, setError] = useState("");
  const formEl = useRef(null);

  // reset when another exam is selected or a new draft is opened
  useEffect(() => {
    setForm(exam ? withDefaults(exam) : null);
    setError("");
  }, [exam]);

  // true while the form differs from the saved exam
  const dirty = !!form && !!exam && JSON.stringify(form) !== JSON.stringify(withDefaults(exam));
  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty]);
  useEffect(() => () => onDirtyChange?.(false), []);

  // Ctrl + S (or Cmd + S) saves
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        formEl.current?.requestSubmit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!form) {
    return (
      <section className="panel">
        <p className="empty-note">Select an exam to edit</p>
      </section>
    );
  }

  const isNew = form.id === "new";
  const tone = isNew ? "purple" : examTone(exam);
  const phase = examPhase(form);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const toggleMode = (key) =>
    set({
      modes: form.modes.includes(key)
        ? form.modes.filter((m) => m !== key)
        : [...form.modes, key],
    });

  const datesDisabled = form.availability === "always";

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Please enter the exam name.");
    if (form.modes.length === 0) return setError("Select at least one exam mode.");
    if (form.availability === "dateRange" && (!form.startDate || !form.endDate))
      return setError("Please select a start date and an end date.");
    if (form.duration > 1440) return setError("Duration can be at most 1440 minutes (24 hours).");
    setError("");
    onSave(form);
  };

  const cancel = () => {
    setForm(exam ? withDefaults(exam) : null);
    setError("");
    onCancel?.();
  };

  const confirmDelete = () => {
    const label = exam.code && exam.code !== "NEW" ? exam.code : exam.name;
    if (window.confirm(`Are you sure you want to delete "${label}"? This cannot be undone.`)) {
      onDelete(exam);
    }
  };

  const title = isNew ? "Add New Exam" : `Edit ${exam.code && exam.code !== "NEW" ? exam.code : exam.name}`;

  return (
    <section className={`panel exam-form tone--${tone}`}>
      <form onSubmit={submit} noValidate ref={formEl}>
        <div className="exam-form__head">
          <div className="exam-form__title">
            <span className="ex-avatar ex-avatar--lg">
              {isNew ? <Plus size={20} /> : examInitials(exam)}
            </span>
            <div>
              <h2>{title}</h2>
              <p>{isNew ? "Fill in the details below" : "Update the exam settings"}</p>
            </div>
          </div>

          <div className="exam-form__head-right">
            {dirty && <span className="unsaved-pill">Unsaved changes</span>}
            {!isNew && onDuplicate && (
              <button type="button" className="btn btn--outline btn--sm" onClick={() => onDuplicate(exam)}>
                <Copy size={13} /> Duplicate
              </button>
            )}
            <label className="toggle">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => set({ active: e.target.checked })}
              />
              <span className="toggle__track" />
              <span>{form.active ? "Active" : "Inactive"}</span>
            </label>
          </div>
        </div>

        <div className="exam-form__body">
          {/* live preview of the exam card students will see */}
          <div className="exam-preview">
            <span className="exam-preview__label">How students will see it</span>
            <div className="exam-preview__card">
              <span className="ex-avatar">
                {examInitials({ code: isNew ? "" : exam.code, name: form.name })}
              </span>
              <div className="exam-preview__main">
                <b>{form.name.trim() || "Untitled exam"}</b>
                <div className="exam-preview__chips">
                  <span className={`pill pill--${phase.tone}`}>
                    {phase.live && <i className="live-dot" />}
                    {phase.label}
                  </span>
                  {form.duration > 0 && (
                    <span className="pill pill--purple pill--icon"><Clock size={11} /> {formatDuration(form.duration)}</span>
                  )}
                  {form.totalMarks > 0 && (
                    <span className="pill pill--blue pill--icon"><Trophy size={11} /> {form.totalMarks} marks</span>
                  )}
                  {Number(form.negativeMarking) > 0 && (
                    <span className="pill pill--orange">− {negativeLabel(form.negativeMarking)}</span>
                  )}
                  {form.modes.map((m) => (
                    <span key={m} className="pill pill--green">{MODE_LABEL[m]}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Section icon={FileText} title="Basics">
            <label className="form-label" htmlFor="examName">Exam Name</label>
            <input
              id="examName"
              className="text-input"
              placeholder="Enter exam name"
              autoComplete="off"
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
            />
          </Section>

          <Section icon={LayoutGrid} title="Exam mode">
            <div className="chip-row">
              {MODES.map(({ key, label, Icon }) => {
                const on = form.modes.includes(key);
                return (
                  <button
                    type="button"
                    key={key}
                    className={`chip ${on ? "selected" : ""}`}
                    onClick={() => toggleMode(key)}
                  >
                    {on ? <Check size={14} /> : <Icon size={14} />} {label}
                  </button>
                );
              })}
            </div>
          </Section>

          <Section icon={SlidersHorizontal} title="Exam rules">
            <div className="two-cols">
              <div>
                <label className="form-label" htmlFor="duration">Duration (minutes)</label>
                <input
                  id="duration" className="text-input" type="number" min="0" placeholder="e.g. 180"
                  value={form.duration || ""}
                  onChange={(e) => set({ duration: num(e.target.value) })}
                />
              </div>
              <div>
                <label className="form-label" htmlFor="totalMarks">Total marks</label>
                <input
                  id="totalMarks" className="text-input" type="number" min="0" placeholder="e.g. 300"
                  value={form.totalMarks || ""}
                  onChange={(e) => set({ totalMarks: num(e.target.value) })}
                />
              </div>
            </div>
            <span className="form-label" style={{ marginTop: 16 }}>Negative marking (per wrong answer)</span>
            <div className="chip-row">
              {NEGATIVE_OPTIONS.map((o) => (
                <button
                  type="button"
                  key={o.value}
                  className={`chip ${Number(form.negativeMarking) === o.value ? "selected" : ""}`}
                  onClick={() => set({ negativeMarking: o.value })}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </Section>

          <Section icon={CalendarRange} title="Scheduling availability">
            <div className="chip-row">
              {AVAILABILITY.map(({ key, label, Icon }) => (
                <button
                  type="button"
                  key={key}
                  className={`chip ${form.availability === key ? "selected" : ""}`}
                  onClick={() => set({ availability: key })}
                >
                  <Icon size={14} /> {label}
                </button>
              ))}
            </div>

            <div className="date-row">
              <label className={`date-field ${datesDisabled ? "disabled" : ""}`}>
                <Calendar size={16} />
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => set({ startDate: e.target.value })}
                  aria-label="Start Date"
                />
              </label>
              <label className={`date-field ${datesDisabled ? "disabled" : ""}`}>
                <Calendar size={16} />
                <input
                  type="date"
                  value={form.endDate}
                  min={form.startDate || undefined}
                  onChange={(e) => set({ endDate: e.target.value })}
                  aria-label="End Date"
                />
              </label>
            </div>

            {/* re-keyed so it pops in every time the text changes */}
            <div className="avail-note" key={availabilityNote(form)}>
              <CalendarRange size={16} /> {availabilityNote(form)}
            </div>
          </Section>

          {error && <p className="form-error">{error}</p>}

          <div className="form-actions">
            {!isNew && onDelete && (
              <button type="button" className="btn btn--primary" onClick={confirmDelete}>
                Delete Exam
              </button>
            )}
            <button type="button" className="btn btn--outline" onClick={cancel}>Cancel</button>
            <button
              type="submit"
              className={`btn btn--primary ${dirty ? "btn--pulse" : ""}`}
              disabled={saving}
              title="Ctrl + S"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}