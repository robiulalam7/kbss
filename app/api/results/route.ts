import { NextRequest, NextResponse } from 'next/server';
import { getPublicServerClient, requireAdminClient } from '@/lib/supabase/server';
import { mapResultFromDb, mapResultToDb } from '@/lib/supabase/mappers';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const supabase = getPublicServerClient();
  if (!supabase) {
    return NextResponse.json({ success: false, error: 'Supabase not configured' }, { status: 503 });
  }
  const roll = req.nextUrl.searchParams.get('roll')?.trim();
  if (roll) {
    const { data, error } = await supabase
      .from('student_results')
      .select('*')
      .eq('roll', roll)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true, data: data ? mapResultFromDb(data) : null });
  }

  const { data, error } = await supabase
    .from('student_results')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true, data: (data || []).map(mapResultFromDb) });
}

export async function POST(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;
  try {
    const body = await req.json();
    const { data, error } = await supabase
      .from('student_results')
      .upsert(mapResultToDb(body), { onConflict: 'roll' })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, data: mapResultFromDb(data) }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Invalid payload' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;
  const roll = req.nextUrl.searchParams.get('roll')?.trim();
  if (!roll) {
    return NextResponse.json({ success: false, error: 'Student roll is required' }, { status: 400 });
  }
  const { error } = await supabase.from('student_results').delete().eq('roll', roll);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
  return NextResponse.json({ success: true });
}
