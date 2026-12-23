import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const TAB_SESSION_KEY = 'kbss_tab_session_active';

export function markActiveTabSession() {
  if (typeof window !== 'undefined') {
    try {
      sessionStorage.setItem(TAB_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }
}

export function clearActiveTabSession() {
  if (typeof window !== 'undefined') {
    try {
      sessionStorage.removeItem(TAB_SESSION_KEY);
    } catch {
      // Ignore
    }
  }
}

export function hasActiveTabSession(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return sessionStorage.getItem(TAB_SESSION_KEY) === '1';
  } catch {
    return true;
  }
}

/**
 * Browser Supabase client using session-only cookies (no maxAge/expires).
 * Users stay logged in while browsing/refreshing, and are automatically logged out
 * when closing the browser or opening the site in a new tab/window.
 */
export function createClient() {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY environment variables.'
    );
  }
  return createBrowserClient(supabaseUrl, supabaseKey, {
    cookieOptions: {
      // Remove persistent lifetime so cookies become browser-session cookies
      maxAge: undefined,
    },
  });
}
