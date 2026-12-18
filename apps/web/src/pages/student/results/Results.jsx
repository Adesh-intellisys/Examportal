import React, { useEffect, useMemo, useState } from "react";
import "../../../styles/Student-Results.css";

const sampleResults = [
  {
    id: 1,
    examName: "JEE Main Mock Test 01",
    exam: "JEE",
    date: "06 Oct 2026",
    score: 248,
    totalMarks: 300,
    status: "Passed",
    correct: 62,
    wrong: 10,
    skipped: 8,
    accuracy: 82.6,
    timeTaken: "2h 45m",
    rank: 128,
    percentile: 94.2,
    subjects: [
      { name: "Physics", score: 82, total: 100 },
      { name: "Chemistry", score: 84, total: 100 },
      { name: "Mathematics", score: 82, total: 100 },
    ],
  },
  {
    id: 2,
    examName: "NEET Mock Test 03",
    exam: "NEET",
    date: "05 Oct 2026",
    score: 612,
    totalMarks: 720,
    status: "Passed",
    correct: 153,
    wrong: 18,
    skipped: 9,
    accuracy: 89.5,
    timeTaken: "3h 10m",
    rank: 86,
    percentile: 96.8,
    subjects: [
      { name: "Physics", score: 150, total: 180 },
      { name: "Chemistry", score: 155, total: 180 },
      { name: "Biology", score: 307, total: 360 },
    ],
  },
  {
    id: 3,
    examName: "MHT-CET Mock Test 02",
    exam: "CET",
    date: "04 Oct 2026",
    score: 82,
    totalMarks: 100,
    status: "Failed",
    correct: 25,
    wrong: 12,
    skipped: 3,
    accuracy: 67.5,
    timeTaken: "1h 45m",
    rank: 245,
    percentile: 61.4,
    subjects: [
      { name: "Physics", score: 20, total: 25 },
      { name: "Chemistry", score: 21, total: 25 },
      { name: "Mathematics", score: 41, total: 50 },
    ],
  },
  {
    id: 4,
    examName: "JEE Main Mock Test 02",
    exam: "JEE",
    date: "01 Oct 2026",
    score: null,
    totalMarks: 300,
    status: "Pending",
    correct: 0,
    wrong: 0,
    skipped: 0,
    accuracy: null,
    timeTaken: "—",
    rank: "—",
    percentile: "—",
    subjects: [],
  },
  {
    id: 5,
    examName: "FMGE Full Length Test 01",
    exam: "FMGE",
    date: "28 Sep 2026",
    score: 158,
    totalMarks: 300,
    status: "Passed",
    correct: 79,
    wrong: 21,
    skipped: 0,
    accuracy: 79,
    timeTaken: "4h 20m",
    rank: 42,
    percentile: 91.5,
    subjects: [
      { name: "Medicine", score: 58, total: 100 },
      { name: "Surgery", score: 52, total: 100 },
      { name: "Other Subjects", score: 48, total: 100 },
    ],
  },
];

const examFilters = ["All Exams", "NEET", "JEE", "CET", "FMGE"];
const statusFilters = ["All Status", "Passed", "Failed", "Pending"];

/* each Quick Stats card applies its own status filter to Recent Results */
const statConfig = [
  { key: "attempts", label: "Total Attempts", note: "Exams attempted", icon: "▤", status: "All Status", match: () => true },
  { key: "passed", label: "Passed", note: "Successful attempts", icon: "✓", status: "Passed", match: (r) => r.status === "Passed" },
  { key: "failed", label: "Failed", note: "Need more practice", icon: "×", status: "Failed", match: (r) => r.status === "Failed" },
  { key: "pending", label: "Pending", note: "Awaiting results", icon: "◷", status: "Pending", match: (r) => r.status === "Pending" },
];

const percentOf = (r) =>
  r.score === null ? null : Math.round((r.score / r.totalMarks) * 100);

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
    <button
      type="button"
      className={`result-stat-card ${type} ${active ? "active" : ""}`}
      onClick={onClick}
      aria-pressed={active}
    >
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

