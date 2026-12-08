import React from "react";
import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <main className="welcome-page">
      <nav className="navbar">
        <a className="brand" href="/"><span className="brand-logo">E</span>Examportal</a>
        <div className="nav-links"><a href="#features">Features</a><Link className="nav-login" to="/login">Log in</Link></div>
      </nav>
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR EXAM PREPARATION STARTS HERE</div>
          <h1>Prepare smarter.<br /><span>Achieve more.</span></h1>
          <p className="hero-description">Build confidence with focused practice, clear progress tracking, and preparation tools designed to help you reach your goals.</p>
          <div className="hero-actions"><Link className="primary-btn" to="/signup">Get started <span>?</span></Link><a className="outline-btn" href="#features">Explore features</a></div>
          <div className="trust-line"><span className="trust-check">?</span>Practice at your pace <span className="trust-divider">•</span>Track your progress</div>
        </div>
        <div className="hero-visual" aria-hidden="true"><div className="visual-glow" /><span className="sparkle sparkle-one">?</span><span className="sparkle sparkle-two">?</span><div className="main-illustration"><div className="illustration-circle"><span className="graduation-cap">??</span></div><div className="illustration-book"><span>YOUR GOAL</span><strong>SUCCESS</strong></div></div><div className="floating-card top-card"><span className="floating-icon">??</span><div><strong>Keep learning</strong><small>One step at a time</small></div></div><div className="floating-card bottom-card"><span className="success-icon">?</span><div><strong>Progress made</strong><small>Ready for your next goal</small></div></div></div>
      </section>
      <section className="features-section" id="features"><div className="section-heading"><span>BUILT FOR YOUR JOURNEY</span><h2>Everything you need to prepare</h2><p>Make every study session count with tools that keep you focused.</p></div><div className="feature-grid"><article className="feature-card"><span className="feature-icon purple">??</span><h3>Focused practice</h3><p>Practice with questions designed around your exam goals.</p></article><article className="feature-card"><span className="feature-icon orange">??</span><h3>Plan your study</h3><p>Organize your preparation and keep moving forward.</p></article><article className="feature-card"><span className="feature-icon green">??</span><h3>See your progress</h3><p>Review your results and understand where to focus next.</p></article></div></section>
      <footer className="footer"><span>© Examportal</span><span>Prepare smarter. Practice better.</span></footer>
    </main>
  );
}
