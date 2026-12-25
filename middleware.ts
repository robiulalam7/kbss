import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_STUDENT_PATHS = new Set([
  '/student/login',
  '/student/register',
  '/student/forgot-password',
  '/student/reset-password',
]);

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith('sb-') && cookie.name.includes('auth-token'));
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Fast-path: login/register/reset pages never need a remote auth check
  if (pathname === '/admin/login' || PUBLIC_STUDENT_PATHS.has(pathname)) {
    return NextResponse.next({ request });
  }

  const hasCookie = hasSupabaseAuthCookie(request);

  // Fast-path: anonymous visitors with no auth cookie bypass remote Supabase round-trips
  if (!hasCookie) {
    if (pathname.startsWith('/admin')) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      return NextResponse.redirect(loginUrl);
    }
    if (pathname.startsWith('/student')) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/student/login';
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          // Strip persistent expiry so refreshed auth cookies stay session-only
          const sessionOptions = { ...options };
          delete sessionOptions.maxAge;
          delete sessionOptions.expires;
          supabaseResponse.cookies.set(name, value, sessionOptions);
        });
      },
    },
  });

  // Server-validated auth check (only runs when an auth cookie exists on a page route)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (pathname.startsWith('/admin')) {
    if (!user || user.app_metadata?.role !== 'admin') {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  // Auto-logout Super Admin whenever they leave /admin/* for a public page (e.g., /, /fees, /student)
  if (user && user.app_metadata?.role === 'admin') {
    await supabase.auth.signOut();
    return supabaseResponse;
  }

  if (pathname.startsWith('/student')) {
    if (!user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/student/login';
      return NextResponse.redirect(loginUrl);
    }
  }

  return supabaseResponse;
}

// Note: /api/* routes validate auth directly in their handlers, avoiding double auth.getUser() calls
export const config = {
  matcher: ['/', '/fees/:path*', '/admin/:path*', '/student/:path*'],
};
