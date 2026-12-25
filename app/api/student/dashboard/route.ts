import { NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/supabase/server';
import {
  mapResultFromDb,
  mapStudentProfileFromDb,
  mapStudyResourceFromDb,
} from '@/lib/supabase/mappers';
import { normalizeClassName } from '@/lib/classUtils';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET() {
  const { supabase, user, errorResponse } = await requireAuthUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  // Fetch profile and study resources in parallel in one single authenticated round-trip
  const [profileRes, resourcesRes] = await Promise.all([
    supabase.from('student_profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase
      .from('study_resources')
      .select('id, title, description, class_name, subject, student_group, file_url, file_name, file_type, file_size, created_at')
      .order('created_at', { ascending: false }),
  ]);

  if (profileRes.error) {
    return NextResponse.json({ success: false, error: profileRes.error.message }, { status: 500 });
  }

  let profileRow = profileRes.data;

  // Bootstrap profile from signup metadata if first login after email confirmation
  if (!profileRow && user.user_metadata?.full_name && user.user_metadata?.roll) {
    const bootstrapPayload = {
      id: user.id,
      email: user.email || '',
      full_name: String(user.user_metadata.full_name).trim(),
      roll: String(user.user_metadata.roll).trim(),
      reg: String(user.user_metadata.reg || '').trim(),
      class_name: String(user.user_metadata.class_name || '১০ম শ্রেণি').trim(),
      student_group: String(user.user_metadata.student_group || 'সাধারণ').trim(),
      session: String(user.user_metadata.session || '2026').trim(),
      phone: String(user.user_metadata.phone || '').trim(),
      updated_at: new Date().toISOString(),
    };
    const { data: created, error: insertErr } = await supabase
      .from('student_profiles')
      .upsert(bootstrapPayload, { onConflict: 'id' })
      .select('*')
      .single();

    if (!insertErr && created) {
      profileRow = created;
    }
  }

  const profile = profileRow ? mapStudentProfileFromDb(profileRow) : null;
  const normalizedClass = normalizeClassName(profile?.className);

  // Fetch marksheet and own-class PDF result sheet in parallel
  const [marksheetRes, classResultRes] = await Promise.all([
    profile?.roll
      ? supabase
          .from('student_results')
          .select('*')
          .eq('roll', profile.roll.trim())
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    normalizedClass
      ? supabase
          .from('class_result_sheets')
          .select('id, class_name, class_slug, exam_name, year, publish_date, description, storage_path, external_url, file_name, file_size, updated_at')
          .eq('class_name', normalizedClass)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const classResultSheets = (classResultRes.data || []).map((row: any) => ({
    id: row.id,
    className: row.class_name,
    classSlug: row.class_slug,
    examName: row.exam_name,
    year: row.year,
    publishDate: row.publish_date || '',
    description: row.description || '',
    fileName: row.file_name || '',
    fileSize: row.file_size || '',
    hasFile: Boolean(row.storage_path || row.external_url),
    isExternal: Boolean(!row.storage_path && row.external_url),
    updatedAt: row.updated_at,
  }));

  return NextResponse.json(
    {
      success: true,
      data: {
        profile,
        marksheet: marksheetRes.data ? mapResultFromDb(marksheetRes.data) : null,
        resources: (resourcesRes.data || []).map(mapStudyResourceFromDb),
        classResultSheets,
      },
    },
    { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
  );
}
