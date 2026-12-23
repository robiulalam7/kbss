import { NextRequest, NextResponse } from 'next/server';
import { getPublicServerClient, requireAdminClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET() {
  const supabase = getPublicServerClient();
  if (!supabase) {
    return NextResponse.json({ success: false, error: 'Supabase not configured' }, { status: 503 });
  }

  const { data, error } = await supabase
    .from('fee_structure')
    .select('data, updated_at')
    .eq('id', 'default')
    .maybeSingle();

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json(
    {
      success: true,
      data: data?.data ?? null,
      updatedAt: data?.updated_at ?? null,
    },
    { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
  );
}

export async function PUT(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;

  try {
    const body = await req.json();
    const { data, error } = await supabase
      .from('fee_structure')
      .upsert({
        id: 'default',
        data: body,
        updated_at: new Date().toISOString(),
      })
      .select('data, updated_at')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      data: data.data,
      updatedAt: data.updated_at,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'অবৈধ তথ্য পাঠানো হয়েছে।' },
      { status: 400 }
    );
  }
}

