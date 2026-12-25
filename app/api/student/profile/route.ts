import { NextRequest, NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/supabase/server';
import { mapStudentProfileFromDb } from '@/lib/supabase/mappers';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { supabase, user, errorResponse } = await requireAuthUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { data, error } = await supabase
    .from('student_profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  // If user registered with email confirmation enabled, auto-create profile from signup metadata on first login
  if (!data && user.user_metadata?.full_name && user.user_metadata?.roll) {
    const bootstrapPayload = {
      id: user.id,
      email: user.email || '',
      full_name: String(user.user_metadata.full_name).trim(),
      roll: String(user.user_metadata.roll).trim(),
      reg: String(user.user_metadata.reg || '').trim(),
      class_name: String(user.user_metadata.class_name || '১০ম শ্রেণি').trim(),
      student_group: String(user.user_metadata.student_group || 'সাধারণ').trim(),
      session: String(user.user_metadata.session || '2026').trim(),
      phone: String(user.user_metadata.phone || '').trim(),
      updated_at: new Date().toISOString(),
    };
    const { data: created, error: insertErr } = await supabase
      .from('student_profiles')
      .upsert(bootstrapPayload, { onConflict: 'id' })
      .select('*')
      .single();

    if (!insertErr && created) {
      return NextResponse.json({ success: true, data: mapStudentProfileFromDb(created) });
    }
  }

  return NextResponse.json({
    success: true,
    data: data ? mapStudentProfileFromDb(data) : null,
  });
}

export async function PUT(req: NextRequest) {
  const { supabase, user, errorResponse } = await requireAuthUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  // Prevent admin accounts from being mixed into public.student_profiles
  if (user.app_metadata?.role === 'admin') {
    return NextResponse.json(
      { success: false, error: 'অ্যাডমিন অ্যাকাউন্ট student_profiles-এ সংরক্ষণ করা যাবে না।' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const fullName = String(body?.fullName || '').trim();
    const roll = String(body?.roll || '').trim();
    const className = String(body?.className || '').trim();

    if (!fullName || !roll || !className) {
      return NextResponse.json(
        { success: false, error: 'নাম, রোল নম্বর এবং শ্রেণি আবশ্যক।' },
        { status: 400 }
      );
    }

    // Once registered, lock class_name server-side so students cannot switch classes to access other classes' result PDFs
    const { data: existingProfile } = await supabase
      .from('student_profiles')
      .select('class_name')
      .eq('id', user.id)
      .maybeSingle();

    const lockedClassName = existingProfile?.class_name || className;

    const payload = {
      id: user.id, // Always bind to verified session user ID
      email: user.email || '',
      full_name: fullName,
      roll,
      reg: String(body?.reg || '').trim(),
      class_name: lockedClassName,
      student_group: String(body?.studentGroup || 'সাধারণ').trim(),
      session: String(body?.session || '2026').trim(),
      phone: String(body?.phone || '').trim(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('student_profiles')
      .upsert(payload, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, data: mapStudentProfileFromDb(data) });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'প্রোফাইল সংরক্ষণ ব্যর্থ হয়েছে।' },
      { status: 400 }
    );
  }
}

