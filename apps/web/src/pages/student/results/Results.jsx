import React from "react";
import "../../../styles/results.css";

const tests = [
  { name: "Full Mock Test 03", subject: "JEE Main · Full length", date: "02 Nov 2026", score: 92, rank: "Top 8%", color: "#6c3ce9" },
  { name: "Physics Chapter Test", subject: "JEE Main · Physics", date: "29 Oct 2026", score: 86, rank: "Top 14%", color: "#139a5b" },
  { name: "Chemistry Practice Set", subject: "JEE Main · Chemistry", date: "25 Oct 2026", score: 78, rank: "Top 22%", color: "#e8680c" },
];

const subjects = [
  { name: "Physics", score: 86, color: "#139a5b" },
  { name: "Chemistry", score: 78, color: "#e8680c" },
  { name: "Mathematics", score: 74, color: "#6c3ce9" },
];

export default function Results() {
  return (
    <main className="results-page">
      <header className="results-heading"><div><span>DEMO PERFORMANCE</span><h1>Your Results</h1><p>JEE Main · Performance overview</p></div><select aria-label="Choose exam"><option>JEE Main</option><option>NEET</option><option>CET</option></select></header>
      <section className="results-metrics">
        <article><small>Average score</small><strong>82<em>%</em></strong><span className="positive">↗ 6% this month</span></article>
        <article><small>Tests completed</small><strong>12</strong><span>Across 3 subjects</span></article>
        <article><small>Best score</small><strong>92<em>%</em></strong><span>Full Mock Test 03</span></article>
        <article><small>Accuracy</small><strong>86<em>%</em></strong><span className="positive">Above your average</span></article>
      </section>
      <section className="results-chart-card">
        <div className="results-section-head"><div><h2>Score trend</h2><p>Your latest test scores over time</p></div><span className="results-badge">+6% improvement</span></div>
        <div className="results-chart">
          <div className="chart-y"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div>
          <div className="chart-area">
            {[25, 50, 75, 100].map((mark) => <i key={mark} style={{ bottom: `${mark}%` }} />)}
            <div className="chart-bars">{tests.slice().reverse().map((test) => <div className="chart-bar-col" key={test.name}><strong>{test.score}%</strong><div className="chart-bar" style={{ height: `${test.score}%`, background: test.color }} /><span>{test.name.split(" ")[0]}</span></div>)}</div>
          </div>
        </div>
      </section>
      <section className="results-subject-card">
        <div className="results-section-head"><div><h2>Subject performance</h2><p>Average score by subject · sample data</p></div><span className="demo-label">DEMO</span></div>
        <div className="subject-bars">{subjects.map((subject, index) => <div className="subject-bar-row" key={subject.name} style={{ "--bar-delay": `${index * 120}ms` }}><strong>{subject.name}</strong><div className="subject-track"><i style={{ width: `${subject.score}%`, background: subject.color }} /></div><b>{subject.score}%</b></div>)}</div>
      </section>
      <section className="results-list">
        <div className="results-section-head"><div><h2>Recent test results</h2><p>Review your latest attempts</p></div><span className="demo-label">SAMPLE DATA</span></div>
        {tests.map((test) => <article className="result-row" key={test.name}><span className="result-check" style={{ background: test.color }}>✓</span><div className="result-info"><strong>{test.name}</strong><span>{test.subject} · {test.date}</span><small>{test.rank} percentile</small></div><div className="result-score"><strong>{test.score}%</strong><span>Score</span></div><span className="result-arrow">›</span></article>)}
      </section>
    </main>
  );
}
