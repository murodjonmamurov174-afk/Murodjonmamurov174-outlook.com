// MBM INTELLECT browser client scaffold.
// Uses only the public publishable/anon key. NEVER put service_role keys here.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../supabase-config.js';

if (!SUPABASE_URL || !SUPABASE_ANON_KEY ||
    SUPABASE_URL.includes('YOUR_PROJECT') || SUPABASE_ANON_KEY.includes('YOUR_PUBLIC')) {
  throw new Error('MBM backend is not configured. Add the Supabase Project URL and publishable/anon key to supabase-config.js.');
}

export const mbmSupabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

export async function signUp(email, password, fullName) {
  return mbmSupabase.auth.signUp({
    email, password,
    options: { data: { full_name: fullName } }
  });
}

export async function signIn(email, password) {
  return mbmSupabase.auth.signInWithPassword({ email, password });
}

export async function signOut() {
  return mbmSupabase.auth.signOut();
}

export async function submitServiceRequest(serviceCode, subject, details) {
  const { data: { user }, error: authError } = await mbmSupabase.auth.getUser();
  if (authError) throw authError;
  if (!user) throw new Error('Avval tizimga kiring.');
  return mbmSupabase.from('service_requests').insert({
    user_id: user.id, service_code: serviceCode, subject, details
  }).select().single();
}

export async function getMyRequests() {
  return mbmSupabase.from('service_requests')
    .select('id,service_code,subject,status,created_at')
    .order('created_at', { ascending: false });
}

export async function getMyLedger() {
  return mbmSupabase.from('ledger_entries')
    .select('id,amount,currency,entry_type,status,description,created_at')
    .eq('status', 'posted')
    .order('created_at', { ascending: false });
}
