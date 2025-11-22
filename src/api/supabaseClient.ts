import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SHARED_API_CONFIG } from './shared-config';

// Create Supabase client using shared configuration
export const supabase: SupabaseClient = createClient(
  SHARED_API_CONFIG.SUPABASE_URL,
  SHARED_API_CONFIG.SUPABASE_ANON_KEY,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        'Content-Type': 'application/json',
      },
    },
  }
);

// Admin client with service role key for admin operations
export const supabaseAdmin: SupabaseClient = createClient(
  SHARED_API_CONFIG.SUPABASE_URL,
  SHARED_API_CONFIG.SUPABASE_SERVICE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: {
        'Content-Type': 'application/json',
      },
    },
  }
);

// Helper function to check if user is logged in
export const isUserLoggedIn = async (): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    return !!user;
  } catch (error) {
    console.error('Error checking login status:', error);
    return false;
  }
};

// Helper function for admin authentication
export const signInAdmin = async (email: string, password: string) => {
  return await supabase.auth.signInWithPassword({
    email,
    password,
  });
};

// Helper function for admin sign out
export const signOutAdmin = async () => {
  return await supabase.auth.signOut();
};

// Export configuration for reference
export { SHARED_API_CONFIG };
