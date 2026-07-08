import { createClient } from '@supabase/supabase-js';

const fallbackSupabaseUrl = 'https://gryhymedeubizgrxvkhn.supabase.co';
const fallbackSupabaseAnonKey = 'sb_publishable_2xh-QepQAgIZKKQCtQGSKg_PNJgNbm_';

// Prefer deploy-time env vars, but keep a real public fallback so static builds
// do not ship the create-next-app placeholder URL.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || fallbackSupabaseUrl;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || fallbackSupabaseAnonKey;

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey);

// The deployed schema has evolved through multiple migrations; keep the client
// untyped until generated types are refreshed from Supabase.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
