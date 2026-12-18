import { NextRequest, NextResponse } from 'next/server';
import { requireAuthUser, requireAdminClient } from '@/lib/supabase/server';
import { mapStudyResourceFromDb } from '@/lib/supabase/mappers';

export const dynamic = 'force-dynamic';

const RESOURCES_BUCKET = 'kbss-resources';

// Authenticated students and admins can read study resources
export async function GET(req: NextRequest) {
  const { supabase, errorResponse } = await requireAuthUser();
  if (errorResponse || !supabase) return errorResponse!;

  const className = req.nextUrl.searchParams.get('className')?.trim();
  let query = supabase
    .from('study_resources')
    .select('*')
    .order('created_at', { ascending: false });

  if (className && className !== 'all' && className !== 'সকল শ্রেণি') {
    query = query.in('class_name', [className, 'সকল শ্রেণি']);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    data: (data || []).map(mapStudyResourceFromDb),
  });
}

// Admin only: save new study resource metadata
export async function POST(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;

  try {
    const body = await req.json();
    const title = String(body?.title || '').trim();
    const fileUrl = String(body?.fileUrl || '').trim();
    const fileName = String(body?.fileName || title).trim();
    const fileType = body?.fileType;

    if (!title || !fileUrl) {
      return NextResponse.json(
        { success: false, error: 'শিরোনাম এবং ফাইল/লিঙ্ক আবশ্যক।' },
        { status: 400 }
      );
    }

    if (!['pdf', 'doc', 'docx', 'link'].includes(fileType)) {
      return NextResponse.json(
        { success: false, error: 'শুধুমাত্র PDF, DOC, DOCX অথবা বৈধ লিঙ্ক অনুমোদিত।' },
        { status: 400 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('study_resources')
      .insert({
        title,
        subject: String(body?.subject || '').trim(),
        class_name: String(body?.className || 'সকল শ্রেণি').trim(),
        student_group: String(body?.studentGroup || 'সকল বিভাগ').trim(),
        file_url: fileUrl,
        file_name: fileName,
        file_type: fileType,
        file_size: String(body?.fileSize || '').trim(),
        storage_path: String(body?.storagePath || '').trim(),
        description: String(body?.description || '').trim(),
        uploaded_by: user?.email || 'admin',
      })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { success: true, data: mapStudyResourceFromDb(data) },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'অবৈধ তথ্য পাঠানো হয়েছে।' },
      { status: 400 }
    );
  }
}

// Admin only: delete study resource and its Supabase Storage object
export async function DELETE(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;

  const id = req.nextUrl.searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json({ success: false, error: 'Resource id is required' }, { status: 400 });
  }

  const { data: existing, error: fetchError } = await supabase
    .from('study_resources')
    .select('storage_path')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ success: false, error: fetchError.message }, { status: 400 });
  }

  if (existing?.storage_path) {
    await supabase.storage.from(RESOURCES_BUCKET).remove([existing.storage_path]);
  }

  const { error } = await supabase.from('study_resources').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}

