import { NextResponse } from 'next/server';
import { getPublicServerClient, createAuthServerClient } from '@/lib/supabase/server';
import {
  mapNoticeFromDb,
  mapTeacherFromDb,
  mapSlideFromDb,
  mapTickerFromDb,
  mapResultFromDb,
  mapSscResultFromDb,
  mapGalleryFromDb,
} from '@/lib/supabase/mappers';
import { StudentResult } from '@/types/school';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET() {
  const supabase = getPublicServerClient();
  if (!supabase) {
    return NextResponse.json(
      { success: false, error: 'Supabase is not configured' },
      { status: 503 }
    );
  }

  try {
    let isAdmin = false;
    const authClient = createAuthServerClient();
    if (authClient) {
      const {
        data: { user },
      } = await authClient.auth.getUser();
      isAdmin = Boolean(user && user.app_metadata?.role === 'admin');
    }

    const [
      settingsRes,
      noticesRes,
      teachersRes,
      slidesRes,
      tickerRes,
      resultsRes,
      sscRes,
      galleryRes,
    ] = await Promise.all([
      supabase.from('school_settings').select('data').eq('id', 'default').maybeSingle(),
      supabase.from('notices').select('*').order('created_at', { ascending: false }).order('id', { ascending: false }),
      supabase.from('teachers').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
      supabase.from('hero_slides').select('*').order('id', { ascending: true }),
      supabase.from('ticker_items').select('*').order('id', { ascending: true }),
      supabase.from('student_results').select('*').order('created_at', { ascending: false }),
      supabase.from('ssc_results').select('*').order('year', { ascending: false }),
      supabase.from('gallery_items').select('*').order('created_at', { ascending: false }),
    ]);

    const firstError =
      settingsRes.error ||
      noticesRes.error ||
      teachersRes.error ||
      slidesRes.error ||
      tickerRes.error ||
      resultsRes.error ||
      sscRes.error ||
      galleryRes.error;

    if (firstError) {
      return NextResponse.json({ success: false, error: firstError.message }, { status: 500 });
    }

    const resultsMap: Record<string, StudentResult> = {};
    for (const row of resultsRes.data || []) {
      const mapped = mapResultFromDb(row);
      resultsMap[mapped.roll] = mapped;
    }

    return NextResponse.json(
      {
        success: true,
        adminWritesEnabled: isAdmin,
        data: {
          schoolInfo: settingsRes.data?.data ?? null,
          notices: (noticesRes.data || []).map(mapNoticeFromDb),
          teachers: (teachersRes.data || []).map(mapTeacherFromDb),
          slides: (slidesRes.data || []).map(mapSlideFromDb),
          ticker: (tickerRes.data || []).map(mapTickerFromDb),
          results: resultsMap,
          sscResults: (sscRes.data || []).map(mapSscResultFromDb),
          gallery: (galleryRes.data || []).map(mapGalleryFromDb),
        },
      },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to load school data' },
      { status: 500 }
    );
  }
}
