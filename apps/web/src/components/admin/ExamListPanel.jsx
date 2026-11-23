import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Skel } from "./Skeletons.jsx";
import { examInitials, examLabel, examPhase, examTone } from "../../utils/examTone.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MODE_LABEL = { timed: "Timed Test", sectional: "Sectional" };
const FILTERS = ["All", "Active", "Inactive"];
const SORTS = [
  { key: "default", label: "Default order" },
  { key: "name", label: "Name A–Z" },
  { key: "active", label: "Active first" },
];

function fmt(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1].toLowerCase()} ${y}`;
}

function subtitle(exam) {
  if (exam.availability === "always") return "Always Available";
  if (exam.availability === "weekly") return "Weekly";
  if (exam.startDate && exam.endDate) return `${fmt(exam.startDate)} - ${fmt(exam.endDate)}`;
  return "Not scheduled";
}

export default function ExamListPanel({ exams, selectedId, onSelect, loading }) {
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