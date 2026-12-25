import { NextRequest, NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { getSupabaseUrl, requireAdminClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const MAX_ADMINS = 3;
const MAX_ADMINS_ERROR_MSG =
  'সর্বোচ্চ ৩টি সুপার অ্যাডমিন অ্যাকাউন্ট তৈরি করা যাবে। নতুন অ্যাডমিন যোগ করতে হলে আগে একটি পুরোনো অ্যাডমিন মুছে ফেলুন।';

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

// List all admin profiles (strictly admin only)
export async function GET() {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('admin_profiles')
    .select('id, email, full_name, role, phone, created_at')
    .order('created_at', { ascending: true });

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    currentAdminId: user?.id || null,
    serverKeyAvailable: Boolean(getServerAdminClient()),
    maxAdmins: MAX_ADMINS,
    data: (data || []).map((row) => ({
      id: row.id,
      email: row.email,
      fullName: row.full_name,
      role: row.role,
      phone: row.phone || '',
      createdAt: row.created_at,
    })),
  });
}

// Create a new Super Admin / Admin account (strictly admin only, zero emails sent)
export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdminClient();
  if (errorResponse) return errorResponse;

  const adminClient = getServerAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      {
        success: false,
        error:
          'সার্ভার কি (SUPABASE_SERVICE_ROLE_KEY) এই পরিবেশে পাওয়া যায়নি। লাইভ Vercel সাইটে (/admin/admins) এটি স্বয়ংক্রিয়ভাবে কাজ করবে।',
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');
    const fullName = String(body?.fullName || '').trim();
    const phone = String(body?.phone || '').trim();
    const role = body?.role === 'admin' ? 'admin' : 'superadmin';

    if (!fullName) {
      return NextResponse.json(
        { success: false, error: 'অ্যাডমিনের পূর্ণ নাম আবশ্যক।' },
        { status: 400 }
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'সঠিক ইমেইল ঠিকানা দিন (যেমন: admin2@gmail.com)।' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' },
        { status: 400 }
      );
    }

    // Enforce hard limit of 3 admins before creating the Auth user
    const { count: currentAdminCount, error: countError } = await adminClient
      .from('admin_profiles')
      .select('id', { count: 'exact', head: true });

    if (countError) {
      return NextResponse.json(
        { success: false, error: `অ্যাডমিন সংখ্যা যাচাই ব্যর্থ: ${countError.message}` },
        { status: 500 }
      );
    }

    if ((currentAdminCount ?? 0) >= MAX_ADMINS) {
      return NextResponse.json(
        { success: false, error: MAX_ADMINS_ERROR_MSG },
        { status: 403 }
      );
    }

    // Create confirmed Auth user with app_metadata.role = 'admin' (no email rate limit!)
    const { data: created, error: createError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role: 'admin' },
      user_metadata: { full_name: fullName },
    });

    if (createError || !created?.user) {
      const msg = (createError?.message || '').toLowerCase();
      if (msg.includes('max_admins_reached') || msg.includes('maximum limit of 3')) {
        return NextResponse.json(
          { success: false, error: MAX_ADMINS_ERROR_MSG },
          { status: 403 }
        );
      }
      if (msg.includes('already been registered') || msg.includes('already exists') || msg.includes('duplicate')) {
        return NextResponse.json(
          {
            success: false,
            error:
              'এই ইমেইলটি ইতিমধ্যে নিবন্ধিত আছে। অনুগ্রহ করে নতুন একটি আলাদা ইমেইল ব্যবহার করুন।',
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { success: false, error: createError?.message || 'অ্যাডমিন তৈরি করতে সমস্যা হয়েছে।' },
        { status: 400 }
      );
    }

    // Upsert into public.admin_profiles (the auth.users trigger auto-creates the row on role='admin')
    const { data: profileRow, error: profileError } = await adminClient
      .from('admin_profiles')
      .upsert(
        {
          id: created.user.id,
          email,
          full_name: fullName,
          role,
          phone,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select('id, email, full_name, role, phone, created_at')
      .single();

    if (profileError) {
      await adminClient.auth.admin.deleteUser(created.user.id);
      if (profileError.message.toLowerCase().includes('max_admins_reached')) {
        return NextResponse.json(
          { success: false, error: MAX_ADMINS_ERROR_MSG },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { success: false, error: `admin_profiles সংরক্ষণ ব্যর্থ: ${profileError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          id: profileRow.id,
          email: profileRow.email,
          fullName: profileRow.full_name,
          role: profileRow.role,
          phone: profileRow.phone || '',
          createdAt: profileRow.created_at,
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'অবৈধ তথ্য পাঠানো হয়েছে।' },
      { status: 400 }
    );
  }
}

// Delete an admin account (cannot delete yourself; strictly verifies row is in admin_profiles)
export async function DELETE(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;

  const adminClient = getServerAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      {
        success: false,
        error:
          'সার্ভার কি (SUPABASE_SERVICE_ROLE_KEY) এই পরিবেশে পাওয়া যায়নি। লাইভ Vercel সাইট থেকে মুছুন।',
      },
      { status: 503 }
    );
  }

  const id = req.nextUrl.searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json({ success: false, error: 'Admin id is required' }, { status: 400 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user?.id === id) {
    return NextResponse.json(
      { success: false, error: 'নিরাপত্তার কারণে আপনি নিজের অ্যাকাউন্ট মুছতে পারবেন না।' },
      { status: 400 }
    );
  }

  // Ensure target exists in admin_profiles so this route can never delete a student account
  const { data: target, error: lookupError } = await adminClient
    .from('admin_profiles')
    .select('id')
    .eq('id', id)
    .maybeSingle();

  if (lookupError || !target) {
    return NextResponse.json(
      { success: false, error: 'অ্যাডমিন অ্যাকাউন্টটি খুঁজে পাওয়া যায়নি।' },
      { status: 404 }
    );
  }

  const { error: deleteProfileError } = await adminClient
    .from('admin_profiles')
    .delete()
    .eq('id', id);

  if (deleteProfileError) {
    return NextResponse.json(
      { success: false, error: deleteProfileError.message },
      { status: 500 }
    );
  }

  const { error: deleteAuthError } = await adminClient.auth.admin.deleteUser(id);
  if (deleteAuthError) {
    return NextResponse.json(
      { success: false, error: deleteAuthError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}

