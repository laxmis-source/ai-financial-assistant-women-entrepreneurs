import './Logo.css';

export default function Logo({ showTagline = false }) {
  return (
    <div className="finsakhi-logo">
      <div className="finsakhi-logo-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="40" height="40" rx="12" fill="#F7E7E4" />
          <path
            d="M20 8C16.2 12.2 14.5 16.4 14.5 20.5C14.5 24.4 17 27.5 20 28.5C23 27.5 25.5 24.4 25.5 20.5C25.5 16.4 23.8 12.2 20 8Z"
            fill="#C4847C"
          />
          <path
            d="M11 16.5C11 21.5 14 25.8 18.8 27.8C16.2 24.5 15.2 20.2 15.8 15.5C13.6 15.2 12.1 15.7 11 16.5Z"
            fill="#3B2820"
            fillOpacity="0.82"
          />
          <path
            d="M29 16.5C29 21.5 26 25.8 21.2 27.8C23.8 24.5 24.8 20.2 24.2 15.5C26.4 15.2 27.9 15.7 29 16.5Z"
            fill="#3B2820"
            fillOpacity="0.82"
          />
          <circle cx="20" cy="31" r="2" fill="#3B2820" />
        </svg>
      </div>
      <div className="finsakhi-logo-text">
        <span className="finsakhi-brand-name">FinSakhi</span>
        {showTagline && (
          <span className="finsakhi-brand-tagline">AI Financial Assistant</span>
        )}
      </div>
    </div>
  );
}
