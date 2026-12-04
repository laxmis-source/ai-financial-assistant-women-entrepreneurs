import Logo from './Logo.jsx';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Logo showTagline />
          <p className="footer-note">
            Supporting women-led home businesses and small retail ventures across
            India with calm, approachable financial clarity.
          </p>
        </div>

        <div className="footer-links">
          <a href="#features">Features</a>
          <a href="#for-you">Who It&apos;s For</a>
          <a href="#about">About</a>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>&copy; {new Date().getFullYear()} FinSakhi &ndash; AI Financial Assistant</p>
      </div>
    </footer>
  );
}
