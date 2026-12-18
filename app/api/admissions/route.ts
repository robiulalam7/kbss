import { NextRequest, NextResponse } from 'next/server';
import { getPublicServerClient, requireAdminClient } from '@/lib/supabase/server';
import { mapAdmissionFromDb, mapAdmissionToDb } from '@/lib/supabase/mappers';

export const dynamic = 'force-dynamic';

// Reading admissions requires an authenticated admin session (contains personal info)
export async function GET() {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;
  const { data, error } = await supabase
    .from('admissions')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true, data: (data || []).map(mapAdmissionFromDb) });
}

// Public submission allowed by RLS policy ("Public submit admissions")
export async function POST(req: NextRequest) {
  const supabase = getPublicServerClient();
  if (!supabase) {
    return NextResponse.json({ success: false, error: 'Supabase not configured' }, { status: 503 });
  }
  try {
    const body = await req.json();
    const payload = mapAdmissionToDb(body);
    const { error } = await supabase.from('admissions').insert(payload);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, data: body }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Invalid payload' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;
  try {
    const { id, status } = await req.json();
    if (!id || !['Pending', 'Approved', 'Rejected'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Valid id and status are required' }, { status: 400 });
    }
    const { data, error } = await supabase
      .from('admissions')
      .update({ status })
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, data: mapAdmissionFromDb(data) });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Invalid payload' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ success: false, error: 'Admission id is required' }, { status: 400 });
  }
  const { error } = await supabase.from('admissions').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
  return NextResponse.json({ success: true });
}
