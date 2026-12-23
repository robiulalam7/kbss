import { createClient as createSupabaseClient, SupabaseClient, User } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export function getSupabaseUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL;
}

export function getPublicKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function hasSupabaseConfig(): boolean {
  return Boolean(getSupabaseUrl() && getPublicKey());
}

/**
 * Stateless public Supabase client using the publishable key.
 * Subject to Row Level Security (RLS): used for public reads and public form submissions.
 */
export function getPublicServerClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const key = getPublicKey();
  if (!url || !key) return null;

  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
    },
  });
}

/**
 * Cookie-authenticated SSR Supabase client (per-request).
 * Acts as the signed-in Supabase Auth user under RLS — no service_role key required.
 */
export function createAuthServerClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const key = getPublicKey();
  if (!url || !key) return null;

  const cookieStore = cookies();

  return createServerClient(url, key, {
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
    },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            // Strip persistent expiry so auth cookies become session-only cookies
            const sessionOptions = { ...options };
            delete sessionOptions.maxAge;
            delete sessionOptions.expires;
            cookieStore.set(name, value, sessionOptions);
          });
        } catch {
          // Called from a Server Component where cookies are read-only;
          // middleware handles session refresh.
        }
      },
    },
  });
}

export interface AdminAuthResult {
  supabase: SupabaseClient | null;
  errorResponse: NextResponse | null;
}

export interface UserAuthResult {
  supabase: SupabaseClient | null;
  user: User | null;
  errorResponse: NextResponse | null;
}

/**
 * Verifies the current request belongs to any signed-in Supabase Auth user
 * (student or admin) using server-validated getUser().
 */
export async function requireAuthUser(): Promise<UserAuthResult> {
  const supabase = createAuthServerClient();
  if (!supabase) {
    return {
      supabase: null,
      user: null,
      errorResponse: NextResponse.json(
        { success: false, error: 'Supabase is not configured' },
        { status: 503 }
      ),
    };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      supabase: null,
      user: null,
      errorResponse: NextResponse.json(
        { success: false, error: 'অনুগ্রহ করে শিক্ষার্থী অ্যাকাউন্টে লগইন করুন' },
        { status: 401 }
      ),
    };
  }

  return { supabase, user, errorResponse: null };
}

/**
 * Verifies the current request belongs to a signed-in Supabase Auth admin
 * (checks server-validated getUser() and app_metadata.role === 'admin').
 */
export async function requireAdminClient(): Promise<AdminAuthResult> {
  const { supabase, user, errorResponse } = await requireAuthUser();
  if (errorResponse || !supabase || !user) {
    return {
      supabase: null,
      errorResponse:
        errorResponse ||
        NextResponse.json(
          { success: false, error: 'অ্যাডমিন লগইন প্রয়োজন (Please sign in to /admin/login)' },
          { status: 401 }
        ),
    };
  }

  if (user.app_metadata?.role !== 'admin') {
    return {
      supabase: null,
      errorResponse: NextResponse.json(
        { success: false, error: 'এই অ্যাকাউন্টের অ্যাডমিন অনুমতি নেই (Admin role required)' },
        { status: 403 }
      ),
    };
  }

  return { supabase, errorResponse: null };
}
