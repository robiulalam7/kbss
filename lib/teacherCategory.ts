import { Teacher, TeacherCategory } from '@/types/school';

export const TEACHER_CATEGORY_META: Record<
  TeacherCategory,
  {
    labelBn: string;
    labelEn: string;
    headingBn: string;
    icon: string;
    badgeClass: string;
    shortEmoji: string;
  }
> = {
  teacher: {
    labelBn: 'শিক্ষকমণ্ডলী',
    labelEn: 'Teachers',
    headingBn: 'সম্মানিত শিক্ষকমণ্ডলী (Teachers)',
    icon: 'fas fa-chalkboard-teacher',
    badgeClass: 'admin-badge-warning',
    shortEmoji: '🎓',
  },
  smc: {
    labelBn: 'ম্যানেজিং কমিটি (SMC)',
    labelEn: 'School Managing Committee',
    headingBn: 'বিদ্যালয় পরিচালনা পর্ষদ (School Managing Committee)',
    icon: 'fas fa-landmark',
    badgeClass: 'admin-badge-success',
    shortEmoji: '🏛️',
  },
  staff: {
    labelBn: 'অফিস স্টাফ',
    labelEn: 'Office Staff',
    headingBn: 'কর্মকর্তা ও কর্মচারীবৃন্দ (Office Staff)',
    icon: 'fas fa-user-tie',
    badgeClass: 'admin-badge-info',
    shortEmoji: '👔',
  },
};

export function inferTeacherCategory(role: string): TeacherCategory {
  const r = (role || '').toLowerCase();

  if (
    r.includes('ম্যানেজিং') ||
    r.includes('কমিটি') ||
    r.includes('পর্ষদ') ||
    r.includes('সভাপতি') ||
    r.includes('smc') ||
    r.includes('committee') ||
    r.includes('president') ||
    r.includes('chairman') ||
    r.includes('দাতা সদস্য') ||
    r.includes('শিক্ষানুরাগী') ||
    r.includes('অভিভাবক সদস্য')
  ) {
    return 'smc';
  }

  if (
    r.includes('কর্মকর্তা') ||
    r.includes('কর্মচারী') ||
    r.includes('হিসাব') ||
    r.includes('অফিস') ||
    r.includes('কম্পিউটার অপারেটর') ||
    r.includes('সহায়ক') ||
    r.includes('এমএলএসএস') ||
    r.includes('প্রহরী') ||
    r.includes('গার্ড') ||
    r.includes('দপ্তরি') ||
    r.includes('স্টাফ') ||
    r.includes('staff') ||
    (r.includes('সহকারী') && !r.includes('শিক্ষক') && !r.includes('প্রধান'))
  ) {
    return 'staff';
  }

  return 'teacher';
}

export function getTeacherCategory(
  teacher: Pick<Teacher, 'role' | 'category'>
): TeacherCategory {
  if (
    teacher.category === 'teacher' ||
    teacher.category === 'smc' ||
    teacher.category === 'staff'
  ) {
    return teacher.category;
  }
  return inferTeacherCategory(teacher.role);
}
