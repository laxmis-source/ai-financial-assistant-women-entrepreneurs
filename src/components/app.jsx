
import { useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Features from './components/Features.jsx';
import Footer from './components/Footer.jsx';
import Dashboard from './components/Dashboard.jsx';

import {
  TRANSACTIONS_STORAGE_KEY,
  hasStoredTransactions,
  loadStoredTransactions,
  saveTransactions,
} from './utils/transactionStorage.js';

import './App.css';

const BUSINESS_TYPES = [
  {
    title: 'Home-Based Businesses',
    description:
      'Ideal for tiffin services, home bakeries, tailoring, handicrafts, and beauty studios working from home.',
  },
  {
    title: 'Small Retail Shops',
    description:
      'Built for neighborhood boutiques, kirana stores, stationery shops, and local retail counters.',
  },
  {
    title: 'Growing Women Founders',
    description:
      'Helpful for anyone transitioning from paper registers to clear, stress-free digital financial records.',
  },
];

export default function App() {
  const [activePage, setActivePage] = useState(() =>
    window.location.hash === '#dashboard' ? 'dashboard' : 'landing'
  );

  const [transactions, setTransactions] = useState(() =>
    loadStoredTransactions()
  );

  const transactionsRef = useRef(transactions);
  transactionsRef.current = transactions;

  useEffect(() => {
    if (activePage === 'dashboard' && hasStoredTransactions()) {
      setTransactions(loadStoredTransactions());
    }
  }, [activePage]);

  useEffect(() => {
    const handleStorageSync = (event) => {
      if (event.key === TRANSACTIONS_STORAGE_KEY) {
        setTransactions(loadStoredTransactions());
      }
    };

    window.addEventListener('storage', handleStorageSync);

    return () => {
      window.removeEventListener('storage', handleStorageSync);
    };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(
        window.location.hash === '#dashboard' ? 'dashboard' : 'landing'
      );
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const openDashboard = () => {
    if (window.location.hash !== '#dashboard') {
      window.location.hash = 'dashboard';
    }

    setActivePage('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLanding = () => {
    if (window.location.hash === '#dashboard') {
      window.history.pushState(null, '', window.location.pathname);
    }

    setActivePage('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Add a new transaction
  const handleAddTransaction = (newTransaction) => {
    const updatedTransactions = [
      newTransaction,
      ...transactionsRef.current,
    ];

    transactionsRef.current = updatedTransactions;
    saveTransactions(updatedTransactions);
    setTransactions(updatedTransactions);
  };

  // Update an existing transaction
  const handleUpdateTransaction = (updatedTransaction) => {
    const updatedTransactions = transactionsRef.current.map(
      (transaction) =>
        transaction.id === updatedTransaction.id
          ? updatedTransaction
          : transaction
    );

    transactionsRef.current = updatedTransactions;
    saveTransactions(updatedTransactions);
    setTransactions(updatedTransactions);
  };

  // Delete a transaction
  const handleDeleteTransaction = (transactionId) => {
    const updatedTransactions = transactionsRef.current.filter(
      (transaction) => transaction.id !== transactionId
    );

    transactionsRef.current = updatedTransactions;
    saveTransactions(updatedTransactions);
    setTransactions(updatedTransactions);
  };

  // Display Dashboard
  if (activePage === 'dashboard') {
    return (
      <Dashboard
        transactions={transactions}
        onAddTransaction={handleAddTransaction}
        onUpdateTransaction={handleUpdateTransaction}
        onDeleteTransaction={handleDeleteTransaction}
        onBackToHome={openLanding}
      />
    );
  }

  // Display Landing Page
  return (
    <div className="app-shell">
      <Navbar onOpenDashboard={openDashboard} />

      <main>
        <Hero onOpenDashboard={openDashboard} />

        <Features />

        <section id="for-you" className="audience-section">
          <div className="container">
            <div className="audience-header">
              <span className="section-badge">
                Who It's For
              </span>

              <h2 className="audience-heading">
                Built around the way you work every day
              </h2>
            </div>

            <div className="audience-grid">
              {BUSINESS_TYPES.map((item) => (
                <article
                  key={item.title}
                  className="audience-card"
                >
                  <h3 className="audience-card-title">
                    {item.title}
                  </h3>

                  <p className="audience-card-text">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="cta-section">
          <div className="container">
            <div className="cta-card">
              <span className="section-badge">
                Simple. Calm. Reliable.
              </span>

              <h2 className="cta-heading">
                Ready to bring clarity to your business finances?
              </h2>

              <p className="cta-text">
                FinSakhi is being built step by step to be a trusted
                financial partner for women entrepreneurs across India.
              </p>

              <div className="cta-actions">
                <a
                  href="#dashboard"
                  className="btn btn-primary"
                  onClick={(event) => {
                    event.preventDefault();
                    openDashboard();
                  }}
                >
                  Get Started
                </a>

                <a
                  href="#dashboard"
                  className="btn btn-secondary"
                  onClick={(event) => {
                    event.preventDefault();
                    openDashboard();
                  }}
                >
                  Login
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
