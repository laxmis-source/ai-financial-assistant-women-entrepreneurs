import { supabase } from '../lib/supabaseClient';

// Fetch the logged-in user's business profile
export async function fetchBusinessProfile() {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('Please log in first.');

  const { data, error } = await supabase
    .from('business_profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) throw error;

  return data;
}

// Save or update the business profile
export async function saveBusinessProfile(profile) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('Please log in first.');

  const { data, error } = await supabase
    .from('business_profiles')
    .upsert(
      {
        user_id: user.id,
        owner_name: profile.owner_name,
        business_name: profile.business_name,
        business_type: profile.business_type,
        location: profile.location,
        start_date: profile.start_date || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    )
    .select()
    .single();

  if (error) throw error;

  return data;
}
