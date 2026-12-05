
import { supabase } from '../lib/supabaseClient';

// Convert database records into FinSakhi's existing format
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

// Fetch logged-in user's transactions
export async function fetchTransactions() {
  const { data: { user }, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('Please log in first.');

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', user.id)
    .order('transaction_date', { ascending: false });

  if (error) throw error;

  return (data || []).map(formatTransaction);
}

// Add a transaction to the logged-in user's account
export async function addTransaction(transaction) {
  const { data: { user }, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('Please log in first.');

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: user.id,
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
