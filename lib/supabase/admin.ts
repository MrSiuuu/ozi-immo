import { createClient } from "@supabase/supabase-js";

/**
 * Client Supabase admin avec service role key
 * ⚠️ À utiliser UNIQUEMENT côté serveur (Server Actions, API Routes)
 * ⚠️ Ne JAMAIS exposer la service role key côté client
 * 
 * Ce client bypass les RLS (Row Level Security)
 * Utilisez-le avec précaution et uniquement pour les opérations admin
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error(
      "Missing Supabase environment variables. Please check your .env.local file."
    );
  }

  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

