import { INITIAL_SAMPLE_TRANSACTIONS } from '../data/sampleTransactions.js';

export const TRANSACTIONS_STORAGE_KEY = 'finsakhi_transactions_v1';

const VALID_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateString(value) {
  if (typeof value !== 'string' || !VALID_DATE_PATTERN.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

function isValidTransaction(item) {
  if (!item || typeof item !== 'object') {
    return false;
  }

  const hasValidId =
    (typeof item.id === 'string' && item.id.trim().length > 0) ||
    typeof item.id === 'number';
  const numericAmount = Number(item.amount);

  return (
    hasValidId &&
    isValidDateString(item.date) &&
    typeof item.description === 'string' &&
    item.description.trim().length > 0 &&
    typeof item.category === 'string' &&
    item.category.trim().length > 0 &&
    (item.type === 'Income' || item.type === 'Expense') &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0
  );
}

export function saveTransactions(transactions) {
  try {
    window.localStorage.setItem(
      TRANSACTIONS_STORAGE_KEY,
      JSON.stringify(transactions)
    );
  } catch {
    // Ignore storage quota or restricted browser storage errors safely
  }
}

export function loadStoredTransactions() {
  try {
    const raw = window.localStorage.getItem(TRANSACTIONS_STORAGE_KEY);
    if (!raw) {
      saveTransactions(INITIAL_SAMPLE_TRANSACTIONS);
      return INITIAL_SAMPLE_TRANSACTIONS;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_SAMPLE_TRANSACTIONS;
    }

    const validTransactions = parsed.filter(isValidTransaction).map((item) => ({
      ...item,
      id: String(item.id),
      amount: Number(item.amount),
    }));

    return validTransactions.length > 0
      ? validTransactions
      : INITIAL_SAMPLE_TRANSACTIONS;
  } catch {
    return INITIAL_SAMPLE_TRANSACTIONS;
  }
}

export function hasStoredTransactions() {
  try {
    return window.localStorage.getItem(TRANSACTIONS_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}