function SubjectPerformance({ subjects }) {
  if (!subjects || subjects.length === 0) {
    return (
      <p className="no-subject-data">
        Subject-wise performance will be available after the result is published.
      </p>
    );
  }

  return (
    <div className="subject-performance">
      {subjects.map((subject) => {
        const percentage = Math.round((subject.score / subject.total) * 100);

        return (
          <div className="subject-performance-item" key={subject.name}>
            <div className="subject-performance-heading">
              <span>{subject.name}</span>
              <strong>
                {subject.score}/{subject.total}
                <small>{percentage}%</small>
              </strong>
            </div>

            <div className="subject-progress-track">
              <div
                className="subject-progress-fill"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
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
    <div
      className="results-modal-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="results-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="results-modal-header">
          <div>
            {eyebrow && <span className="results-modal-eyebrow">{eyebrow}</span>}
            <h2>{title}</h2>
          </div>
          <button
            type="button"
            className="results-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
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
      out[s.key] = results.filter(s.match).length;
    });
    return out;
  }, [results]);

  const heroStats = useMemo(() => {
    const scored = results.filter((r) => r.score !== null);
    const bestPercent = scored.length
      ? Math.max(...scored.map((r) => percentOf(r)))
      : 0;
    const withAcc = results.filter((r) => r.accuracy !== null);
    const avgAccuracy = withAcc.length
      ? (withAcc.reduce((sum, r) => sum + r.accuracy, 0) / withAcc.length).toFixed(1)
      : 0;
    return { bestPercent, avgAccuracy };
  }, [results]);

  /* data for the Performance Overview popup */
  const overview = useMemo(() => {
    const scored = results.filter((r) => r.score !== null);
    const avgScore = scored.length
      ? Math.round(scored.reduce((sum, r) => sum + percentOf(r), 0) / scored.length)
      : 0;
    const decided = results.filter((r) => r.status !== "Pending");
    const passRate = decided.length
      ? Math.round(
          (decided.filter((r) => r.status === "Passed").length / decided.length) * 100
        )
      : 0;

    const subjectMap = {};
    results.forEach((r) => {
      r.subjects.forEach((s) => {
        if (!subjectMap[s.name]) subjectMap[s.name] = { score: 0, total: 0 };
        subjectMap[s.name].score += s.score;
        subjectMap[s.name].total += s.total;
      });
    });
    const subjectList = Object.entries(subjectMap)
      .map(([name, v]) => ({
        name,
        percent: Math.round((v.score / v.total) * 100),
      }))
      .sort((a, b) => b.percent - a.percent);

    return {
      avgScore,
      passRate,
      subjectList,
      totalCorrect: results.reduce((sum, r) => sum + r.correct, 0),
      totalWrong: results.reduce((sum, r) => sum + r.wrong, 0),
      totalSkipped: results.reduce((sum, r) => sum + r.skipped, 0),
    };
  }, [results]);

  const filteredResults = useMemo(() => {
    return results.filter((result) => {
      const matchesExam =
        examFilter === "All Exams" || result.exam === examFilter;
      const matchesStatus =
        statusFilter === "All Status" || result.status === statusFilter;
      const matchesSearch = result.examName
        .toLowerCase()
        .includes(search.toLowerCase().trim());

      return matchesExam && matchesStatus && matchesSearch;
    });
  }, [results, examFilter, statusFilter, search]);

  const activeStatConfig = statConfig.find((s) => s.key === activeStat);

  const scrollToSection = (id) => {
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const toggleDetails = (id) => {
    setExpandedId((current) => (current === id ? null : id));
  };

  const resetFilters = () => {
    setSearch("");
    setExamFilter("All Exams");
    setStatusFilter("All Status");
    setActiveStat(null);
  };

  /* Quick Stats card click -> filter Recent Results and scroll to it */
  const handleStatClick = (cfg) => {
    setSearch("");
    setExamFilter("All Exams");
    setExpandedId(null);

    if (activeStat === cfg.key) {
      setActiveStat(null);
      setStatusFilter("All Status");
    } else {
      setActiveStat(cfg.key);
      setStatusFilter(cfg.status);
    }

    scrollToSection("recent-results");
  };

  const scorePercentage =
    latestResult.score !== null
      ? Math.min(
          100,
          Math.round((latestResult.score / latestResult.totalMarks) * 100)
        )
      : 0;

  return (
    <main className="results-page">
      {/* ================= HERO ================= */}
      <header className="results-hero">
        <span className="hero-glow hero-glow-one" />
        <span className="hero-glow hero-glow-two" />

        <div className="results-hero-content">
          <div className="results-breadcrumb">
            Student Portal <span>/</span> Results
          </div>

          <h1>My Results</h1>

          <p>
            Track your exam performance, review scores and monitor your
            progress — all in one place.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="performance-overview-btn"
              onClick={() => setShowOverview(true)}
            >
              Performance Overview <span>↗</span>
            </button>

            <button
              type="button"
              className="hero-secondary-btn"
              onClick={() => {
                resetFilters();
                scrollToSection("recent-results");
              }}
            >
              View All Results
            </button>
          </div>
        </div>

        <div className="results-hero-chips">
          <div className="hero-chip">
            <span>Total Attempts</span>
            <strong>{stats.attempts}</strong>
          </div>
          <div className="hero-chip">
            <span>Best Score</span>
            <strong>{heroStats.bestPercent}%</strong>
          </div>
          <div className="hero-chip">
            <span>Avg Accuracy</span>
            <strong>{heroStats.avgAccuracy}%</strong>
          </div>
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
                <p>
                  {latestResult.date} · {latestResult.timeTaken}
                </p>
              </div>

              <StatusBadge status={latestResult.status} />
            </div>

            <div className="latest-result-body">
              <div className="score-overview">
                <div
                  className="score-ring"
                  style={{ "--score-progress": `${scorePercentage * 3.6}deg` }}
                >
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
                    <div
                      className="accuracy-fill"
                      style={{ width: `${latestResult.accuracy ?? 0}%` }}
                    />
                  </div>

                  <span className="score-details-caption">
                    Based on attempted questions
                  </span>
                </div>
              </div>

              <div className="performance-metrics">
                <div className="performance-metric correct">
                  <strong>{latestResult.correct}</strong>
                  <span>Correct</span>
                </div>

                <div className="performance-metric wrong">
                  <strong>{latestResult.wrong}</strong>
                  <span>Wrong</span>
                </div>

                <div className="performance-metric skipped">
                  <strong>{latestResult.skipped}</strong>
                  <span>Skipped</span>
                </div>
              </div>
            </div>

            <div className="latest-result-footer">
              <span>
                <i className="footer-indicator" />
                Result summary
              </span>

              <button type="button" onClick={() => toggleDetails(latestResult.id)}>
                {expandedId === latestResult.id
                  ? "Hide Details"
                  : "View Full Details"}
                <span>→</span>
              </button>
            </div>

            {expandedId === latestResult.id && (
              <div className="latest-expanded-details">
                <div className="expanded-detail-item">
                  <span>Rank</span>
                  <strong>{latestResult.rank}</strong>
                </div>

                <div className="expanded-detail-item">
                  <span>Percentile</span>
                  <strong>{latestResult.percentile}%</strong>
                </div>

                <div className="expanded-detail-item">
                  <span>Time Taken</span>
                  <strong>{latestResult.timeTaken}</strong>
                </div>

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

          <p className="quick-stats-hint">
            Tap any card to see those exams in Recent Results.
          </p>

          <div className="quick-stats-grid">
            {statConfig.map((s) => (
              <StatCard
                key={s.key}
                label={s.label}
                value={stats[s.key]}
                note={s.note}
                type={s.key}
                icon={s.icon}
                active={activeStat === s.key}
                onClick={() => handleStatClick(s)}
              />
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
            <span>
              Showing <strong>{activeStatConfig.label}</strong> from Quick Stats
            </span>
            <button type="button" onClick={resetFilters}>
              Show all ×
            </button>
          </div>
        )}

        <div className="results-toolbar">
          <div className="results-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search exam name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="results-filter-group">
            <select
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              aria-label="Filter by exam"
            >
              {examFilters.map((filter) => (
                <option key={filter} value={filter}>
                  {filter}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setActiveStat(null);
              }}
              aria-label="Filter by status"
            >
              {statusFilters.map((filter) => (
                <option key={filter} value={filter}>
                  {filter}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="results-table-container">
          <table className="results-table">
            <thead>
              <tr>
                <th>EXAM NAME</th>
                <th>DATE</th>
                <th>SCORE</th>
                <th>ACCURACY</th>
                <th>STATUS</th>
                <th className="action-column">ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredResults.length > 0 ? (
                filteredResults.map((result) => (
                  <React.Fragment key={result.id}>
                    <tr
                      className={`result-table-row ${
                        expandedId === result.id ? "is-open" : ""
                      }`}
                      id={`result-row-${result.id}`}
                    >
                      <td>
                        <div className="table-exam-cell">
                          <span
                            className={`table-exam-icon ${result.exam.toLowerCase()}`}
                          >
                            {result.exam}
                          </span>

                          <div>
                            <strong>{result.examName}</strong>
                            <small>{result.exam} Examination</small>
                          </div>
                        </div>
                      </td>

                      <td className="table-date">{result.date}</td>

                      <td>
                        <strong className="table-score">
                          {result.score === null
                            ? "—"
                            : `${result.score}/${result.totalMarks}`}
                        </strong>
                      </td>

                      <td>
                        <span className="table-accuracy">
                          {result.accuracy === null ? "—" : `${result.accuracy}%`}
                        </span>
                      </td>

                      <td>
                        <StatusBadge status={result.status} />
                      </td>

                      <td className="action-column">
                        <button
                          type="button"
                          className="table-view-btn"
                          onClick={() => toggleDetails(result.id)}
                        >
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
                              <div>
                                <span>Correct Answers</span>
                                <strong className="green-text">{result.correct}</strong>
                              </div>

                              <div>
                                <span>Wrong Answers</span>
                                <strong className="red-text">{result.wrong}</strong>
                              </div>

                              <div>
                                <span>Skipped</span>
                                <strong className="orange-text">{result.skipped}</strong>
                              </div>

                              <div>
                                <span>Time Taken</span>
                                <strong>{result.timeTaken}</strong>
                              </div>

                              <div>
                                <span>Rank</span>
                                <strong>{result.rank}</strong>
                              </div>

                              <div>
                                <span>Percentile</span>
                                <strong>
                                  {result.percentile === "—"
                                    ? "—"
                                    : `${result.percentile}%`}
                                </strong>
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
                      <button type="button" onClick={resetFilters}>
                        Clear Filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="results-table-footer">
          <span>
            Showing {filteredResults.length} of {results.length} results
          </span>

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
              <button
                type="button"
                className="modal-btn secondary"
                onClick={() => setShowOverview(false)}
              >
                Close
              </button>
              <button
                type="button"
                className="modal-btn primary"
                onClick={() => {
                  setShowOverview(false);
                  resetFilters();
                  scrollToSection("recent-results");
                }}
              >
                View All Results
              </button>
            </>
          }
        >
          <div className="overview-tiles">
            <div className="overview-tile">
              <span>Total Attempts</span>
              <strong>{stats.attempts}</strong>
            </div>
            <div className="overview-tile">
              <span>Best Score</span>
              <strong>{heroStats.bestPercent}%</strong>
            </div>
            <div className="overview-tile">
              <span>Average Score</span>
              <strong>{overview.avgScore}%</strong>
            </div>
            <div className="overview-tile">
              <span>Avg Accuracy</span>
              <strong>{heroStats.avgAccuracy}%</strong>
            </div>
            <div className="overview-tile">
              <span>Pass Rate</span>
              <strong>{overview.passRate}%</strong>
            </div>
          </div>

          <div className="overview-columns">
            <div className="overview-block">
              <h4>Score by Exam</h4>
              <div className="overview-bars">
                {results.map((r) => {
                  const pct = percentOf(r);
                  return (
                    <div className="overview-bar-item" key={r.id}>
                      <div className="subject-performance-heading">
                        <span>{r.examName}</span>
                        <strong>{pct === null ? "Pending" : `${pct}%`}</strong>
                      </div>
                      <div className="subject-progress-track">
                        <div
                          className={`subject-progress-fill ${r.status.toLowerCase()}`}
                          style={{ width: `${pct ?? 0}%` }}
                        />
                      </div>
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
                    <div className="subject-performance-heading">
                      <span>{s.name}</span>
                      <strong>{s.percent}%</strong>
                    </div>
                    <div className="subject-progress-track">
                      <div
                        className="subject-progress-fill"
                        style={{ width: `${s.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="overview-block">
            <h4>Overall Answers</h4>
            <div className="performance-metrics">
              <div className="performance-metric correct">
                <strong>{overview.totalCorrect}</strong>
                <span>Correct</span>
              </div>
              <div className="performance-metric wrong">
                <strong>{overview.totalWrong}</strong>
                <span>Wrong</span>
              </div>
              <div className="performance-metric skipped">
                <strong>{overview.totalSkipped}</strong>
                <span>Skipped</span>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
}