
import { useEffect, useRef, useState } from 'react';

import { supabase } from './lib/supabaseClient';
import Auth from './components/Auth.jsx';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Features from './components/Features.jsx';
import Footer from './components/Footer.jsx';
import Dashboard from './components/Dashboard.jsx';

import {
  fetchTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction,
} from './utils/supabaseTransactions.js';

import {
  fetchBusinessProfile,
  saveBusinessProfile,
} from './utils/supabaseProfile.js';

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
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [businessProfile, setBusinessProfile] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [activePage, setActivePage] = useState('landing');

  const transactionsRef = useRef([]);

  useEffect(() => {
    let mounted = true;

    const loadUserData = async () => {
      setDataLoading(true);
      setErrorMessage('');

      try {
        const [records, profile] = await Promise.all([
          fetchTransactions(),
          fetchBusinessProfile(),
        ]);

        if (mounted) {
          transactionsRef.current = records;
          setTransactions(records);
          setBusinessProfile(profile);
        }
      } catch (error) {
        if (mounted) {
          setErrorMessage(error.message);
        }
      } finally {
        if (mounted) {
          setDataLoading(false);
        }
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (currentUser) {
        setActivePage('dashboard');

        if (
          event === 'SIGNED_IN' ||
          event === 'INITIAL_SESSION' ||
          event === 'TOKEN_REFRESHED'
        ) {
          loadUserData();
        }
      } else {
        transactionsRef.current = [];
        setTransactions([]);
        setBusinessProfile(null);
        setActivePage('landing');
        setDataLoading(false);
      }

      setAuthLoading(false);
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;

      if (error) {
        setErrorMessage(error.message);
      }

      const currentUser = data.session?.user ?? null;
      setUser(currentUser);
      setAuthLoading(false);

      if (currentUser) {
        loadUserData();
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const openDashboard = () => {
    if (user) {
      setActivePage('dashboard');
    } else {
      setActivePage('auth');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLanding = () => {
    setActivePage('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddTransaction = async (newTransaction) => {
    try {
      setErrorMessage('');

      const savedTransaction = await addTransaction(newTransaction);

      const updatedTransactions = [
        savedTransaction,
        ...transactionsRef.current,
      ];

      transactionsRef.current = updatedTransactions;
      setTransactions(updatedTransactions);
    } catch (error) {
      setErrorMessage(error.message);
      throw error;
    }
  };

  const handleUpdateTransaction = async (updatedTransaction) => {
    try {
      setErrorMessage('');

      const savedTransaction = await updateTransaction(updatedTransaction);

      const updatedTransactions = transactionsRef.current.map(
        (transaction) =>
          transaction.id === savedTransaction.id
            ? savedTransaction
            : transaction
      );

      transactionsRef.current = updatedTransactions;
      setTransactions(updatedTransactions);
    } catch (error) {
      setErrorMessage(error.message);
      throw error;
    }
  };

  const handleDeleteTransaction = async (transactionId) => {
    try {
      setErrorMessage('');

      await deleteTransaction(transactionId);

      const updatedTransactions = transactionsRef.current.filter(
        (transaction) => transaction.id !== transactionId
      );

      transactionsRef.current = updatedTransactions;
      setTransactions(updatedTransactions);
    } catch (error) {
      setErrorMessage(error.message);
      throw error;
    }
  };

  const handleSaveBusinessProfile = async (profile) => {
    try {
      setErrorMessage('');

      const savedProfile = await saveBusinessProfile(profile);
      setBusinessProfile(savedProfile);

      return savedProfile;
    } catch (error) {
      setErrorMessage(error.message);
      throw error;
    }
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setErrorMessage(error.message);
    }
  };

  if (authLoading) {
    return (
      <div className="app-shell">
        <p style={{ textAlign: 'center', padding: '50px' }}>
          Loading FinSakhi...
        </p>
      </div>
    );
  }

  if (activePage === 'auth' && !user) {
    return <Auth />;
  }

  if (activePage === 'dashboard' && user) {
    if (dataLoading) {
      return (
        <div className="app-shell">
          <p style={{ textAlign: 'center', padding: '50px' }}>
            Loading your financial dashboard...
          </p>
        </div>
      );
    }

    return (
      <>
        {errorMessage && (
          <div
            role="alert"
            style={{
              padding: '12px 20px',
              background: '#f8e6e4',
              color: '#704653',
              textAlign: 'center',
            }}
          >
            {errorMessage}
          </div>
        )}

        <Dashboard
          transactions={transactions}
          onAddTransaction={handleAddTransaction}
          onUpdateTransaction={handleUpdateTransaction}
          onDeleteTransaction={handleDeleteTransaction}
          onBackToHome={openLanding}
          onLogout={handleLogout}
          businessProfile={businessProfile}
          onSaveBusinessProfile={handleSaveBusinessProfile}
        />
      </>
    );
  }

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
                <button
                  className="btn btn-primary"
                  onClick={openDashboard}
                >
                  Get Started
                </button>

                <button
                  className="btn btn-secondary"
                  onClick={() => setActivePage('auth')}
                >
                  Login
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
