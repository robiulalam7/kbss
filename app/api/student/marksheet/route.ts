import { NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/supabase/server';
import { mapResultFromDb, mapStudentProfileFromDb } from '@/lib/supabase/mappers';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { supabase, user, errorResponse } = await requireAuthUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { data: profileRow, error: profileError } = await supabase
    .from('student_profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    return NextResponse.json({ success: false, error: profileError.message }, { status: 500 });
  }

  if (!profileRow || !profileRow.roll) {
    return NextResponse.json({
      success: true,
      data: { profile: null, marksheet: null },
    });
  }

  const profile = mapStudentProfileFromDb(profileRow);

  const { data: resultRow, error: resultError } = await supabase
    .from('student_results')
    .select('*')
    .eq('roll', profile.roll.trim())
    .maybeSingle();

  if (resultError) {
    return NextResponse.json({ success: false, error: resultError.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    data: {
      profile,
      marksheet: resultRow ? mapResultFromDb(resultRow) : null,
    },
  });
}

