import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { requireAdminClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const RESOURCES_BUCKET = 'kbss-resources';
const MAX_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);
const MIME_BY_EXT: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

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

    if (!file) {
      return NextResponse.json({ success: false, error: 'কোনো ফাইল পাওয়া যায়নি।' }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { success: false, error: 'শুধুমাত্র PDF (.pdf), DOC (.doc) অথবা DOCX (.docx) ফাইল আপলোড করা যাবে।' },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: 'ফাইলের আকার সর্বোচ্চ ২০ এমবি (20 MB) হতে পারবে।' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const cleanBase = path.basename(file.name, ext).replace(/[^a-zA-Z0-9_-]/g, '_') || 'resource';
    const storagePath = `${Date.now()}_${cleanBase}${ext}`;
    const contentType = MIME_BY_EXT[ext] || file.type || 'application/octet-stream';

    const { error: uploadError } = await supabase.storage
      .from(RESOURCES_BUCKET)
      .upload(storagePath, buffer, {
        contentType,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ success: false, error: uploadError.message }, { status: 400 });
    }

    const fileType = ext.replace('.', '') as 'pdf' | 'doc' | 'docx';

    return NextResponse.json({
      success: true,
      storagePath,
      fileUrl: `storage://${RESOURCES_BUCKET}/${storagePath}`,
      fileName: file.name,
      fileType,
      fileSize: formatFileSize(file.size),
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'ফাইল আপলোড করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

