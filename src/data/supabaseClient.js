import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hfzimqvimgliecnlerwp.supabase.co'; 
const supabaseAnonKey = 'sb_publishable_V6ExoQ0h4UcEfhsHh2xQDw_EfJavThP';

// Make sure the word "export" is right here before "const"
export const supabase = createClient(supabaseUrl, supabaseAnonKey);