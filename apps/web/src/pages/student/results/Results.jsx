import React, { useEffect, useMemo, useState } from "react";
import "../../../styles/Student-Results.css";

const sub = (name, score, total) => ({ name, score, total });

const sampleResults = [
  { id: 1, examName: "JEE Main Mock Test 01", exam: "JEE", date: "06 Oct 2026", score: 248, totalMarks: 300, status: "Passed", correct: 62, wrong: 10, skipped: 8, accuracy: 82.6, timeTaken: "2h 45m", rank: 128, percentile: 94.2,
    subjects: [sub("Physics", 82, 100), sub("Chemistry", 84, 100), sub("Mathematics", 82, 100)] },
  { id: 2, examName: "NEET Mock Test 03", exam: "NEET", date: "05 Oct 2026", score: 612, totalMarks: 720, status: "Passed", correct: 153, wrong: 18, skipped: 9, accuracy: 89.5, timeTaken: "3h 10m", rank: 86, percentile: 96.8,
    subjects: [sub("Physics", 150, 180), sub("Chemistry", 155, 180), sub("Biology", 307, 360)] },
  { id: 3, examName: "MHT-CET Mock Test 02", exam: "CET", date: "04 Oct 2026", score: 82, totalMarks: 100, status: "Failed", correct: 25, wrong: 12, skipped: 3, accuracy: 67.5, timeTaken: "1h 45m", rank: 245, percentile: 61.4,
    subjects: [sub("Physics", 20, 25), sub("Chemistry", 21, 25), sub("Mathematics", 41, 50)] },
  { id: 4, examName: "JEE Main Mock Test 02", exam: "JEE", date: "01 Oct 2026", score: null, totalMarks: 300, status: "Pending", correct: 0, wrong: 0, skipped: 0, accuracy: null, timeTaken: "—", rank: "—", percentile: "—",
    subjects: [] },
  { id: 5, examName: "FMGE Full Length Test 01", exam: "FMGE", date: "28 Sep 2026", score: 158, totalMarks: 300, status: "Passed", correct: 79, wrong: 21, skipped: 0, accuracy: 79, timeTaken: "4h 20m", rank: 42, percentile: 91.5,
    subjects: [sub("Medicine", 58, 100), sub("Surgery", 52, 100), sub("Other Subjects", 48, 100)] },
];

const examFilters = ["All Exams", "NEET", "JEE", "CET", "FMGE"];
const statusFilters = ["All Status", "Passed", "Failed", "Pending"];

const percentOf = (r) =>
  r.score === null ? null : Math.round((r.score / r.totalMarks) * 100);

/* best score = highest percentage among published results */
const bestPercentOf = (list) =>
  Math.max(0, ...list.filter((r) => r.score !== null).map(percentOf));

/* streak = back-to-back exam days, ending at the latest attempt */
const streakDays = (list) => {
  const days = [...new Set(list.map((r) => Date.parse(r.date)))].sort((a, b) => b - a);
  const run = days.slice(0, 1);
  for (let i = 1; i < days.length; i++) {
    if (Math.round((run[run.length - 1] - days[i]) / 86400000) !== 1) break;
    run.push(days[i]);
  }
  return run;
};

/* each Quick Stats card filters Recent Results */
const statConfig = [
  { key: "attempts", label: "Total Attempts", note: "Exams attempted", icon: "▤", status: "All Status", match: () => true },
  { key: "passed", label: "Passed", note: "Successful attempts", icon: "✓", status: "Passed", match: (r) => r.status === "Passed" },
  { key: "failed", label: "Failed", note: "Need more practice", icon: "×", status: "Failed", match: (r) => r.status === "Failed" },
  { key: "pending", label: "Pending", note: "Awaiting results", icon: "◷", status: "Pending", match: (r) => r.status === "Pending" },
  { key: "best", label: "Best Score", note: "Your highest result", icon: "★", status: "All Status",
    match: (r, i, list) => r.score !== null && percentOf(r) === bestPercentOf(list),
    value: (list) => `${bestPercentOf(list)}%` },
  { key: "streak", label: "Current Streak", note: "Back-to-back exam days", icon: "⚡", status: "All Status",
    match: (r, i, list) => streakDays(list).includes(Date.parse(r.date)),
    value: (list) => `${streakDays(list).length} Days` },
];

