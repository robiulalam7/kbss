import { NextRequest, NextResponse } from 'next/server';
import { getPublicServerClient, requireAdminClient } from '@/lib/supabase/server';
import { mapTeacherFromDb, mapTeacherToDb } from '@/lib/supabase/mappers';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabase = getPublicServerClient();
  if (!supabase) {
    return NextResponse.json({ success: false, error: 'Supabase not configured' }, { status: 503 });
  }
  const { data, error } = await supabase
    .from('teachers')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true, data: (data || []).map(mapTeacherFromDb) });
}

export async function POST(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;
  try {
    const body = await req.json();
    const { data, error } = await supabase
      .from('teachers')
      .insert(mapTeacherToDb(body))
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, data: mapTeacherFromDb(data) }, { status: 201 });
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
      return NextResponse.json({ success: false, error: 'Teacher id is required' }, { status: 400 });
    }
    const { data, error } = await supabase
      .from('teachers')
      .update(mapTeacherToDb(updates))
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, data: mapTeacherFromDb(data) });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Invalid payload' }, { status: 400 });
  }
}

export async function PUT(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;
  try {
    const body = await req.json();
    const orderedIds = body?.orderedIds;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0 || !orderedIds.every((id) => typeof id === 'string' && id.trim().length > 0)) {
      return NextResponse.json(
        { success: false, error: 'orderedIds must be a non-empty array of teacher IDs' },
        { status: 400 }
      );
    }

    const results = await Promise.all(
      orderedIds.map((id: string, index: number) =>
        supabase
          .from('teachers')
          .update({ sort_order: index + 1 })
          .eq('id', id)
      )
    );

    const firstError = results.find((r) => r.error)?.error;
    if (firstError) {
      return NextResponse.json({ success: false, error: firstError.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, data: { orderedIds } });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Invalid payload' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const { supabase, errorResponse } = await requireAdminClient();
  if (errorResponse || !supabase) return errorResponse!;
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ success: false, error: 'Teacher id is required' }, { status: 400 });
  }
  const { error } = await supabase.from('teachers').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
  return NextResponse.json({ success: true });
}
