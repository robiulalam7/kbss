import { NextRequest, NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const RESOURCES_BUCKET = 'kbss-resources';

export async function GET(req: NextRequest) {
  const { supabase, errorResponse } = await requireAuthUser();
  if (errorResponse || !supabase) return errorResponse!;

  const id = req.nextUrl.searchParams.get('id')?.trim();
  const mode = req.nextUrl.searchParams.get('mode')?.trim();

  if (!id) {
    return NextResponse.json({ success: false, error: 'Resource id is required' }, { status: 400 });
  }

  const { data: resource, error } = await supabase
    .from('study_resources')
    .select('id, file_url, file_name, storage_path, file_type')
    .eq('id', id)
    .maybeSingle();

  if (error || !resource) {
    return NextResponse.json(
      { success: false, error: 'রিসোর্সটি খুঁজে পাওয়া যায়নি।' },
      { status: 404 }
    );
  }

  // External link (e.g., Google Drive PDF/DOC for large files)
  if (!resource.storage_path && /^https?:\/\//i.test(resource.file_url)) {
    if (mode === 'json') {
      return NextResponse.json({ success: true, url: resource.file_url });
    }
    return NextResponse.redirect(resource.file_url);
  }

  if (!resource.storage_path) {
    return NextResponse.json(
      { success: false, error: 'ফাইলের ঠিকানা পাওয়া যায়নি।' },
      { status: 404 }
    );
  }

  const shouldDownload = req.nextUrl.searchParams.get('download') === '1';
  const { data: signed, error: signError } = await supabase.storage
    .from(RESOURCES_BUCKET)
    .createSignedUrl(
      resource.storage_path,
      600,
      shouldDownload ? { download: resource.file_name } : undefined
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

