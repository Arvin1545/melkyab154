import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://mkzwmgfoqgcsmjpatfhz.supabase.co";

const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_KEY ||
  "sb_publishable_BNkPJ0MXlEufX4Qhejr5_A_tv1Urfcw";

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
