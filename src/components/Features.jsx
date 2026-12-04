import './Features.css';

const FEATURES = [
  {
    id: 'income-tracking',
    title: 'Income Tracking',
    description:
      'Record daily earnings from cash, UPI, or custom orders in seconds so you always know how much your business brought in.',
    tag: 'Daily Sales',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3v18m0-18c-3.5 0-6 2-6 4.5S8.5 12 12 12s6 2 6 4.5S15.5 21 12 21"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 7h14" />
      </svg>
    ),
  },
  {
    id: 'expense-management',
    title: 'Expense Management',
    description:
      'Keep raw materials, shop supplies, packaging, and utility bills neatly organized in one calm place instead of scattered notebooks.',
    tag: 'Cost Control',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 15h4" />
      </svg>
    ),
  },
  {
    id: 'financial-reports',
    title: 'Financial Reports',
    description:
      'View clear monthly profit summaries and spending patterns in plain, friendly language—no accounting background required.',
    tag: 'Clear Insights',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 19h16" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 15v-4" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15V7" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 15v-6" />
      </svg>
    ),
  },
  {
    id: 'ai-assistance',
    title: 'AI Assistance',
    description:
      'Ask FinSakhi questions anytime—from pricing handmade items to planning festive inventory—and get practical, step-by-step guidance.',
    tag: 'Smart Companion',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19 15l.9 2.1 2.1.9-2.1.9L19 21l-.9-2.1-2.1-.9 2.1-.9L19 15z"
        />
      </svg>
    ),
  },
];

export default function Features() {
  return (
    <section id="features" className="features-section">
      <div className="container">
        <div className="features-header">
          <span className="section-badge">Core Features</span>
          <h2 className="features-heading">
            Designed to make everyday money management effortless
          </h2>
          <p className="features-subtitle">
            Whether you run a home kitchen, boutique, tailoring studio, or
            neighborhood kirana shop, FinSakhi brings clarity to every rupee.
          </p>
        </div>

        <div className="features-grid">
          {FEATURES.map((feature) => (
            <article key={feature.id} className="feature-card">
              <div className="feature-card-top">
                <div className="feature-icon" aria-hidden="true">
                  {feature.icon}
                </div>
                <span className="feature-tag">{feature.tag}</span>
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
