import { NextRequest, NextResponse } from 'next/server';
import { getPublicServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const trackingNo = req.nextUrl.searchParams.get('trackingNo')?.trim();
  if (!trackingNo) {
    return NextResponse.json(
      { success: false, error: 'অনুগ্রহ করে ট্র্যাকিং নম্বর লিখুন (যেমন: KBSS-2026-1)।' },
      { status: 400 }
    );
  }

  const supabase = getPublicServerClient();
  if (!supabase) {
    return NextResponse.json(
      { success: false, error: 'ডেটাবেস সংযোগ পাওয়া যায়নি।' },
      { status: 503 }
    );
  }

  const { data, error } = await supabase.rpc('track_admission', {
    p_tracking_no: trackingNo,
  });

  if (error) {
    return NextResponse.json(
      { success: false, error: error.message || 'স্ট্যাটাস যাচাই করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      {
        success: false,
        error: `"${trackingNo}" ট্র্যাকিং নম্বরের কোনো আবেদন পাওয়া যায়নি। সঠিক নম্বরটি যাচাই করে আবার চেষ্টা করুন।`,
      },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, data });
}

