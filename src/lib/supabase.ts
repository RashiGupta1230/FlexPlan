import { auth } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';

/**
 * Builds an authenticated Supabase client using the current user's Clerk JWT.
 * This client respects Row-Level Security (RLS) policies configured in Supabase.
 */
export async function getSupabaseClient() {
  const { getToken } = auth();
  
  // Retrieve a JWT signed for the Supabase template created in your Clerk dashboard
  const supabaseToken = await getToken({ template: 'supabase' });

  if (!supabaseToken) {
    throw new Error('Unauthorized: No active session token found.');
  }

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${supabaseToken}`,
        },
      },
    }
  );
}

/**
 * Creates a generic administrative Supabase client using the secret service role key.
 * WARNING: Bypass all Row-Level Security (RLS) rules. Use only in secure, controlled backend environments.
 */
export function getAdminSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}
