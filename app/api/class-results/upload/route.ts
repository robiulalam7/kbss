import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { requireAdminClient } from '@/lib/supabase/server';
import { classNameToSlug, normalizeClassName } from '@/lib/classUtils';

export const dynamic = 'force-dynamic';

const BUCKET_NAME = 'kbss-class-results';
const MAX_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function POST(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const rawClassName = String(formData.get('className') || '').trim();

    const className = normalizeClassName(rawClassName);
    const classSlug = className ? classNameToSlug(className) : null;

    if (!className || !classSlug) {
      return NextResponse.json(
        { success: false, error: 'সঠিক শ্রেণি নির্বাচন করুন (৬ষ্ঠ–১০ম শ্রেণি)।' },
        { status: 400 }
      );
    }

    if (!file) {
      return NextResponse.json({ success: false, error: 'কোনো PDF ফাইল পাওয়া যায়নি।' }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (ext !== '.pdf' && file.type !== 'application/pdf') {
      return NextResponse.json(
        { success: false, error: 'শুধুমাত্র PDF (.pdf) ফাইল আপলোড করা যাবে।' },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: 'PDF ফাইলের আকার সর্বোচ্চ ২০ MB হতে পারবে।' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const cleanBase = path.basename(file.name, '.pdf').replace(/[^a-zA-Z0-9_-]/g, '_') || 'result';
    // Store inside class-specific folder so storage RLS enforces per-class isolation
    const storagePath = `${classSlug}/${Date.now()}_${cleanBase}.pdf`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storagePath, buffer, {
        contentType: 'application/pdf',
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ success: false, error: uploadError.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      storagePath,
      fileName: file.name,
      fileSize: formatFileSize(file.size),
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'PDF আপলোড করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}
