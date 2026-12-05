import { useEffect, useMemo, useState } from 'react';
import Logo from './Logo.jsx';
import { TRANSACTION_CATEGORIES } from '../data/sampleTransactions.js';
import './Dashboard.css';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function formatCurrency(value) {
  if (value < 0) {
    return `-${currencyFormatter.format(Math.abs(value))}`;
  }
  return currencyFormatter.format(value);
}

function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

function formatDateLabel(dateString) {
  const [year, month, day] = dateString.split('-');
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function Dashboard({
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  onBackToHome,
  onLogout,
  businessProfile,
  onSaveBusinessProfile,
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    date: '2026-12-03',
    description: '',
    type: 'Income',
    category: TRANSACTION_CATEGORIES.Income[0],
    amount: '',
  });
  const [formError, setFormError] = useState('');
  const [isSuggestingCategory, setIsSuggestingCategory] = useState(false);
  const [categorySuggestion, setCategorySuggestion] = useState(null);
  const [aiError, setAiError] = useState('');
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileForm, setProfileForm] = useState({
    owner_name: '',
    business_name: '',
    business_type: '',
    location: '',
    start_date: '',
  });

  useEffect(() => {
    setProfileForm({
      owner_name: businessProfile?.owner_name || '',
      business_name: businessProfile?.business_name || '',
      business_type: businessProfile?.business_type || '',
      location: businessProfile?.location || '',
      start_date: businessProfile?.start_date || '',
    });
  }, [businessProfile]);

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setIsSavingProfile(true);
    setProfileError('');
    setProfileMessage('');

    try {
      await onSaveBusinessProfile(profileForm);
      setProfileMessage('Your business profile has been saved successfully.');
      setShowProfileForm(false);
    } catch (error) {
      setProfileError(error.message || 'Unable to save your profile. Please try again.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Calculate all financial summaries dynamically from React state
  const { totalIncome, totalExpenses, estimatedNetProfit, incomeCount, expenseCount } =
    useMemo(() => {
      return transactions.reduce(
        (summary, transaction) => {
          const amount = Number(transaction.amount) || 0;
          if (transaction.type === 'Income') {
            summary.totalIncome += amount;
            summary.incomeCount += 1;
          } else {
            summary.totalExpenses += amount;
            summary.expenseCount += 1;
          }
          summary.estimatedNetProfit =
            summary.totalIncome - summary.totalExpenses;
          return summary;
        },
        {
          totalIncome: 0,
          totalExpenses: 0,
          estimatedNetProfit: 0,
          incomeCount: 0,
          expenseCount: 0,
        }
      );
    }, [transactions]);

  // Savings percentage and a simple financial health indicator
  const savingsPercentage =
    totalIncome > 0
      ? (estimatedNetProfit / totalIncome) * 100
      : null;

  const financialHealth = useMemo(() => {
    if (totalIncome === 0 && totalExpenses === 0) {
      return {
        label: 'No data yet',
        description: 'Add income and expense transactions to see your summary.',
      };
    }
    if (totalIncome === 0) {
      return {
        label: 'Income not recorded',
        description: 'Record your business income to compare it with expenses.',
      };
    }
    if (estimatedNetProfit < 0) {
      return {
        label: 'Expenses exceed income',
        description: 'Your recorded expenses are higher than your recorded income.',
      };
    }
    if (estimatedNetProfit === 0) {
      return {
        label: 'Break-even',
        description: 'Your recorded income and expenses are currently equal.',
      };
    }
    return {
      label: 'Positive balance',
      description: 'Your recorded income is higher than your recorded expenses.',
    };
  }, [totalIncome, totalExpenses, estimatedNetProfit]);

  // Group transactions by month dynamically for the Income vs. Expenses chart
  const { monthlySeries, maxChartValue } = useMemo(() => {
    const grouped = transactions.reduce((acc, transaction) => {
      const monthKey = transaction.date.slice(0, 7);
      if (!acc[monthKey]) {
        acc[monthKey] = { monthKey, income: 0, expenses: 0 };
      }
      const amount = Number(transaction.amount) || 0;
      if (transaction.type === 'Income') {
        acc[monthKey].income += amount;
      } else {
        acc[monthKey].expenses += amount;
      }
      return acc;
    }, {});

    const sortedSeries = Object.values(grouped).sort((a, b) =>
      a.monthKey.localeCompare(b.monthKey)
    );

    const maxValue = sortedSeries.reduce(
      (max, item) => Math.max(max, item.income, item.expenses),
      0
    );

    return {
      monthlySeries: sortedSeries,
      maxChartValue: maxValue > 0 ? maxValue : 1,
    };
  }, [transactions]);

  // Sort transactions newest first for the table
  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions]);

  const handleTypeChange = (nextType) => {
    setCategorySuggestion(null);
    setAiError('');
    setFormData((prev) => ({
      ...prev,
      type: nextType,
      category: TRANSACTION_CATEGORIES[nextType][0],
    }));
  };

  // Ask Gemini to suggest an expense category. The user must approve it.
  const handleSuggestCategory = async () => {
    if (formData.type !== 'Expense') {
      setAiError('AI category suggestions are currently available for expenses.');
      return;
    }

    const description = formData.description.trim();
    if (!description) {
      setAiError('Please enter a transaction description first.');
      return;
    }

    setIsSuggestingCategory(true);
    setAiError('');
    setCategorySuggestion(null);

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'categorize',
          description,
          categories: TRANSACTION_CATEGORIES.Expense,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'The AI request could not be completed.');
      }

      // Gemini returns JSON text in the result field.
      const cleanedResult = String(data.result || '')
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '')
        .trim();
      const suggestion = JSON.parse(cleanedResult);

      if (!TRANSACTION_CATEGORIES.Expense.includes(suggestion.category)) {
        throw new Error('The AI suggested a category that is not in the available list. Please choose manually.');
      }

      setCategorySuggestion({
        category: suggestion.category,
        reason: suggestion.reason || 'This category appears to match the description.',
      });
    } catch (error) {
      console.error('AI categorisation error:', error);
      setAiError(error.message || 'Unable to get an AI suggestion. Please try again.');
    } finally {
      setIsSuggestingCategory(false);
    }
  };
  const handleEditTransaction = (transaction) => {
  setCategorySuggestion(null);
  setAiError('');
  setEditingId(transaction.id);

  setFormData({
    date: transaction.date,
    description: transaction.description,
    type: transaction.type,
    category: transaction.category,
    amount: String(transaction.amount),
  });

  setFormError('');
  setShowForm(true);

  window.scrollTo({ top: 0, behavior: 'smooth' });
};

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedDescription = formData.description.trim();
    const numericAmount = Number(formData.amount);

    if (!formData.date) {
      setFormError('Please select a transaction date.');
      return;
    }
    if (!trimmedDescription) {
      setFormError('Please enter a short description.');
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      setFormError('Please enter an amount greater than 0.');
      return;
    }

    const transactionData = {
  id: editingId || `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  date: formData.date,
  description: trimmedDescription,
  category: formData.category,
  type: formData.type,
  amount: numericAmount,
};

if (editingId) {
  onUpdateTransaction(transactionData);
} else {
  onAddTransaction(transactionData);
}

    setFormError('');
    setAiError('');
    setCategorySuggestion(null);
    setEditingId(null);
    setFormData((prev) => ({
      ...prev,
      description: '',
      amount: '',
    }));
    setShowForm(false);
  };

  return (
    <div className="dashboard-shell">
      <header className="dashboard-topbar">
        <div className="container dashboard-topbar-inner">
          <button
            type="button"
            className="dashboard-brand-btn"
            onClick={onBackToHome}
            aria-label="Return to FinSakhi landing page"
          >
            <Logo showTagline />
          </button>

          <div className="dashboard-topbar-right">
            <span className="sample-pill">Live Account Data</span>
            <button
              type="button"
              className="btn btn-secondary dashboard-back-btn"
              onClick={onBackToHome}
            >
              Back to Home
            </button>
            <button
              type="button"
              className="btn btn-secondary dashboard-back-btn"
              onClick={onLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="container">
          <section className="dashboard-welcome" aria-labelledby="dashboard-title">
            <div>
              <span className="section-badge">
                Financial Dashboard
              </span>
              <h1 id="dashboard-title" className="dashboard-heading">
                Your Business Overview
              </h1>
              <p className="dashboard-subheading">
                Your totals and charts are calculated from the transactions
                saved to your FinSakhi account.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-primary add-tx-btn"
              onClick={() => {
                if (showForm) {
                  setShowForm(false);
                  setEditingId(null);
                  setFormData((prev) => ({
                    ...prev,
                    description: '',
                    amount: '',
                  }));
                } else {
                  setEditingId(null);
                  setFormData({
                    date: '2026-12-04',
                    description: '',
                    type: 'Income',
                    category: TRANSACTION_CATEGORIES.Income[0],
                    amount: '',
                  });
                  setShowForm(true);
                }
                setFormError('');
              }}
              aria-expanded={showForm}
            >
              {showForm ? 'Close Form' : '+ Add Transaction'}
            </button>
          </section>

          <section
            className="dashboard-panel"
            aria-labelledby="business-profile-heading"
            style={{ marginBottom: '1.5rem' }}
          >
            <div className="panel-header">
              <div>
                <h2 id="business-profile-heading" className="panel-title">
                  Business Profile
                </h2>
                <p className="panel-subtitle">
                  Add your business details to personalise your FinSakhi workspace.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setProfileMessage('');
                  setProfileError('');
                  setShowProfileForm((current) => !current);
                }}
              >
                {showProfileForm
                  ? 'Close'
                  : businessProfile
                    ? 'Edit Profile'
                    : 'Complete Profile'}
              </button>
            </div>

            {profileMessage && (
              <p role="status" style={{ color: '#28734b', marginTop: '1rem' }}>
                {profileMessage}
              </p>
            )}

            {profileError && (
              <p role="alert" className="form-error" style={{ marginTop: '1rem' }}>
                {profileError}
              </p>
            )}

            {!showProfileForm && businessProfile && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                  gap: '1rem',
                  marginTop: '1rem',
                }}
              >
                {[
                  ['Owner Name', businessProfile.owner_name],
                  ['Business Name', businessProfile.business_name],
                  ['Business Type', businessProfile.business_type],
                  ['Location', businessProfile.location],
                  ['Business Start Date', businessProfile.start_date],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p style={{ margin: '0 0 0.3rem', color: '#777', fontSize: '0.85rem' }}>
                      {label}
                    </p>
                    <p style={{ margin: 0, fontWeight: 600 }}>
                      {value || 'Not provided'}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {!showProfileForm && !businessProfile && (
              <p style={{ marginTop: '1rem' }}>
                Your business profile is optional. You can complete it now or return to it later.
              </p>
            )}

            {showProfileForm && (
              <form
                className="tx-form-grid"
                onSubmit={handleProfileSubmit}
                style={{ marginTop: '1rem' }}
              >
                <div className="form-field">
                  <label htmlFor="profile-owner-name">Owner's Name</label>
                  <input
                    id="profile-owner-name"
                    type="text"
                    value={profileForm.owner_name}
                    onChange={(event) =>
                      setProfileForm((prev) => ({ ...prev, owner_name: event.target.value }))
                    }
                    placeholder="Enter owner's name"
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="profile-business-name">Business Name</label>
                  <input
                    id="profile-business-name"
                    type="text"
                    value={profileForm.business_name}
                    onChange={(event) =>
                      setProfileForm((prev) => ({ ...prev, business_name: event.target.value }))
                    }
                    placeholder="Enter business name"
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="profile-business-type">Business Type</label>
                  <select
                    id="profile-business-type"
                    value={profileForm.business_type}
                    onChange={(event) =>
                      setProfileForm((prev) => ({ ...prev, business_type: event.target.value }))
                    }
                    required
                  >
                    <option value="">Select business type</option>
                    <option value="Home-based business">Home-based business</option>
                    <option value="Retail shop">Retail shop</option>
                    <option value="Food and bakery">Food and bakery</option>
                    <option value="Clothing and tailoring">Clothing and tailoring</option>
                    <option value="Beauty and wellness">Beauty and wellness</option>
                    <option value="Handicrafts">Handicrafts</option>
                    <option value="Services">Services</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="profile-location">Business Location</label>
                  <input
                    id="profile-location"
                    type="text"
                    value={profileForm.location}
                    onChange={(event) =>
                      setProfileForm((prev) => ({ ...prev, location: event.target.value }))
                    }
                    placeholder="City, State"
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="profile-start-date">Business Start Date</label>
                  <input
                    id="profile-start-date"
                    type="date"
                    value={profileForm.start_date}
                    onChange={(event) =>
                      setProfileForm((prev) => ({ ...prev, start_date: event.target.value }))
                    }
                  />
                </div>

                <div className="tx-form-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowProfileForm(false);
                      setProfileError('');
                      setProfileForm({
                        owner_name: businessProfile?.owner_name || '',
                        business_name: businessProfile?.business_name || '',
                        business_type: businessProfile?.business_type || '',
                        location: businessProfile?.location || '',
                        start_date: businessProfile?.start_date || '',
                      });
                    }}
                    disabled={isSavingProfile}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSavingProfile}
                  >
                    {isSavingProfile ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </form>
            )}
          </section>

          {showForm && (
            <section className="tx-form-card" aria-label="Add a sample transaction">
              <div className="tx-form-header">
                <h2 className="tx-form-title">{editingId ? "Edit Transaction" : "Add Transaction"}</h2>
                <p className="tx-form-note">
                  Transactions are saved to your account and update your
                  financial summary, chart, and transaction table.
                </p>
              </div>

              <form className="tx-form-grid" onSubmit={handleSubmit} noValidate>
                <div className="form-field">
                  <label htmlFor="tx-date">Date</label>
                  <input
                    id="tx-date"
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, date: e.target.value }))
                    }
                  />
                </div>

                <div className="form-field form-field-wide">
                  <label htmlFor="tx-description">Description</label>
                  <input
                    id="tx-description"
                    type="text"
                    placeholder="e.g., Festive saree alteration order"
                    value={formData.description}
                    onChange={(e) => {
                      setCategorySuggestion(null);
                      setAiError('');
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }));
                    }}
                  />
                </div>

                {formData.type === 'Expense' && (
                  <div className="form-field form-field-wide">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleSuggestCategory}
                      disabled={isSuggestingCategory}
                    >
                      {isSuggestingCategory
                        ? 'AI is analysing...'
                        : '✨ Suggest Category with AI'}
                    </button>

                    {aiError && (
                      <p className="form-error" role="alert" style={{ marginTop: '0.6rem' }}>
                        {aiError}
                      </p>
                    )}

                    {categorySuggestion && (
                      <div
                        className="ai-suggestion"
                        style={{
                          marginTop: '0.75rem',
                          padding: '1rem',
                          border: '1px solid #e8d5d9',
                          borderRadius: '12px',
                          background: '#fffaf8',
                        }}
                      >
                        <p style={{ margin: '0 0 0.5rem' }}>
                          <strong>AI suggested category:</strong> {categorySuggestion.category}
                        </p>
                        <p style={{ margin: '0 0 0.85rem' }}>{categorySuggestion.reason}</p>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              category: categorySuggestion.category,
                            }));
                            setCategorySuggestion(null);
                            setAiError('');
                          }}
                        >
                          Apply Suggestion
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="form-field">
                  <label htmlFor="tx-type">Type</label>
                  <select
                    id="tx-type"
                    value={formData.type}
                    onChange={(e) => handleTypeChange(e.target.value)}
                  >
                    <option value="Income">Income</option>
                    <option value="Expense">Expense</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="tx-category">Category</label>
                  <select
                    id="tx-category"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                  >
                    {TRANSACTION_CATEGORIES[formData.type].map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="tx-amount">Amount (&#8377;)</label>
                  <input
                    id="tx-amount"
                    type="number"
                    min="1"
                    step="any"
                    placeholder="e.g., 1500"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, amount: e.target.value }))
                    }
                  />
                </div>

                {formError && (
                  <p className="form-error" role="alert">
                    {formError}
                  </p>
                )}

                <div className="tx-form-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowForm(false);
                      setEditingId(null);
                      setFormError('');
                      setFormData((prev) => ({
                        ...prev,
                        description: '',
                        amount: '',
                      }));
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingId ? "Update Transaction" : "Save Transaction"}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Three Summary Cards */}
          <section className="summary-grid" aria-label="Financial summary cards">
            <article className="summary-card summary-card-income">
              <div className="summary-card-top">
                <span className="summary-label">Total Income</span>
                <span className="summary-chip">{incomeCount} entries</span>
              </div>
              <p className="summary-value">{formatCurrency(totalIncome)}</p>
              <p className="summary-caption">
                Combined sales &amp; customer payments
              </p>
            </article>

            <article className="summary-card summary-card-expense">
              <div className="summary-card-top">
                <span className="summary-label">Total Expenses</span>
                <span className="summary-chip">{expenseCount} entries</span>
              </div>
              <p className="summary-value">{formatCurrency(totalExpenses)}</p>
              <p className="summary-caption">
                Materials, packaging, utilities &amp; rent
              </p>
            </article>

            <article className="summary-card summary-card-profit">
              <div className="summary-card-top">
                <span className="summary-label">Estimated Net Profit</span>
                <span className="summary-chip">
                  {estimatedNetProfit >= 0 ? 'Surplus' : 'Deficit'}
                </span>
              </div>
              <p className="summary-value">
                {formatCurrency(estimatedNetProfit)}
              </p>
              <p className="summary-caption">
                Calculated as Total Income minus Total Expenses
              </p>
            </article>

            <article className="summary-card">
              <div className="summary-card-top">
                <span className="summary-label">Savings Percentage</span>
                <span className="summary-chip">
                  {savingsPercentage === null ? 'Not available' : 'Based on income'}
                </span>
              </div>
              <p className="summary-value">
                {savingsPercentage === null
                  ? '—'
                  : `${savingsPercentage.toFixed(1)}%`}
              </p>
              <p className="summary-caption">
                Estimated net profit as a percentage of recorded income
              </p>
            </article>

            <article className="summary-card">
              <div className="summary-card-top">
                <span className="summary-label">Financial Health Snapshot</span>
                <span className="summary-chip">Simple indicator</span>
              </div>
              <p className="summary-value" style={{ fontSize: '1.25rem' }}>
                {financialHealth.label}
              </p>
              <p className="summary-caption">
                {financialHealth.description}
              </p>
            </article>
          </section>

          {/* Monthly Income vs Expenses Chart */}
          <section
            className="dashboard-panel chart-panel"
            aria-labelledby="chart-heading"
          >
            <div className="panel-header">
              <div>
                <h2 id="chart-heading" className="panel-title">
                  Monthly Income vs. Expenses
                </h2>
                <p className="panel-subtitle">
                  Grouped by month from your saved transactions
                </p>
              </div>

              <div className="chart-legend" aria-label="Chart legend">
                <span className="legend-item">
                  <span className="legend-swatch swatch-income" />
                  Income
                </span>
                <span className="legend-item">
                  <span className="legend-swatch swatch-expense" />
                  Expenses
                </span>
              </div>
            </div>

            <div className="chart-canvas">
              <div className="chart-gridlines" aria-hidden="true">
                <div className="chart-gridline" />
                <div className="chart-gridline" />
                <div className="chart-gridline" />
              </div>

              <div className="chart-bars-row">
                {monthlySeries.map((item) => {
                  const incomeHeight =
                    item.income > 0
                      ? Math.max(10, Math.round((item.income / maxChartValue) * 100))
                      : 0;
                  const expenseHeight =
                    item.expenses > 0
                      ? Math.max(
                          10,
                          Math.round((item.expenses / maxChartValue) * 100)
                        )
                      : 0;

                  return (
                    <div key={item.monthKey} className="month-group">
                      <div className="month-bars">
                        <div className="bar-column">
                          <span className="bar-amount">
                            {formatCurrency(item.income)}
                          </span>
                          <div className="bar-track">
                            <div
                              className="bar-fill bar-fill-income"
                              style={{ height: `${incomeHeight}%` }}
                              title={`Income: ${formatCurrency(item.income)}`}
                            />
                          </div>
                        </div>

                        <div className="bar-column">
                          <span className="bar-amount">
                            {formatCurrency(item.expenses)}
                          </span>
                          <div className="bar-track">
                            <div
                              className="bar-fill bar-fill-expense"
                              style={{ height: `${expenseHeight}%` }}
                              title={`Expenses: ${formatCurrency(item.expenses)}`}
                            />
                          </div>
                        </div>
                      </div>

                      <span className="month-label">
                        {formatMonthLabel(item.monthKey)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Recent Transactions Table */}
          <section
            className="dashboard-panel table-panel"
            aria-labelledby="transactions-heading"
          >
            <div className="panel-header">
              <div>
                <h2 id="transactions-heading" className="panel-title">
                  Recent Transactions
                </h2>
                <p className="panel-subtitle">
                  Showing {sortedTransactions.length} saved transactions
                </p>
              </div>
            </div>

            <div className="table-scroll">
              <table className="transactions-table">
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Description</th>
                    <th scope="col">Category</th>
                    <th scope="col">Type</th>
                    <th scope="col" className="amount-col">
                      Amount
                    </th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="date-cell">{formatDateLabel(tx.date)}</td>
                      <td className="desc-cell">{tx.description}</td>
                      <td>
                        <span className="category-pill">{tx.category}</span>
                      </td>
                      <td>
                        <span
                          className={`type-pill ${
                            tx.type === 'Income'
                              ? 'type-pill-income'
                              : 'type-pill-expense'
                          }`}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td
                        className={`amount-col amount-cell ${
                          tx.type === 'Income'
                            ? 'amount-income'
                            : 'amount-expense'
                        }`}
                      >
                        {tx.type === 'Income' ? '+' : '-'}
                        {formatCurrency(tx.amount)}
                      </td>
                      <td className="transaction-actions">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => handleEditTransaction(tx)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => {
                            const confirmed = window.confirm(
                              `Delete "${tx.description}"? This action cannot be undone.`
                            );
                            if (confirmed) {
                              onDeleteTransaction(tx.id);
                            }
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
