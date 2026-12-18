import { NextRequest, NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { getSupabaseUrl } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

function getServerAdminClient() {
  const url = getSupabaseUrl();
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

  if (!url || !serviceKey || !serviceKey.trim()) {
    return null;
  }

  return createSupabaseClient(url, serviceKey.trim(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function POST(req: NextRequest) {
  const adminClient = getServerAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { success: false, fallback: true, error: 'Server admin key not configured locally' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');
    const fullName = String(body?.fullName || '').trim();
    const roll = String(body?.roll || '').trim();
    const reg = String(body?.reg || '').trim();
    const className = String(body?.className || '১০ম শ্রেণি').trim();
    const studentGroup = String(body?.studentGroup || 'সাধারণ').trim();
    const session = String(body?.session || '2026').trim();
    const phone = String(body?.phone || '').trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন (যেমন: student@gmail.com)।' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' },
        { status: 400 }
      );
    }

    if (!fullName || !roll || !className) {
      return NextResponse.json(
        { success: false, error: 'পূর্ণ নাম, রোল নম্বর এবং শ্রেণি আবশ্যক।' },
        { status: 400 }
      );
    }

    // Create auto-confirmed user server-side (bypasses Supabase free-tier email rate limit)
    // Hardcode app_metadata.role = 'student' so callers can NEVER escalate to admin
    const { data: created, error: createError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role: 'student' },
      user_metadata: {
        full_name: fullName,
        roll,
        reg,
        class_name: className,
        student_group: studentGroup,
        session,
        phone,
      },
    });

    if (createError || !created?.user) {
      const msg = (createError?.message || '').toLowerCase();
      if (msg.includes('already been registered') || msg.includes('already exists') || msg.includes('duplicate')) {
        return NextResponse.json(
          {
            success: false,
            error:
              'এই ইমেইলটি দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি আছে। অনুগ্রহ করে নতুন একটি আলাদা ইমেইল ব্যবহার করুন অথবা লগইন করুন।',
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { success: false, error: createError?.message || 'অ্যাকাউন্ট তৈরি করতে সমস্যা হয়েছে।' },
        { status: 400 }
      );
    }

    // Insert student profile immediately in public.student_profiles
    const { error: profileError } = await adminClient.from('student_profiles').upsert(
      {
        id: created.user.id,
        email,
        full_name: fullName,
        roll,
        reg,
        class_name: className,
        student_group: studentGroup,
        session,
        phone,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (profileError) {
      // Clean up orphaned auth user so student can retry cleanly
      await adminClient.auth.admin.deleteUser(created.user.id);
      return NextResponse.json(
        { success: false, error: `প্রোফাইল সংরক্ষণ ব্যর্থ: ${profileError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        email,
        userId: created.user.id,
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'অ্যাকাউন্ট তৈরি করতে সমস্যা হয়েছে।' },
      { status: 400 }
    );
  }
}

