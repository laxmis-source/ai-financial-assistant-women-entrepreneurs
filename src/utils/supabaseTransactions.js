
import { supabase } from '../lib/supabaseClient';

// Convert a Supabase record into FinSakhi's existing format
function formatTransaction(item) {
  return {
    id: item.id,
    date: item.transaction_date,
    description: item.description,
    type: item.type,
    category: item.category,
    amount: Number(item.amount),
  };
}

// Fetch only the logged-in user's transactions
export async function fetchTransactions() {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .order('transaction_date', { ascending: false });

  if (error) throw error;

  return (data || []).map(formatTransaction);
}

// Add a transaction
export async function addTransaction(transaction) {
  const { data, error } = await supabase
    .from('transactions')
    .insert({
      transaction_date: transaction.date,
      description: transaction.description,
      type: transaction.type,
      category: transaction.category,
      amount: Number(transaction.amount),
    })
    .select()
    .single();

  if (error) throw error;

  return formatTransaction(data);
}

// Update a transaction
export async function updateTransaction(transaction) {
  const { data, error } = await supabase
    .from('transactions')
    .update({
      transaction_date: transaction.date,
      description: transaction.description,
      type: transaction.type,
      category: transaction.category,
      amount: Number(transaction.amount),
    })
    .eq('id', transaction.id)
    .select()
    .single();

  if (error) throw error;

  return formatTransaction(data);
}

// Delete a transaction
export async function deleteTransaction(id) {
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
