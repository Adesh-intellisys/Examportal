import React, { useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Results.css";

/* Change these paths if your routes are different */
const menuItems = [
  { label: "Dashboard", icon: "⌂", path: "/student/dashboard" },
  { label: "Profile", icon: "♟", path: "/student/profile" },
  { label: "My Exams", icon: "▣", path: "/student/my-exams" },
  { label: "Preparation", icon: "◫", path: "/student/preparation" },
  { label: "Mock Tests", icon: "▤", path: "/student/mock-tests" },
  { label: "Practice Questions", icon: "?", path: "/student/practice-questions" },
  { label: "Results", icon: "▥", path: "/student/results" },
  { label: "History", icon: "◷", path: "/student/history" },
  { label: "Bookmarks", icon: "◆", path: "/student/bookmarks" },
];

const NOTIFICATION_COUNT = 3;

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

function ResultsSidebar({ open, onClose, onLogout }) {
  return (
    <aside className={`rs-sidebar${open ? " open" : ""}`}>
      <div className="rs-brand">
        <img src={`${import.meta.env.BASE_URL}exam-hub-logo.png`} alt="Exam Hub" />
      </div>

      <nav className="rs-nav" aria-label="Student menu">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) => `rs-link${isActive ? " active" : ""}`}
          >
            <span className="rs-link-icon" aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}

        <button type="button" className="rs-link rs-logout" onClick={onLogout}>
          <span className="rs-link-icon" aria-hidden="true">⇥</span>
          <span>Logout</span>
        </button>
      </nav>
    </aside>
  );
}

