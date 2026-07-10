import { createClient } from '@supabase/supabase-js';

// Get Supabase credentials from Env or LocalStorage for preview convenience
const getCredentials = () => {
  const envUrl = ((import.meta as any).env?.VITE_SUPABASE_URL || '').trim();
  const envKey = ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '').trim();

  const localUrl = (localStorage.getItem('neighbourkart_supabase_url') || '').trim();
  const localKey = (localStorage.getItem('neighbourkart_supabase_anon_key') || '').trim();

  // If environment variables are set and they differ from what is in localStorage,
  // clear the stale localStorage values to prioritize the newly configured .env variables.
  if (envUrl && localUrl && envUrl !== localUrl) {
    localStorage.removeItem('neighbourkart_supabase_url');
    localStorage.removeItem('neighbourkart_supabase_anon_key');
    return { url: envUrl, key: envKey, source: 'env' };
  }

  if (localUrl && localKey) {
    return { url: localUrl, key: localKey, source: 'local' };
  }

  if (envUrl && envKey) {
    return { url: envUrl, key: envKey, source: 'env' };
  }

  return { url: '', key: '', source: 'none' };
};

export const { url: supabaseUrl, key: supabaseAnonKey, source: supabaseCredSource } = getCredentials();

export const isSupabaseConfigured = !!supabaseUrl && !!supabaseAnonKey;

let supabaseInstance: any = null;

const getSupabase = () => {
  if (!isSupabaseConfigured) return null;
  if (!supabaseInstance) {
    try {
      supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        }
      });
    } catch (err) {
      console.error('Failed to create Supabase client:', err);
      supabaseInstance = null;
    }
  }
  return supabaseInstance;
};

// Lazy proxy that delegates calls to the Supabase client safely
export const supabase = new Proxy({} as any, {
  get: (target, prop) => {
    const client = getSupabase();
    if (!client) return undefined;
    const value = client[prop];
    if (typeof value === 'function') {
      return value.bind(client);
    }
    return value;
  }
});

// Helper to save credentials from UI
export const saveSupabaseCredentials = (url: string, key: string) => {
  if (!url || !key) {
    localStorage.removeItem('neighbourkart_supabase_url');
    localStorage.removeItem('neighbourkart_supabase_anon_key');
  } else {
    localStorage.setItem('neighbourkart_supabase_url', url.trim());
    localStorage.setItem('neighbourkart_supabase_anon_key', key.trim());
  }
  window.location.reload();
};
