import { useEffect, useState } from "react";

function getYearProgress(now) {
  const yearStart = new Date(now.getFullYear(), 0, 1).getTime();
  const nextYearStart = new Date(now.getFullYear() + 1, 0, 1).getTime();
  const remaining = Math.max(0, nextYearStart - now.getTime());
  const duration = nextYearStart - yearStart;
  return Math.min(100, Math.max(0, (remaining / duration) * 100));
}

function getClockParts(now) {
  return [
    { label: "HOUR", value: String(now.getHours()).padStart(2, "0") },
    { label: "MINUTE", value: String(now.getMinutes()).padStart(2, "0") },
    { label: "SECOND", value: String(now.getSeconds()).padStart(2, "0") },
    { label: "DAY", value: now.toLocaleDateString("en-GB", { weekday: "short" }).toUpperCase() },
    { label: "DATE", value: String(now.getDate()).padStart(2, "0") },
    { label: "YEAR", value: String(now.getFullYear()) },
  ];
}

export default function LandingPage({ onShowDeadlines, theme, onToggleTheme, isTransitioning = false }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const remaining = getYearProgress(now);
  const clockParts = getClockParts(now);

  return (
    <main className={`landing-page${isTransitioning ? " is-leaving" : ""}`}>
      <button
        type="button"
        className="landing-theme-toggle"
        onClick={onToggleTheme}
        aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      >
        {theme === "dark" ? "☀ Light" : "☾ Dark"}
      </button>

      <section className="landing-shell" aria-labelledby="landing-title">
        <header className="landing-heading">
          <p className="landing-kicker">MAKE EVERY MOMENT COUNT</p>
          <h1 id="landing-title" className="landing-wordmark">DEADLINE TRACKER</h1>
          <p className="landing-motto">Your time is valuable. Make every day count.</p>
        </header>

        <section className="time-section" aria-label="Live date and time">
          <h2 className="landing-section-title">THE YEAR, RIGHT NOW</h2>
          <div className="clock-grid">
            {clockParts.map((part) => (
              <div className="clock-tile" key={part.label}>
                <span className="clock-value">{part.value}</span>
                <span className="clock-label">{part.label}</span>
              </div>
            ))}
          </div>
          <p className="full-date" aria-live="off">
            {now.toLocaleDateString("en-GB", {
              weekday: "long", day: "numeric", month: "long", year: "numeric",
            })}
          </p>
        </section>

        <section className="year-section" aria-label="Year remaining">
          <div className="year-progress-heading">
            <h2 className="landing-section-title">YEAR REMAINING</h2>
            <strong className="year-percentage">{remaining.toFixed(2)}%</strong>
          </div>
          <div
            className="year-progress-track"
            role="progressbar"
            aria-label="Percentage of the current year remaining"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={Number(remaining.toFixed(2))}
          >
            <div className="year-progress-fill" style={{ width: `${remaining}%` }} />
          </div>
          <p className="year-caption">Time left to make this year matter.</p>
        </section>

        <button type="button" className="landing-cta" onClick={onShowDeadlines}>
          SHOW MY DEADLINES <span aria-hidden="true">→</span>
        </button>
        <p className="landing-footer">A little more focus. A lot more done.</p>
      </section>
      {isTransitioning && (
        <div className="auth-transition" role="status" aria-live="polite">
          <div className="auth-transition__content">
            <span className="auth-transition__spinner" aria-hidden="true" />
            <span>PREPARING YOUR WORKSPACE</span>
          </div>
        </div>
      )}
    </main>
  );
}