/* ---------------- small components ---------------- */

function StatusBadge({ status }) {
  return (
    <span className={`result-status ${status.toLowerCase()}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
}

function StatCard({ label, value, note, type, icon, active, onClick }) {
  return (
    <button type="button" className={`result-stat-card ${type} ${active ? "active" : ""}`} onClick={onClick} aria-pressed={active}>
      <div className="stat-card-top">
        <span className="stat-card-icon">{icon}</span>
      </div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-text">
        <span className="stat-card-label">{label}</span>
        <span className="stat-card-note">{note}</span>
      </div>
    </button>
  );
}

function Bar({ label, value, percent, className = "" }) {
  return (
    <>
      <div className="subject-performance-heading">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="subject-progress-track">
        <div className={`subject-progress-fill ${className}`} style={{ width: `${percent}%` }} />
      </div>
    </>
  );
}

function SubjectPerformance({ subjects }) {
  if (!subjects || subjects.length === 0) {
    return <p className="no-subject-data">Subject-wise performance will be available after the result is published.</p>;
  }
  return (
    <div className="subject-performance">
      {subjects.map((s) => {
        const pct = Math.round((s.score / s.total) * 100);
        return (
          <div className="subject-performance-item" key={s.name}>
            <Bar label={s.name} percent={pct} value={<>{s.score}/{s.total}<small>{pct}%</small></>} />
          </div>
        );
      })}
    </div>
  );
}

function Metrics({ correct, wrong, skipped }) {
  return (
    <div className="performance-metrics">
      <div className="performance-metric correct"><strong>{correct}</strong><span>Correct</span></div>
      <div className="performance-metric wrong"><strong>{wrong}</strong><span>Wrong</span></div>
      <div className="performance-metric skipped"><strong>{skipped}</strong><span>Skipped</span></div>
    </div>
  );
}

function Modal({ eyebrow, title, onClose, children, footer }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div className="results-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="results-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="results-modal-header">
          <div>
            {eyebrow && <span className="results-modal-eyebrow">{eyebrow}</span>}
            <h2>{title}</h2>
          </div>
          <button type="button" className="results-modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="results-modal-body">{children}</div>
        {footer && <div className="results-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------------- main page ---------------- */

export default function Results() {
  const [results] = useState(sampleResults);
  const [examFilter, setExamFilter] = useState("All Exams");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [activeStat, setActiveStat] = useState(null);
  const [showOverview, setShowOverview] = useState(false);
  const latestResult = results[0];

  const stats = useMemo(() => {
    const out = {};
    statConfig.forEach((s) => {
      out[s.key] = s.value ? s.value(results) : results.filter(s.match).length;
    });
    return out;
  }, [results]);

  const heroStats = useMemo(() => {
    const withAcc = results.filter((r) => r.accuracy !== null);
    const avgAccuracy = withAcc.length
      ? (withAcc.reduce((sum, r) => sum + r.accuracy, 0) / withAcc.length).toFixed(1)
      : 0;
    return { bestPercent: bestPercentOf(results), avgAccuracy };
  }, [results]);

  /* data for the Performance Overview popup */
  const overview = useMemo(() => {
    const scored = results.filter((r) => r.score !== null);
    const avgScore = scored.length
      ? Math.round(scored.reduce((sum, r) => sum + percentOf(r), 0) / scored.length)
      : 0;
    const decided = results.filter((r) => r.status !== "Pending");
    const passRate = decided.length
      ? Math.round((decided.filter((r) => r.status === "Passed").length / decided.length) * 100)
      : 0;

    const map = {};
    results.forEach((r) => {
      r.subjects.forEach((s) => {
        if (!map[s.name]) map[s.name] = { score: 0, total: 0 };
        map[s.name].score += s.score;
        map[s.name].total += s.total;
      });
    });
    const subjectList = Object.entries(map)
      .map(([name, v]) => ({ name, percent: Math.round((v.score / v.total) * 100) }))
      .sort((a, b) => b.percent - a.percent);

    const sum = (key) => results.reduce((total, r) => total + r[key], 0);
    return { avgScore, passRate, subjectList, totalCorrect: sum("correct"), totalWrong: sum("wrong"), totalSkipped: sum("skipped") };
  }, [results]);

  const filteredResults = useMemo(() => {
    const stat = statConfig.find((s) => s.key === activeStat);
    return results.filter((result, index, list) => {
      const matchesStat = !stat || stat.match(result, index, list);
      const matchesExam = examFilter === "All Exams" || result.exam === examFilter;
      const matchesStatus = statusFilter === "All Status" || result.status === statusFilter;
      const matchesSearch = result.examName.toLowerCase().includes(search.toLowerCase().trim());
      return matchesStat && matchesExam && matchesStatus && matchesSearch;
    });
  }, [results, examFilter, statusFilter, search, activeStat]);

  const activeStatConfig = statConfig.find((s) => s.key === activeStat);

  const scrollToSection = (id) => {
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const toggleDetails = (id) => setExpandedId((current) => (current === id ? null : id));

  const resetFilters = () => {
    setSearch("");
    setExamFilter("All Exams");
    setStatusFilter("All Status");
    setActiveStat(null);
  };

  /* Quick Stats card click -> filter Recent Results and scroll to it */
  const handleStatClick = (cfg) => {
    resetFilters();
    setExpandedId(null);
    if (activeStat !== cfg.key) {
      setActiveStat(cfg.key);
      setStatusFilter(cfg.status);
    }
    scrollToSection("recent-results");
  };

  const scorePercentage = latestResult.score !== null ? Math.min(100, percentOf(latestResult)) : 0;

  return (
    <main className="results-page">
      {/* ================= HERO ================= */}
      <header className="results-hero">
        <span className="hero-glow hero-glow-one" />
        <span className="hero-glow hero-glow-two" />
        <div className="results-hero-content">
          <div className="results-breadcrumb">Student Portal <span>/</span> Results</div>
          <h1>My Results</h1>
          <p>Track your exam performance, review scores and monitor your progress — all in one place.</p>
          <div className="hero-actions">
            <button type="button" className="performance-overview-btn" onClick={() => setShowOverview(true)}>
              Performance Overview <span>↗</span>
            </button>
            <button type="button" className="hero-secondary-btn" onClick={() => { resetFilters(); scrollToSection("recent-results"); }}>
              View All Results
            </button>
          </div>
        </div>
        <div className="results-hero-chips">
          <div className="hero-chip"><span>Total Attempts</span><strong>{stats.attempts}</strong></div>
          <div className="hero-chip"><span>Best Score</span><strong>{heroStats.bestPercent}%</strong></div>
          <div className="hero-chip"><span>Avg Accuracy</span><strong>{heroStats.avgAccuracy}%</strong></div>
        </div>
      </header>

      {/* ============ LATEST RESULT + QUICK STATS ============ */}
      <section className="results-top-grid">
        <div className="latest-result-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-eyebrow">YOUR PERFORMANCE</span>
              <h2>Latest Result</h2>
            </div>
            <span className="latest-label">LATEST ATTEMPT</span>
          </div>

          <div className="latest-result-content">
            <div className="latest-exam-info">
              <div className="exam-avatar">{latestResult.exam}</div>
              <div className="latest-exam-text">
                <h3>{latestResult.examName}</h3>
                <p>{latestResult.date} · {latestResult.timeTaken}</p>
              </div>
              <StatusBadge status={latestResult.status} />
            </div>

            <div className="latest-result-body">
              <div className="score-overview">
                <div className="score-ring" style={{ "--score-progress": `${scorePercentage * 3.6}deg` }}>
                  <div className="score-ring-inner">
                    <strong>{latestResult.score ?? "—"}</strong>
                    <span>/ {latestResult.totalMarks}</span>
                    <small>YOUR SCORE</small>
                  </div>
                </div>
                <div className="score-details">
                  <span className="score-details-label">Accuracy</span>
                  <strong>{latestResult.accuracy ?? "—"}%</strong>
                  <div className="accuracy-track">
                    <div className="accuracy-fill" style={{ width: `${latestResult.accuracy ?? 0}%` }} />
                  </div>
                  <span className="score-details-caption">Based on attempted questions</span>
                </div>
              </div>
              <Metrics correct={latestResult.correct} wrong={latestResult.wrong} skipped={latestResult.skipped} />
            </div>

            <div className="latest-result-footer">
              <span><i className="footer-indicator" />Result summary</span>
              <button type="button" onClick={() => toggleDetails(latestResult.id)}>
                {expandedId === latestResult.id ? "Hide Details" : "View Full Details"}
                <span>→</span>
              </button>
            </div>

            {expandedId === latestResult.id && (
              <div className="latest-expanded-details">
                <div className="expanded-detail-item"><span>Rank</span><strong>{latestResult.rank}</strong></div>
                <div className="expanded-detail-item"><span>Percentile</span><strong>{latestResult.percentile}%</strong></div>
                <div className="expanded-detail-item"><span>Time Taken</span><strong>{latestResult.timeTaken}</strong></div>
                <div className="expanded-subjects">
                  <h4>Subject-wise Performance</h4>
                  <SubjectPerformance subjects={latestResult.subjects} />
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="quick-stats-panel" id="performance-summary">
          <div className="quick-stats-heading">
            <div>
              <span className="panel-eyebrow">AT A GLANCE</span>
              <h2>Quick Stats</h2>
            </div>
          </div>
          <p className="quick-stats-hint">Tap any card to see those exams in Recent Results.</p>
          <div className="quick-stats-grid">
            {statConfig.map((s) => (
              <StatCard key={s.key} label={s.label} value={stats[s.key]} note={s.note} type={s.key} icon={s.icon}
                active={activeStat === s.key} onClick={() => handleStatClick(s)} />
            ))}
          </div>
        </aside>
      </section>

      {/* ================= RECENT RESULTS ================= */}
      <section className="recent-results-section" id="recent-results">
        <div className="recent-results-heading">
          <div>
            <h2>Recent Results</h2>
            <p>Review your previous exam attempts and scores.</p>
          </div>
          <span className="total-records">{filteredResults.length} Records</span>
        </div>

        {activeStatConfig && (
          <div className={`active-filter-chip ${activeStatConfig.key}`}>
            <span>Showing <strong>{activeStatConfig.label}</strong> from Quick Stats</span>
            <button type="button" onClick={resetFilters}>Show all ×</button>
          </div>
        )}

        <div className="results-toolbar">
          <div className="results-search">
            <span>⌕</span>
            <input type="text" placeholder="Search exam name..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="results-filter-group">
            <select value={examFilter} onChange={(e) => setExamFilter(e.target.value)} aria-label="Filter by exam">
              {examFilters.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setActiveStat(null); }} aria-label="Filter by status">
              {statusFilters.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
        </div>

        <div className="results-table-container">
          <table className="results-table">
            <thead>
              <tr>
                <th>EXAM NAME</th><th>DATE</th><th>SCORE</th><th>ACCURACY</th><th>STATUS</th>
                <th className="action-column">ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.length > 0 ? (
                filteredResults.map((result) => (
                  <React.Fragment key={result.id}>
                    <tr className={`result-table-row ${expandedId === result.id ? "is-open" : ""}`} id={`result-row-${result.id}`}>
                      <td>
                        <div className="table-exam-cell">
                          <span className={`table-exam-icon ${result.exam.toLowerCase()}`}>{result.exam}</span>
                          <div>
                            <strong>{result.examName}</strong>
                            <small>{result.exam} Examination</small>
                          </div>
                        </div>
                      </td>
                      <td className="table-date">{result.date}</td>
                      <td>
                        <strong className="table-score">
                          {result.score === null ? "—" : `${result.score}/${result.totalMarks}`}
                        </strong>
                      </td>
                      <td>
                        <span className="table-accuracy">{result.accuracy === null ? "—" : `${result.accuracy}%`}</span>
                      </td>
                      <td><StatusBadge status={result.status} /></td>
                      <td className="action-column">
                        <button type="button" className="table-view-btn" onClick={() => toggleDetails(result.id)}>
                          {expandedId === result.id ? "Close" : "View"}
                          <span>↗</span>
                        </button>
                      </td>
                    </tr>

                    {expandedId === result.id && (
                      <tr className="expanded-table-row">
                        <td colSpan="6">
                          <div className="table-expanded-content">
                            <div className="expanded-summary">
                              <div><span>Correct Answers</span><strong className="green-text">{result.correct}</strong></div>
                              <div><span>Wrong Answers</span><strong className="red-text">{result.wrong}</strong></div>
                              <div><span>Skipped</span><strong className="orange-text">{result.skipped}</strong></div>
                              <div><span>Time Taken</span><strong>{result.timeTaken}</strong></div>
                              <div><span>Rank</span><strong>{result.rank}</strong></div>
                              <div>
                                <span>Percentile</span>
                                <strong>{result.percentile === "—" ? "—" : `${result.percentile}%`}</strong>
                              </div>
                            </div>
                            <div className="expanded-subjects">
                              <h4>Subject-wise Performance</h4>
                              <SubjectPerformance subjects={result.subjects} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="results-empty-state">
                      <span>⌕</span>
                      <strong>No results found</strong>
                      <p>Try another search term or change the filters.</p>
                      <button type="button" onClick={resetFilters}>Clear Filters</button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="results-table-footer">
          <span>Showing {filteredResults.length} of {results.length} results</span>
          <span>Updated with your latest exam activity</span>
        </div>
      </section>

      {/* ============ PERFORMANCE OVERVIEW POPUP ============ */}
      {showOverview && (
        <Modal
          eyebrow="YOUR PROGRESS"
          title="Performance Overview"
          onClose={() => setShowOverview(false)}
          footer={
            <>
              <button type="button" className="modal-btn secondary" onClick={() => setShowOverview(false)}>Close</button>
              <button type="button" className="modal-btn primary" onClick={() => { setShowOverview(false); resetFilters(); scrollToSection("recent-results"); }}>
                View All Results
              </button>
            </>
          }
        >
          <div className="overview-tiles">
            {[
              ["Total Attempts", stats.attempts],
              ["Best Score", `${heroStats.bestPercent}%`],
              ["Average Score", `${overview.avgScore}%`],
              ["Avg Accuracy", `${heroStats.avgAccuracy}%`],
              ["Pass Rate", `${overview.passRate}%`],
            ].map(([label, value]) => (
              <div className="overview-tile" key={label}><span>{label}</span><strong>{value}</strong></div>
            ))}
          </div>

          <div className="overview-columns">
            <div className="overview-block">
              <h4>Score by Exam</h4>
              <div className="overview-bars">
                {results.map((r) => {
                  const pct = percentOf(r);
                  return (
                    <div className="overview-bar-item" key={r.id}>
                      <Bar label={r.examName} value={pct === null ? "Pending" : `${pct}%`} percent={pct ?? 0} className={r.status.toLowerCase()} />
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="overview-block">
              <h4>Subject Strength</h4>
              <div className="overview-bars">
                {overview.subjectList.map((s) => (
                  <div className="overview-bar-item" key={s.name}>
                    <Bar label={s.name} value={`${s.percent}%`} percent={s.percent} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="overview-block">
            <h4>Overall Answers</h4>
            <Metrics correct={overview.totalCorrect} wrong={overview.totalWrong} skipped={overview.totalSkipped} />
          </div>
        </Modal>
      )}
    </main>
  );
}