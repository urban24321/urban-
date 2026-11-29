import { createClient } from '@supabase/supabase-js';

export const SUPABASE_PROJECT_ID = 'bywnprklficqmfkjhivf';
export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || `https://${SUPABASE_PROJECT_ID}.supabase.co`;

export const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_ri7PPWQW_Og4cbMDlICUsw_HrOIp5Cd';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