function ResultsTopbar({ user, search, onSearch, onMenuClick }) {
  const navigate = useNavigate();
  const [photoFailed, setPhotoFailed] = useState(false);
  const userName = user?.name || "Vedika Sapkal";
  const photo = user?.avatar || `${import.meta.env.BASE_URL}vedika.jpg`;

  return (
    <header className="rs-topbar">
      <button type="button" className="rs-menu-btn" onClick={onMenuClick} aria-label="Open menu">
        ☰
      </button>

      <label className="rs-search">
        <span className="rs-search-icon" aria-hidden="true">⌕</span>
        <input
          type="search"
          placeholder="Search exams, tests, topics..."
          aria-label="Search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </label>

      <button
        type="button"
        className="rs-bell"
        aria-label="Notifications"
        onClick={() => navigate("/student/notifications")}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>
        <span className="rs-badge">{NOTIFICATION_COUNT}</span>
      </button>

      <button type="button" className="rs-profile" onClick={() => navigate("/student/profile")}>
        <span className="rs-avatar">
          {photoFailed ? (
            userName.charAt(0).toUpperCase()
          ) : (
            <img src={photo} alt="" onError={() => setPhotoFailed(true)} />
          )}
        </span>
        <span className="rs-name">{userName}</span>
        <span className="rs-caret" aria-hidden="true">v</span>
      </button>
    </header>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`result-status ${status.toLowerCase()}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
}

function StatCard({ label, value, note, type }) {
  return (
    <div className={`result-stat-card ${type}`}>
      <div className="stat-card-top">
        <span>{label}</span>
        <span className="stat-card-icon">
          {type === "attempts" ? "▤" :
            type === "passed" ? "✓" :
              type === "failed" ? "×" : "◷"}
        </span>
      </div>

      <div className="stat-card-value">{value}</div>
      <div className="stat-card-note">{note}</div>
    </div>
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
        const percentage = Math.round(
          (subject.score / subject.total) * 100
        );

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

export default function Results() {
  const [results] = useState(sampleResults);
  const [examFilter, setExamFilter] = useState("All Exams");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/login");
  };

  const latestResult = results[0];

  const stats = useMemo(() => ({
    attempts: results.length,
    passed: results.filter((item) => item.status === "Passed").length,
    failed: results.filter((item) => item.status === "Failed").length,
    pending: results.filter((item) => item.status === "Pending").length,
  }), [results]);

  const filteredResults = useMemo(() => {
    return results.filter((result) => {
      const matchesExam =
        examFilter === "All Exams" || result.exam === examFilter;

      const matchesStatus =
        statusFilter === "All Status" || result.status === statusFilter;

      const matchesSearch =
        result.examName.toLowerCase().includes(search.toLowerCase().trim());

      return matchesExam && matchesStatus && matchesSearch;
    });
  }, [results, examFilter, statusFilter, search]);

  const toggleDetails = (id) => {
    setExpandedId((current) => current === id ? null : id);
  };

  const scorePercentage = latestResult.score !== null
    ? Math.min(
        100,
        Math.round((latestResult.score / latestResult.totalMarks) * 100)
      )
    : 0;

  return (
    <div className="rs-shell">
      <ResultsSidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onLogout={handleLogout}
      />

      {menuOpen && <div className="rs-backdrop" onClick={() => setMenuOpen(false)} />}

      <div className="rs-main">
        <ResultsTopbar
          user={null}
          search={search}
          onSearch={setSearch}
          onMenuClick={() => setMenuOpen(true)}
        />

        <main className="results-page">
          {/* PAGE HEADER */}
          <header className="results-page-header">
            <div>
              <div className="results-breadcrumb">
                Student Portal <span>/</span> Results
              </div>

              <h1>My Results</h1>

              <p>
                Track your exam performance, review scores and monitor your progress.
              </p>
            </div>

            <button
              className="performance-overview-btn"
              onClick={() => {
                document
                  .getElementById("performance-summary")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Performance Overview <span>↗</span>
            </button>
          </header>

          {/* LATEST RESULT + QUICK SUMMARY */}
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
                  <div className="exam-avatar">
                    {latestResult.exam}
                  </div>

                  <div>
                    <h3>{latestResult.examName}</h3>
                    <p>{latestResult.date} · {latestResult.timeTaken}</p>
                  </div>

                  <StatusBadge status={latestResult.status} />
                </div>

                <div className="latest-result-body">
                  <div className="score-overview">
                    <div
                      className="score-ring"
                      style={{
                        "--score-progress": `${scorePercentage * 3.6}deg`,
                      }}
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

                  <button onClick={() => toggleDetails(latestResult.id)}>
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
                <span className="stats-menu-dot">•••</span>
              </div>

              <div className="quick-stats-grid">
                <StatCard
                  label="Total Attempts"
                  value={stats.attempts}
                  note="Exams attempted"
                  type="attempts"
                />

                <StatCard
                  label="Passed"
                  value={stats.passed}
                  note="Successful attempts"
                  type="passed"
                />

                <StatCard
                  label="Failed"
                  value={stats.failed}
                  note="Need more practice"
                  type="failed"
                />

                <StatCard
                  label="Pending"
                  value={stats.pending}
                  note="Awaiting results"
                  type="pending"
                />
              </div>
            </aside>
          </section>

          {/* RECENT RESULTS */}
          <section className="recent-results-section">
            <div className="recent-results-heading">
              <div>
                <h2>Recent Results</h2>
                <p>Review your previous exam attempts and scores.</p>
              </div>

              <span className="total-records">
                {filteredResults.length} Records
              </span>
            </div>

            {/* FILTER TOOLBAR */}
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
                  onChange={(e) => setStatusFilter(e.target.value)}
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

            {/* RESULTS TABLE */}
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
                        <tr className="result-table-row">
                          <td>
                            <div className="table-exam-cell">
                              <span className={`table-exam-icon ${result.exam.toLowerCase()}`}>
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
                              {result.accuracy === null
                                ? "—"
                                : `${result.accuracy}%`}
                            </span>
                          </td>

                          <td>
                            <StatusBadge status={result.status} />
                          </td>

                          <td className="action-column">
                            <button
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
                                    <strong className="green-text">
                                      {result.correct}
                                    </strong>
                                  </div>

                                  <div>
                                    <span>Wrong Answers</span>
                                    <strong className="red-text">
                                      {result.wrong}
                                    </strong>
                                  </div>

                                  <div>
                                    <span>Skipped</span>
                                    <strong className="orange-text">
                                      {result.skipped}
                                    </strong>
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
                          <button
                            onClick={() => {
                              setSearch("");
                              setExamFilter("All Exams");
                              setStatusFilter("All Status");
                            }}
                          >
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
        </main>
      </div>
    </div>
  );
}
