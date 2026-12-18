import { createClient as createSupabaseClient, SupabaseClient } from '@supabase/supabase-js';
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
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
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

/**
 * Verifies the current request belongs to a signed-in Supabase Auth admin
 * (checks server-validated getUser() and app_metadata.role === 'admin').
 */
export async function requireAdminClient(): Promise<AdminAuthResult> {
  const supabase = createAuthServerClient();
  if (!supabase) {
    return {
      supabase: null,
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
      errorResponse: NextResponse.json(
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
