import { NextRequest, NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/supabase/server';
import { normalizeClassName } from '@/lib/classUtils';

export const dynamic = 'force-dynamic';

const BUCKET_NAME = 'kbss-class-results';

export async function GET(req: NextRequest) {
  const { supabase, user, errorResponse } = await requireAuthUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const id = req.nextUrl.searchParams.get('id')?.trim();
  const mode = req.nextUrl.searchParams.get('mode')?.trim();
  const shouldDownload = req.nextUrl.searchParams.get('download') === '1';

  if (!id) {
    return NextResponse.json({ success: false, error: 'Sheet id is required' }, { status: 400 });
  }

  const isAdmin = user.app_metadata?.role === 'admin';

  // Fetch sheet using session client (RLS also blocks unauthorized cross-class reads)
  const { data: sheet, error } = await supabase
    .from('class_result_sheets')
    .select('id, class_name, storage_path, external_url, file_name')
    .eq('id', id)
    .maybeSingle();

  if (error || !sheet) {
    return NextResponse.json(
      { success: false, error: 'আপনি শুধুমাত্র আপনার নিবন্ধিত শ্রেণির রেজাল্ট শিট দেখতে পারবেন।' },
      { status: 403 }
    );
  }

  // Double-check class match in API layer for defense in depth
  if (!isAdmin) {
    const { data: profile } = await supabase
      .from('student_profiles')
      .select('class_name')
      .eq('id', user.id)
      .maybeSingle();

    const studentClass = normalizeClassName(profile?.class_name);
    if (!studentClass || studentClass !== sheet.class_name) {
      return NextResponse.json(
        { success: false, error: 'অন্য শ্রেণির রেজাল্ট শিট দেখা বা ডাউনলোড করার অনুমতি নেই।' },
        { status: 403 }
      );
    }
  }

  if (!sheet.storage_path && sheet.external_url && /^https?:\/\//i.test(sheet.external_url)) {
    if (mode === 'json') {
      return NextResponse.json({ success: true, url: sheet.external_url });
    }
    return NextResponse.redirect(sheet.external_url);
  }

  if (!sheet.storage_path) {
    return NextResponse.json(
      { success: false, error: 'PDF ফাইলটি পাওয়া যায়নি।' },
      { status: 404 }
    );
  }

  const { data: signed, error: signError } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(
      sheet.storage_path,
      600,
      shouldDownload ? { download: sheet.file_name || 'result-sheet.pdf' } : undefined
    );

  if (signError || !signed?.signedUrl) {
    return NextResponse.json(
      { success: false, error: signError?.message || 'ডাউনলোড লিঙ্ক তৈরি করা যায়নি।' },
      { status: 500 }
    );
  }

  if (mode === 'json') {
    return NextResponse.json({ success: true, url: signed.signedUrl });
  }

  return NextResponse.redirect(signed.signedUrl);
}
