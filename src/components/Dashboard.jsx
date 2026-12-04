import { useMemo, useState } from 'react';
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
  onBackToHome,
}) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    date: '2026-12-03',
    description: '',
    type: 'Income',
    category: TRANSACTION_CATEGORIES.Income[0],
    amount: '',
  });
  const [formError, setFormError] = useState('');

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
    setFormData((prev) => ({
      ...prev,
      type: nextType,
      category: TRANSACTION_CATEGORIES[nextType][0],
    }));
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

    onAddTransaction({
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: formData.date,
      description: trimmedDescription,
      category: formData.category,
      type: formData.type,
      amount: numericAmount,
    });

    setFormError('');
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
            <span className="sample-pill">Fictional Sample Data</span>
            <button
              type="button"
              className="btn btn-secondary dashboard-back-btn"
              onClick={onBackToHome}
            >
              Back to Home
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="container">
          <section className="dashboard-welcome" aria-labelledby="dashboard-title">
            <div>
              <span className="section-badge">
                Financial Dashboard &bull; Sample Preview
              </span>
              <h1 id="dashboard-title" className="dashboard-heading">
                Your Business Overview
              </h1>
              <p className="dashboard-subheading">
                Totals and charts below are calculated automatically from the
                fictional sample transactions saved in your browser.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-primary add-tx-btn"
              onClick={() => {
                setShowForm((prev) => !prev);
                setFormError('');
              }}
              aria-expanded={showForm}
            >
              {showForm ? 'Close Form' : '+ Add Transaction'}
            </button>
          </section>

          {showForm && (
            <section className="tx-form-card" aria-label="Add a sample transaction">
              <div className="tx-form-header">
                <h2 className="tx-form-title">Add Transaction</h2>
                <p className="tx-form-note">
                  Added entries are saved in your browser&apos;s localStorage
                  and update your totals, chart, and table (no database
                  connected).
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
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                  />
                </div>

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
                      setFormError('');
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Save Transaction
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
                  Grouped by month from your current sample transactions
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
                  Showing {sortedTransactions.length} fictional sample records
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
