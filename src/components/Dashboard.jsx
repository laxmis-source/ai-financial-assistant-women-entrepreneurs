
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
  return currencyFormatter.format(value);
}

function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-');
  return new Date(Number(year), Number(month) - 1, 1)
    .toLocaleDateString('en-IN', {
      month: 'short',
      year: 'numeric',
    });
}

function formatDateLabel(dateString) {
  const [year, month, day] = dateString.split('-');
  return new Date(Number(year), Number(month) - 1, Number(day))
    .toLocaleDateString('en-IN', {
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
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    date: new Date().toISOString().slice(0, 10),
    description: '',
    type: 'Income',
    category: TRANSACTION_CATEGORIES.Income[0],
    amount: '',
  });

  // Financial summary calculations
  const {
    totalIncome,
    totalExpenses,
    estimatedNetProfit,
    incomeCount,
    expenseCount,
  } = useMemo(() => {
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

  // Monthly chart calculations
  const { monthlySeries, maxChartValue } = useMemo(() => {
    const grouped = transactions.reduce((acc, transaction) => {
      const monthKey = transaction.date.slice(0, 7);

      if (!acc[monthKey]) {
        acc[monthKey] = {
          monthKey,
          income: 0,
          expenses: 0,
        };
      }

      const amount = Number(transaction.amount) || 0;

      if (transaction.type === 'Income') {
        acc[monthKey].income += amount;
      } else {
        acc[monthKey].expenses += amount;
      }

      return acc;
    }, {});

    const sortedSeries = Object.values(grouped).sort(
      (a, b) => a.monthKey.localeCompare(b.monthKey)
    );

    const maxValue = sortedSeries.reduce(
      (max, item) =>
        Math.max(max, item.income, item.expenses),
      0
    );

    return {
      monthlySeries: sortedSeries,
      maxChartValue: maxValue > 0 ? maxValue : 1,
    };
  }, [transactions]);

  // Sort transactions by date
  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  }, [transactions]);

  // Handle transaction type changes
  const handleTypeChange = (nextType) => {
    setFormData((prev) => ({
      ...prev,
      type: nextType,
      category: TRANSACTION_CATEGORIES[nextType][0],
    }));
  };

  // Load transaction for editing
  const handleEditTransaction = (transaction) => {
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

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Add or update transaction
  const handleSubmit = (event) => {
    event.preventDefault();

    const description = formData.description.trim();
    const amount = Number(formData.amount);

    if (!formData.date) {
      setFormError('Please select a date.');
      return;
    }

    if (!description) {
      setFormError('Please enter a description.');
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError('Please enter a valid amount greater than zero.');
      return;
    }

    const transactionData = {
      id:
        editingId ||
        `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: formData.date,
      description,
      type: formData.type,
      category: formData.category,
      amount,
    };

    if (editingId) {
      onUpdateTransaction(transactionData);
    } else {
      onAddTransaction(transactionData);
    }

    setShowForm(false);
    setEditingId(null);
    setFormError('');

    setFormData((prev) => ({
      ...prev,
      description: '',
      amount: '',
    }));
  };

  // Open a fresh transaction form
  const openAddForm = () => {
    setEditingId(null);
    setFormError('');

    setFormData({
      date: new Date().toISOString().slice(0, 10),
      description: '',
      type: 'Income',
      category: TRANSACTION_CATEGORIES.Income[0],
      amount: '',
    });

    setShowForm(true);
  };

  // Close and reset form
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormError('');

    setFormData((prev) => ({
      ...prev,
      description: '',
      amount: '',
    }));
  };

  // Delete transaction after confirmation
  const handleDeleteTransaction = (transaction) => {
    const confirmed = window.confirm(
      `Delete "${transaction.description}"? This action cannot be undone.`
    );

    if (confirmed) {
      onDeleteTransaction(transaction.id);
    }
  };

  return (
    <div className="dashboard-shell">

      {/* Navigation */}
      <header className="dashboard-topbar">
        <div className="container dashboard-topbar-inner">

          <button
            type="button"
            className="dashboard-brand-btn"
            onClick={onBackToHome}
          >
            <Logo showTagline />
          </button>

          <div className="dashboard-topbar-right">
            <span className="sample-pill">
              Fictional Sample Data
            </span>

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

          {/* Welcome section */}
          <section className="dashboard-welcome">
            <div>
              <span className="section-badge">
                Financial Dashboard
              </span>

              <h1 className="dashboard-heading">
                Your Business Overview
              </h1>

              <p className="dashboard-subheading">
                Track your business income, expenses and estimated
                financial performance in one place.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-primary add-tx-btn"
              onClick={showForm ? closeForm : openAddForm}
            >
              {showForm ? 'Close Form' : '+ Add Transaction'}
            </button>
          </section>

          {/* Add / Edit Form */}
          {showForm && (
            <section className="tx-form-card">
              <div className="tx-form-header">
                <h2 className="tx-form-title">
                  {editingId ? 'Edit Transaction' : 'Add Transaction'}
                </h2>

                <p className="tx-form-note">
                  Enter your business transaction details below.
                </p>
              </div>

              <form
                className="tx-form-grid"
                onSubmit={handleSubmit}
                noValidate
              >
                <div className="form-field">
                  <label htmlFor="tx-date">Date</label>

                  <input
                    id="tx-date"
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        date: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-field form-field-wide">
                  <label htmlFor="tx-description">
                    Description
                  </label>

                  <input
                    id="tx-description"
                    type="text"
                    placeholder="Enter transaction description"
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
                    onChange={(e) =>
                      handleTypeChange(e.target.value)
                    }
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
                    {TRANSACTION_CATEGORIES[formData.type].map(
                      (category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="tx-amount">
                    Amount (₹)
                  </label>

                  <input
                    id="tx-amount"
                    type="number"
                    min="0.01"
                    step="any"
                    placeholder="Enter amount"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        amount: e.target.value,
                      }))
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
                    onClick={closeForm}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                  >
                    {editingId
                      ? 'Update Transaction'
                      : 'Save Transaction'}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Summary cards */}
          <section className="summary-grid">

            <article className="summary-card summary-card-income">
              <div className="summary-card-top">
                <span className="summary-label">Total Income</span>
                <span className="summary-chip">
                  {incomeCount} entries
                </span>
              </div>

              <p className="summary-value">
                {formatCurrency(totalIncome)}
              </p>

              <p className="summary-caption">
                Total business income
              </p>
            </article>

            <article className="summary-card summary-card-expense">
              <div className="summary-card-top">
                <span className="summary-label">Total Expenses</span>
                <span className="summary-chip">
                  {expenseCount} entries
                </span>
              </div>

              <p className="summary-value">
                {formatCurrency(totalExpenses)}
              </p>

              <p className="summary-caption">
                Total business expenses
              </p>
            </article>

            <article className="summary-card summary-card-profit">
              <div className="summary-card-top">
                <span className="summary-label">
                  Estimated Net Profit
                </span>

                <span className="summary-chip">
                  {estimatedNetProfit >= 0 ? 'Surplus' : 'Deficit'}
                </span>
              </div>

              <p className="summary-value">
                {formatCurrency(estimatedNetProfit)}
              </p>

              <p className="summary-caption">
                Income minus expenses
              </p>
            </article>

          </section>

          {/* Monthly chart */}
          <section className="dashboard-panel chart-panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">
                  Monthly Income vs. Expenses
                </h2>

                <p className="panel-subtitle">
                  Compare your monthly income and expenses.
                </p>
              </div>

              <div className="chart-legend">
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
              <div className="chart-gridlines">
                <div className="chart-gridline" />
                <div className="chart-gridline" />
                <div className="chart-gridline" />
              </div>

              <div className="chart-bars-row">
                {monthlySeries.map((item) => {
                  const incomeHeight =
                    item.income > 0
                      ? Math.max(
                          10,
                          (item.income / maxChartValue) * 100
                        )
                      : 0;

                  const expenseHeight =
                    item.expenses > 0
                      ? Math.max(
                          10,
                          (item.expenses / maxChartValue) * 100
                        )
                      : 0;

                  return (
                    <div
                      key={item.monthKey}
                      className="month-group"
                    >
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

          {/* Transaction history */}
          <section className="dashboard-panel table-panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">
                  Recent Transactions
                </h2>

                <p className="panel-subtitle">
                  Showing {sortedTransactions.length} transactions
                </p>
              </div>
            </div>

            <div className="table-scroll">
              <table className="transactions-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th className="amount-col">Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {sortedTransactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td className="date-cell">
                        {formatDateLabel(transaction.date)}
                      </td>

                      <td className="desc-cell">
                        {transaction.description}
                      </td>

                      <td>
                        <span className="category-pill">
                          {transaction.category}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`type-pill ${
                            transaction.type === 'Income'
                              ? 'type-pill-income'
                              : 'type-pill-expense'
                          }`}
                        >
                          {transaction.type}
                        </span>
                      </td>

                      <td
                        className={`amount-col amount-cell ${
                          transaction.type === 'Income'
                            ? 'amount-income'
                            : 'amount-expense'
                        }`}
                      >
                        {transaction.type === 'Income' ? '+' : '-'}
                        {formatCurrency(transaction.amount)}
                      </td>

                      <td className="transaction-actions">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() =>
                            handleEditTransaction(transaction)
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() =>
                            handleDeleteTransaction(transaction)
                          }
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}

                  {sortedTransactions.length === 0 && (
                    <tr>
                      <td colSpan="6">
                        No transactions available. Add your first transaction.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
