import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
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

  // Refresh session cookies if expired (server-validated, never use getSession() here)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    if (!user || user.app_metadata?.role !== 'admin') {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      return NextResponse.redirect(loginUrl);
    }
  }

  const publicStudentPaths = [
    '/student/login',
    '/student/register',
    '/student/forgot-password',
    '/student/reset-password',
  ];

  // Auto-logout Super Admin whenever they leave /admin/* for a public page (e.g., /, /fees, etc.)
  // Never run on /api/* so admin dashboard API calls keep working.
  const isApiRoute = pathname.startsWith('/api');
  const isAdminRoute = pathname.startsWith('/admin');
  if (!isApiRoute && !isAdminRoute && user && user.app_metadata?.role === 'admin') {
    await supabase.auth.signOut();
    return supabaseResponse;
  }

  if (pathname.startsWith('/student') && !publicStudentPaths.includes(pathname)) {
    if (!user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/student/login';
      return NextResponse.redirect(loginUrl);
    }
    if (user.app_metadata?.role === 'admin') {
      const adminUrl = request.nextUrl.clone();
      adminUrl.pathname = '/admin';
      return NextResponse.redirect(adminUrl);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/', '/fees/:path*', '/admin/:path*', '/student/:path*', '/api/:path*'],
};

