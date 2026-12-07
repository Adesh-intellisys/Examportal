import "../styles/adh.css";

const features = [
  {
    number: "01",
    title: "Practice with purpose",
    description:
      "Prepare with focused tests and questions designed around your exam goals.",
    icon: "✳",
  },
  {
    number: "02",
    title: "Understand your progress",
    description:
      "Review your results and spot the topics that deserve more attention.",
    icon: "↗",
  },
  {
    number: "03",
    title: "Stay on schedule",
    description:
      "Keep your upcoming exams and study plans in one clear place.",
    icon: "◷",
  },
];

export default function HomePage() {
  return (
    <main className="welcome-page">
      <header className="welcome-header">
        <a className="brand" href="/" aria-label="Examportal home">
          <span className="brand-mark">E</span>
          <span>examportal</span>
        </a>

        <nav className="welcome-nav" aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </nav>

        <div className="header-actions">
          <a className="login-link" href="/bookmarks">
            Bookmarks
          </a>
          <a className="login-link" href="/login">
            Log in
          </a>
          <a className="button button-small" href="/signup">
            Get started <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            YOUR NEXT CHAPTER STARTS HERE
          </div>

          <h1 id="hero-title">
            Prepare with
            <br />
            <span>confidence.</span>
          </h1>

          <p className="hero-description">
            A smarter place to prepare for your exams. Practice, track your
            progress, and move closer to the result you’re working for.
          </p>

          <div className="hero-actions">
            <a className="button" href="/signup">
              Start preparing <span aria-hidden="true">→</span>
            </a>
            <a className="text-link" href="/login">
              I already have an account
            </a>
          </div>

          <div className="hero-note">
            <span className="note-check">✓</span>
            Your preparation, organized in one place
          </div>
        </div>

        <div className="hero-art" aria-label="Study progress preview">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />

          <div className="floating-label label-top">
            <span className="label-icon">✦</span>
            Small steps. Real progress.
          </div>

          <div className="study-card">
            <div className="card-topline">
              <span className="card-kicker">YOUR STUDY SPACE</span>
              <span className="live-dot" />
            </div>

            <div className="progress-ring">
              <div className="ring-inner">
                <span className="ring-value">72%</span>
                <span className="ring-label">PROGRESS</span>
              </div>
            </div>

            <div className="card-divider" />

            <div className="study-stats">
              <div>
                <span className="stat-value">24</span>
                <span className="stat-label">Tests taken</span>
              </div>
              <div className="stat-separator" />
              <div>
                <span className="stat-value">08</span>
                <span className="stat-label">Days to exam</span>
              </div>
            </div>

            <div className="next-step">
              <span className="next-step-icon">↗</span>
              <span>
                <strong>Keep your momentum</strong>
                <small>Your next practice session is ready</small>
              </span>
              <span className="next-arrow">→</span>
            </div>
          </div>

          <div className="floating-label label-bottom">
            <span className="streak-icon">✦</span>
            One focused session at a time
          </div>

          <span className="spark spark-one">✦</span>
          <span className="spark spark-two">✧</span>
          <span className="spark spark-three">✦</span>
        </div>
      </section>

      <section className="trust-strip" aria-label="What you can do">
        <span>BUILT FOR YOUR PREPARATION</span>
        <div className="trust-items">
          <span><i>✓</i> Practice tests</span>
          <span><i>✓</i> Progress insights</span>
          <span><i>✓</i> Exam planning</span>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="section-heading" id="how-it-works">
          <div>
            <div className="eyebrow">A CLEARER WAY TO PREPARE</div>
            <h2>Everything you need to move forward.</h2>
          </div>
          <p>
            Make your study time count with tools that help you stay focused
            from your first practice session to exam day.
          </p>
        </div>

        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.number}>
              <div className="feature-card-top">
                <span className="feature-icon">{feature.icon}</span>
                <span className="feature-number">{feature.number}</span>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <span className="feature-arrow" aria-hidden="true">↗</span>
            </article>
          ))}
        </div>
      </section>

      <footer className="welcome-footer">
        <a className="brand footer-brand" href="/">
          <span className="brand-mark">E</span>
          <span>examportal</span>
        </a>
        <span>Make your next step a confident one.</span>
      </footer>
    </main>
  );
}