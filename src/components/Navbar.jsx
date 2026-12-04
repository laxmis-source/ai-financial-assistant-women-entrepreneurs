import { useState } from 'react';
import Logo from './Logo.jsx';
import './Navbar.css';

export default function Navbar({ onOpenDashboard }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = () => {
    setMenuOpen(false);
  };

  const handleDashboardClick = (event) => {
    if (onOpenDashboard) {
      event.preventDefault();
      setMenuOpen(false);
      onOpenDashboard();
    }
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#top" className="navbar-brand" aria-label="FinSakhi Home">
          <Logo showTagline />
        </a>

        <nav className="navbar-links" aria-label="Primary navigation">
          <a href="#features" className="nav-link">
            Features
          </a>
          <a href="#for-you" className="nav-link">
            Who It&apos;s For
          </a>
          <a href="#about" className="nav-link">
            About
          </a>
        </nav>

        <div className="navbar-actions">
          <a
            href="#dashboard"
            className="btn btn-secondary nav-btn"
            onClick={handleDashboardClick}
          >
            Login
          </a>
          <a
            href="#dashboard"
            className="btn btn-primary nav-btn"
            onClick={handleDashboardClick}
          >
            Get Started
          </a>
        </div>

        <button
          type="button"
          className="menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="menu-bar" />
          <span className="menu-bar" />
          <span className="menu-bar" />
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-drawer">
          <nav className="mobile-links" aria-label="Mobile navigation">
            <a href="#features" className="mobile-link" onClick={handleNavClick}>
              Features
            </a>
            <a href="#for-you" className="mobile-link" onClick={handleNavClick}>
              Who It&apos;s For
            </a>
            <a href="#about" className="mobile-link" onClick={handleNavClick}>
              About
            </a>
          </nav>
          <div className="mobile-actions">
            <a
              href="#dashboard"
              className="btn btn-secondary"
              onClick={handleDashboardClick}
            >
              Login
            </a>
            <a
              href="#dashboard"
              className="btn btn-primary"
              onClick={handleDashboardClick}
            >
              Get Started
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
