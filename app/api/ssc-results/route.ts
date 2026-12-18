import { NextRequest, NextResponse } from 'next/server';
import { getPublicServerClient, requireAdminClient } from '@/lib/supabase/server';
import { mapSscResultFromDb, mapSscResultToDb } from '@/lib/supabase/mappers';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabase = getPublicServerClient();
  if (!supabase) {
    return NextResponse.json({ success: false, error: 'Supabase not configured' }, { status: 503 });
  }
  const { data, error } = await supabase
    .from('ssc_results')
    .select('*')
    .order('year', { ascending: false });

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true, data: (data || []).map(mapSscResultFromDb) });
}

export async function POST(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;
  try {
    const body = await req.json();
    if (body.year) {
      await supabase.from('ssc_results').delete().eq('year', String(body.year));
    }
    const { data, error } = await supabase
      .from('ssc_results')
      .insert(mapSscResultToDb(body))
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, data: mapSscResultFromDb(data) }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Invalid payload' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;
  try {
    const { id, ...updates } = await req.json();
    if (!id) {
      return NextResponse.json({ success: false, error: 'SSC result id is required' }, { status: 400 });
    }
    const { data, error } = await supabase
      .from('ssc_results')
      .update(mapSscResultToDb(updates))
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, data: mapSscResultFromDb(data) });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Invalid payload' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ success: false, error: 'SSC result id is required' }, { status: 400 });
  }
  const { error } = await supabase.from('ssc_results').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
  return NextResponse.json({ success: true });
}
