import { NextRequest, NextResponse } from 'next/server';
import { requireAdminClient, requireAuthUser } from '@/lib/supabase/server';
import { classNameToSlug, normalizeClassName } from '@/lib/classUtils';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

const BUCKET_NAME = 'kbss-class-results';

function mapSheetPublic(row: any) {
  return {
    id: row.id,
    className: row.class_name,
    classSlug: row.class_slug,
    examName: row.exam_name,
    year: row.year,
    publishDate: row.publish_date || '',
    description: row.description || '',
    fileName: row.file_name || '',
    fileSize: row.file_size || '',
    hasFile: Boolean(row.storage_path || row.external_url),
    isExternal: Boolean(!row.storage_path && row.external_url),
    updatedAt: row.updated_at,
  };
}

// GET:
// - Admin: returns all class result sheets (6-10)
// - Student: returns ONLY the sheet matching their own registered class_name
export async function GET() {
  const { supabase, user, errorResponse } = await requireAuthUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const isAdmin = user.app_metadata?.role === 'admin';

  if (isAdmin) {
    const { data, error } = await supabase
      .from('class_result_sheets')
      .select('id, class_name, class_slug, exam_name, year, publish_date, description, storage_path, external_url, file_name, file_size, updated_at')
      .order('class_slug', { ascending: true });

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { success: true, isAdmin: true, data: (data || []).map(mapSheetPublic) },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    );
  }

  // Strictly resolve student's registered class from DB (never trust request query params)
  const { data: profile, error: profError } = await supabase
    .from('student_profiles')
    .select('class_name')
    .eq('id', user.id)
    .maybeSingle();

  if (profError) {
    return NextResponse.json({ success: false, error: profError.message }, { status: 500 });
  }

  const normalizedClass = normalizeClassName(profile?.class_name);
  if (!normalizedClass) {
    return NextResponse.json(
      { success: true, isAdmin: false, studentClass: profile?.class_name || null, data: [] },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    );
  }

  const { data, error } = await supabase
    .from('class_result_sheets')
    .select('id, class_name, class_slug, exam_name, year, publish_date, description, storage_path, external_url, file_name, file_size, updated_at')
    .eq('class_name', normalizedClass);

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json(
    {
      success: true,
      isAdmin: false,
      studentClass: normalizedClass,
      data: (data || []).map(mapSheetPublic),
    },
    { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
  );
}

// POST: Admin only — create or replace the single PDF result sheet for a class
export async function POST(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;

  try {
    const body = await req.json();
    const className = normalizeClassName(body?.className);
    const classSlug = className ? classNameToSlug(className) : null;
    const examName = String(body?.examName || '').trim();
    const year = String(body?.year || '2026').trim();
    const publishDate = String(body?.publishDate || '').trim();
    const description = String(body?.description || '').trim();
    const storagePath = body?.storagePath ? String(body.storagePath).trim() : null;
    const externalUrl = body?.externalUrl ? String(body.externalUrl).trim() : null;
    const fileName = String(body?.fileName || '').trim();
    const fileSize = String(body?.fileSize || '').trim();

    if (!className || !classSlug) {
      return NextResponse.json(
        { success: false, error: 'সঠিক শ্রেণি নির্বাচন করুন (৬ষ্ঠ–১০ম শ্রেণি)।' },
        { status: 400 }
      );
    }

    if (!examName) {
      return NextResponse.json(
        { success: false, error: 'পরীক্ষার নাম আবশ্যক।' },
        { status: 400 }
      );
    }

    if (!storagePath && !externalUrl) {
      return NextResponse.json(
        { success: false, error: 'PDF ফাইল আপলোড করুন অথবা PDF লিঙ্ক দিন।' },
        { status: 400 }
      );
    }

    if (externalUrl && !/^https?:\/\//i.test(externalUrl)) {
      return NextResponse.json(
        { success: false, error: 'সঠিক http/https লিঙ্ক দিন।' },
        { status: 400 }
      );
    }

    if (storagePath && !storagePath.startsWith(`${classSlug}/`)) {
      return NextResponse.json(
        { success: false, error: 'অবৈধ ফাইল পাথ।' },
        { status: 400 }
      );
    }

    // Check existing sheet so we can remove the old replaced storage object
    const { data: existing } = await supabase
      .from('class_result_sheets')
      .select('storage_path')
      .eq('class_name', className)
      .maybeSingle();

    const payload = {
      class_name: className,
      class_slug: classSlug,
      exam_name: examName,
      year,
      publish_date: publishDate,
      description,
      storage_path: storagePath,
      external_url: storagePath ? null : externalUrl,
      file_name: fileName || `${classSlug}-result-${year}.pdf`,
      file_size: fileSize,
      updated_at: new Date().toISOString(),
    };

    const { data: saved, error } = await supabase
      .from('class_result_sheets')
      .upsert(payload, { onConflict: 'class_name' })
      .select('id, class_name, class_slug, exam_name, year, publish_date, description, storage_path, external_url, file_name, file_size, updated_at')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    // Clean up old file if replaced
    if (existing?.storage_path && existing.storage_path !== storagePath) {
      await supabase.storage.from(BUCKET_NAME).remove([existing.storage_path]);
    }

    return NextResponse.json({ success: true, data: mapSheetPublic(saved) });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'অবৈধ তথ্য পাঠানো হয়েছে।' },
      { status: 400 }
    );
  }
}

// DELETE: Admin only — remove a class result sheet and its private PDF file
export async function DELETE(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;

  const id = req.nextUrl.searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json({ success: false, error: 'Sheet id is required' }, { status: 400 });
  }

  const { data: existing, error: fetchError } = await supabase
    .from('class_result_sheets')
    .select('id, storage_path')
    .eq('id', id)
    .maybeSingle();

  if (fetchError || !existing) {
    return NextResponse.json(
      { success: false, error: 'রেজাল্ট শিটটি খুঁজে পাওয়া যায়নি।' },
      { status: 404 }
    );
  }

  const { error: deleteError } = await supabase
    .from('class_result_sheets')
    .delete()
    .eq('id', id);

  if (deleteError) {
    return NextResponse.json({ success: false, error: deleteError.message }, { status: 400 });
  }

  if (existing.storage_path) {
    await supabase.storage.from(BUCKET_NAME).remove([existing.storage_path]);
  }

  return NextResponse.json({ success: true });
}
