/* =====================================================
   EXAM PAGE (web): everything for the Exams screen
   1. helpers   2. list panel   3. form   4. page
   ===================================================== */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck, BookOpen, Calendar, CalendarRange, Check, Clock, Copy, FileText,
  Infinity as InfinityIcon, Layers, LayoutGrid, Plus, PowerOff, Radio, Repeat, Search,
  SlidersHorizontal, Timer, Trophy,
} from "lucide-react";
import { useCallback } from "react";
import "../../styles/admin-exams.css";

async function requestExams(path = "", options = {}) {
  const response = await fetch(`/api/exams${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!response.ok) throw new Error(`Exam request failed (${response.status})`);
  return response.status === 204 ? null : response.json();
}

const getExams = () => requestExams();
const createExam = (exam) => requestExams("", { method: "POST", body: JSON.stringify(exam) });
const updateExam = (id, exam) => requestExams(`/${id}`, { method: "PUT", body: JSON.stringify(exam) });
const deleteExam = (id) => requestExams(`/${id}`, { method: "DELETE" });

/* ---------------------------------------------------
   1. HELPERS
   --------------------------------------------------- */
const BY_CODE = { JEE: "purple", NEET: "mint", CET: "peach", FMGE: "sky" };
const CYCLE = ["purple", "mint", "peach", "sky", "rose"];

// a fixed colour per exam: known exams have their own, others get one from the list
function examTone(exam) {
  const key = (exam?.code || exam?.name || "").trim().toUpperCase();
  if (BY_CODE[key]) return BY_CODE[key];
  const n = [...key].reduce((a, c) => a + c.charCodeAt(0), 0);
  return CYCLE[n % CYCLE.length];
}

const examLabel = (e) => (e.code && e.code !== "NEW" ? e.code : e.name);
const examInitials = (e) => (examLabel(e) || "?").trim().slice(0, 2).toUpperCase();
const StatsCard = ({ icon: Icon, tone, label, value }) => <div className={`panel admin-stat-card tone-${tone}`}><span className="admin-stat-icon">{Icon && <Icon size={19} />}</span><span className="admin-stat-copy"><small>{label}</small><strong>{value}</strong></span></div>;
const Skel = ({ w, h, r = 8, style = {} }) => <span aria-hidden="true" style={{ display: "block", width: w, height: h, borderRadius: r, background: "#e8edf5", ...style }} />;
const StatSkeletons = () => <div className="stats-grid">{[0, 1, 2, 3].map((i) => <div className="panel" key={i} style={{ height: 92, background: "#f3f6fb" }} />)}</div>;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function fmtDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
}
const fmtShort = (iso) => fmtDate(iso).toLowerCase(); // "10 oct 2026"

// exam rules are 0 = "not set" for exams saved before these fields existed
const withDefaults = (e) => ({ duration: 0, totalMarks: 0, negativeMarking: 0, ...e });

const NEGATIVE_OPTIONS = [
  { value: 0, label: "None" },
  { value: 0.25, label: "¼ mark" },
  { value: 0.33, label: "⅓ mark" },
  { value: 0.5, label: "½ mark" },
];
const negativeLabel = (v) =>
  NEGATIVE_OPTIONS.find((o) => o.value === Number(v))?.label ?? `${v} mark`;

// 180 -> "3h", 90 -> "1h 30m", 45 -> "45 min"
function formatDuration(min) {
  const m = Number(min);
  if (!m) return "";
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (!h) return `${r} min`;
  return r ? `${h}h ${r}m` : `${h}h`;
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// where the exam is right now, based on its schedule
function examPhase(exam) {
  if (exam.availability === "always") return { label: "Always on", tone: "green", live: true };
  if (exam.availability === "weekly") return { label: "Weekly", tone: "purple", live: false };
  if (!exam.startDate || !exam.endDate) return { label: "Not scheduled", tone: "purple", live: false };
  const today = todayISO();
  if (today < exam.startDate) return { label: "Upcoming", tone: "blue", live: false };
  if (today > exam.endDate) return { label: "Ended", tone: "orange", live: false };
  return { label: "Live", tone: "green", live: true };
}

const MODE_LABEL = { timed: "Timed Test", sectional: "Sectional" };

const MODES = [
  { key: "timed", label: "Timed Test", Icon: Timer },
  { key: "sectional", label: "Sectional", Icon: Layers },
];

const AVAILABILITY = [
  { key: "always", label: "Always", Icon: InfinityIcon },
  { key: "dateRange", label: "Date Range", Icon: CalendarRange },
  { key: "weekly", label: "Weekly", Icon: Repeat },
];

/* ---------------------------------------------------
   2. LIST PANEL (left side)
   --------------------------------------------------- */
const FILTERS = ["All", "Active", "Inactive"];
const SORTS = [
  { key: "default", label: "Default order" },
  { key: "name", label: "Name A–Z" },
  { key: "active", label: "Active first" },
];

function subtitle(exam) {
  if (exam.availability === "always") return "Always Available";
  if (exam.availability === "weekly") return "Weekly";
  if (exam.startDate && exam.endDate) return `${fmtShort(exam.startDate)} - ${fmtShort(exam.endDate)}`;
  return "Not scheduled";
}

function ExamListPanel({ exams, selectedId, onSelect, loading }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("default");

  const counts = useMemo(
    () => ({
      All: exams.length,
      Active: exams.filter((e) => e.active).length,
      Inactive: exams.filter((e) => !e.active).length,
    }),
    [exams]
  );

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = exams.filter(
      (e) =>
        (filter === "All" || (filter === "Active") === e.active) &&
        (!q || `${e.code} ${e.name}`.toLowerCase().includes(q))
    );
    if (sort === "name") return [...list].sort((a, b) => examLabel(a).localeCompare(examLabel(b)));
    if (sort === "active") return [...list].sort((a, b) => Number(b.active) - Number(a.active));
    return list;
  }, [exams, query, filter, sort]);

  return (
    <section className="panel ex-panel">
      <div className="ex-tools">
        <div className="ex-search-row">
          <div className="search-box">
            <Search size={16} />
            <input
              className="text-input"
              placeholder="Search exams"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="text-input ex-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort exams"
          >
            {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </div>
        <div className="ex-tabs">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`tab tab--sm ${filter === f ? "selected" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f} <span className="tab__count">{counts[f]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="ex-list">
        {loading ? (
          [0, 1, 2, 3].map((i) => (
            <div key={i} className="ex-skel">
              <Skel w={42} h={42} r={14} />
              <div style={{ flex: 1 }}>
                <Skel w="50%" h={13} />
                <Skel w="70%" h={10} style={{ marginTop: 8 }} />
              </div>
              <Skel w={56} h={20} r={10} />
            </div>
          ))
        ) : shown.length === 0 ? (
          <p className="empty-note">
            {exams.length === 0 ? 'No exams yet. Click "+ Add Exam".' : "No exams match your search."}
          </p>
        ) : (
          shown.map((exam, i) => {
            const phase = examPhase(exam);
            return (
              <button
                key={exam.id}
                className={`ex-item tone--${examTone(exam)} ${exam.id === selectedId ? "selected" : ""}`}
                style={{ "--i": Math.min(i, 8) }}
                onClick={() => onSelect(exam.id)}
              >
                <span className="ex-avatar">{examInitials(exam)}</span>
                <span className="ex-main">
                  <span className="ex-name">{examLabel(exam)}</span>
                  <span className="ex-sub">{subtitle(exam)}</span>
                  <span className="ex-modes">
                    <span className={`pill pill--xs pill--${phase.tone}`}>
                      {phase.live && <i className="live-dot" />}
                      {phase.label}
                    </span>
                    {exam.modes.map((m) => (
                      <span key={m} className="ex-mode">{MODE_LABEL[m] || m}</span>
                    ))}
                  </span>
                </span>
                <span className={`badge ${exam.active ? "badge--active" : "badge--inactive"}`}>
                  {exam.active ? "Active" : "Inactive"}
                </span>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}

/* ---------------------------------------------------
   3. FORM (right side)
   --------------------------------------------------- */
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

function ExamForm({ exam, onSave, onCancel, onDelete, onDuplicate, onDirtyChange, saving }) {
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
    if (window.confirm(`Are you sure you want to delete "${examLabel(exam)}"? This cannot be undone.`)) {
      onDelete(exam);
    }
  };

  const title = isNew ? "Add New Exam" : `Edit ${examLabel(exam)}`;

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

/* ---------------------------------------------------
   4. PAGE
   --------------------------------------------------- */
const blankExam = () => ({
  id: "new",
  code: "",
  name: "",
  active: true,
  modes: [],
  availability: "always",
  startDate: "",
  endDate: "",
  duration: 0,
  totalMarks: 0,
  negativeMarking: 0,
});

// Keep the same object for unchanged exams so an open form is not reset by a refresh
const mergeList = (prev, next) => {
  if (JSON.stringify(prev) === JSON.stringify(next)) return prev;
  return next.map((n) => {
    const old = prev.find((p) => p.id === n.id);
    return old && JSON.stringify(old) === JSON.stringify(n) ? old : n;
  });
};

export default function Exam() {
  const toast = (message, options = {}) => window.alert(message);
  const [exams, setExams] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(null); // new exam that is not saved yet
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const busy = useRef(false); // true while saving/deleting: pauses auto-refresh
  const dirtyRef = useRef(false); // true while the form has unsaved changes
  const formRef = useRef(null);
  const listRef = useRef(null);

  const loadExams = useCallback(async () => {
    if (busy.current) return;
    try {
      const result = await getExams();
      const list = Array.isArray(result) ? result : result?.exams || [];
      if (busy.current) return;
      setLoadError("");
      setExams((prev) => mergeList(prev, list));
    } catch {
      setLoadError("Could not load exams. Make sure the API is running (port 3001).");
    } finally {
      setLoading(false);
    }
  }, []);

  // first load
  useEffect(() => {
    loadExams();
  }, []);

  // auto-refresh: picks up exams added/edited/deleted from the mobile app
  useEffect(() => {
    const timer = window.setInterval(loadExams, 4000);
    return () => window.clearInterval(timer);
  }, [loadExams]);

  // select the first exam when nothing (or a deleted exam) is selected
  useEffect(() => {
    if (draft || exams.length === 0) return;
    if (!exams.some((e) => e.id === selectedId)) setSelectedId(exams[0].id);
  }, [exams, selectedId, draft]);

  const selected = draft ?? exams.find((e) => e.id === selectedId);

  const scrollTo = (ref) => {
    if (window.innerWidth <= 900) {
      setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }
  };

  // asks before leaving a form that has unsaved changes
  const confirmLeave = () =>
    !dirtyRef.current || window.confirm("You have unsaved changes. Leave without saving?");

  const handleSelect = (id) => {
    if (id === selectedId && !draft) return;
    if (!confirmLeave()) return;
    setDraft(null);
    setSelectedId(id);
    scrollTo(formRef);
  };

  // + Add Exam: open an empty form, nothing is added to the list yet
  const handleAdd = () => {
    if (!confirmLeave()) return;
    setDraft(blankExam());
    setSelectedId(null);
    scrollTo(formRef);
  };

  // copy an exam's settings into a new draft
  const handleDuplicate = (exam) => {
    if (!confirmLeave()) return;
    setDraft({ ...withDefaults(exam), id: "new", code: "", name: `${exam.name} (Copy)` });
    setSelectedId(null);
    scrollTo(formRef);
    toast("Duplicated. Edit the details and save.", { type: "info" });
  };

  const handleSave = async (data) => {
    busy.current = true;
    setSaving(true);
    try {
      if (data.id === "new") {
        const { id, ...payload } = data;
        const name = payload.name.trim();
        const created = await createExam({ ...payload, name, code: payload.code?.trim() || name });
        setExams((list) => [...list, created]); // appears after the last exam
        setDraft(null);
        setSelectedId(created.id);
        scrollTo(listRef);
        toast(`"${name}" added`);
      } else {
        const saved = await updateExam(data.id, data);
        setExams((list) => list.map((e) => (e.id === saved.id ? saved : e)));
        toast(`"${examLabel(saved)}" saved`);
      }
      setLoadError("");
    } catch {
      toast("Could not save. Make sure the API is running.", { type: "error" });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (draft) {
      setDraft(null);
      if (exams.length) setSelectedId(exams[0].id);
    }
  };

  const handleDelete = async (exam) => {
    busy.current = true;
    setSaving(true);
    const label = examLabel(exam);
    try {
      await deleteExam(exam.id);
      const rest = exams.filter((e) => e.id !== exam.id);
      setExams(rest);
      setDraft(null);
      setSelectedId(rest.length ? rest[0].id : null);
      scrollTo(listRef);
      toast(`"${label}" deleted`, {
        actionLabel: "Undo",
        onAction: async () => {
          try {
            const { id, ...fields } = exam;
            const restored = await createExam(fields); // comes back at the end of the list
            setExams((list) => [...list, restored]);
            setSelectedId(restored.id);
            toast(`"${label}" restored`, { type: "info" });
          } catch {
            toast("Could not restore the exam.", { type: "error" });
          }
        },
      });
    } catch {
      toast("Could not delete. Make sure the API is running.", { type: "error" });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  const total = exams.length;
  const active = exams.filter((e) => e.active).length;
  const liveNow = exams.filter((e) => e.active && examPhase(e).live).length;

  return (
    <div className="exam-page-root">
      <div className="page-header page-header--banner">
        <div>
          <h1>Exams Management</h1>
          <p>Add, edit, and configure exams</p>
        </div>
        <button className="btn btn--primary" onClick={handleAdd}>+ Add Exam</button>
      </div>

      {/* stats */}
      {loading ? (
        <StatSkeletons />
      ) : (
        <div className="stats-grid">
          <StatsCard icon={BookOpen} tone="purple" label="Total Exams" value={total} />
          <StatsCard icon={BadgeCheck} tone="mint" label="Active" value={active} />
          <StatsCard icon={PowerOff} tone="peach" label="Inactive" value={total - active} />
          <StatsCard icon={Radio} tone="sky" label="Live now" value={liveNow} />
        </div>
      )}

      {loadError && <div className="load-error">{loadError}</div>}

      <div className="exams-grid">
        <div ref={listRef} style={{ scrollMarginTop: 90 }}>
          <ExamListPanel
            exams={exams}
            selectedId={selectedId}
            onSelect={handleSelect}
            loading={loading}
          />
        </div>
        <div ref={formRef} style={{ scrollMarginTop: 90 }}>
          <ExamForm
            key={selected ? selected.id : "none"}
            exam={selected}
            saving={saving}
            onSave={handleSave}
            onCancel={handleCancel}
            onDelete={handleDelete}
            onDuplicate={handleDuplicate}
            onDirtyChange={(d) => { dirtyRef.current = d; }}
          />
        </div>
      </div>
    </div>
  );
}
