import './Hero.css';

export default function Hero({ onOpenDashboard }) {
  const handleDashboardClick = (event) => {
    if (onOpenDashboard) {
      event.preventDefault();
      onOpenDashboard();
    }
  };

  return (
    <section id="top" className="hero">
      <div className="hero-glow hero-glow-left" aria-hidden="true" />
      <div className="hero-glow hero-glow-right" aria-hidden="true" />

      <div className="container hero-grid">
        <div className="hero-content">
          <span className="section-badge">
            Built for Women Entrepreneurs in India
          </span>

          <h1 className="hero-heading">
            Manage your business finances with confidence.
          </h1>

          <p className="hero-intro">
            FinSakhi is your thoughtful AI financial assistant, crafted for women
            running home-based ventures and small retail businesses. Keep track
            of daily income, organize expenses, and get clear financial guidance
            without complex jargon or messy spreadsheets.
          </p>

          <div className="hero-buttons">
            <a
              href="#dashboard"
              className="btn btn-primary"
              onClick={handleDashboardClick}
            >
              Get Started
            </a>
            <a
              href="#dashboard"
              className="btn btn-secondary"
              onClick={handleDashboardClick}
            >
              Login
            </a>
          </div>

          <div className="hero-highlights">
            <div className="hero-highlight-item">
              <span className="highlight-dot" aria-hidden="true" />
              <span>Simple daily tracking</span>
            </div>
            <div className="hero-highlight-item">
              <span className="highlight-dot" aria-hidden="true" />
              <span>Clear profit summaries</span>
            </div>
            <div className="hero-highlight-item">
              <span className="highlight-dot" aria-hidden="true" />
              <span>Friendly AI guidance</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div
            className="preview-card"
            aria-label="Illustration of FinSakhi business overview"
          >
            <div className="preview-card-header">
              <div>
                <p className="preview-label">Business Overview</p>
                <h2 className="preview-title">Your Calm Financial Space</h2>
              </div>
              <span className="preview-pill">Monthly View</span>
            </div>

            <div className="preview-metrics">
              <div className="metric-box metric-income">
                <span className="metric-name">Income Tracking</span>
                <strong className="metric-desc">Daily cash &amp; UPI sales</strong>
              </div>
              <div className="metric-box metric-expense">
                <span className="metric-name">Expense Log</span>
                <strong className="metric-desc">Stock, supplies &amp; bills</strong>
              </div>
            </div>

            <div className="preview-report-bar">
              <div className="report-bar-header">
                <span>Financial Clarity</span>
                <span className="report-tag">Plain Language</span>
              </div>
              <div className="report-progress-track" aria-hidden="true">
                <div className="report-progress-fill" />
              </div>
              <p className="report-caption">
                See where your money comes from and where it goes at a glance.
              </p>
            </div>

            <div className="preview-assistant-box">
              <div className="assistant-badge">Sakhi AI Tip</div>
              <p className="assistant-message">
                &ldquo;Ask questions anytime to plan stock purchases, price your
                products fairly, and build steady savings.&rdquo;
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
