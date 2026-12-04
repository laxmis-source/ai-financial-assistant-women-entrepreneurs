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
  onUpdateTransaction,
  onDeleteTransaction,
  onBackToHome,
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

    const sortedSeries = Object.values(grouped).sort(
  (a, b) => a.monthKey.localeCompare(b.monthKey)
);
