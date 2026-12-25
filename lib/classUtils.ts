export const RESULT_CLASSES = [
  '৬ষ্ঠ শ্রেণি',
  '৭ম শ্রেণি',
  '৮ম শ্রেণি',
  '৯ম শ্রেণি',
  '১০ম শ্রেণি',
] as const;

export type ResultClassName = (typeof RESULT_CLASSES)[number];

export const CLASS_NAME_TO_SLUG: Record<ResultClassName, string> = {
  '৬ষ্ঠ শ্রেণি': 'class-6',
  '৭ম শ্রেণি': 'class-7',
  '৮ম শ্রেণি': 'class-8',
  '৯ম শ্রেণি': 'class-9',
  '১০ম শ্রেণি': 'class-10',
};

export function normalizeClassName(raw?: string | null): ResultClassName | null {
  const s = String(raw || '').trim();
  if (!s) return null;
  if ((RESULT_CLASSES as readonly string[]).includes(s)) {
    return s as ResultClassName;
  }
  const lower = s.toLowerCase();
  if (s.includes('৬ষ্ঠ') || lower.includes('class 6') || s === '6') return '৬ষ্ঠ শ্রেণি';
  if (s.includes('৭ম') || lower.includes('class 7') || s === '7') return '৭ম শ্রেণি';
  if (s.includes('৮ম') || lower.includes('class 8') || s === '8') return '৮ম শ্রেণি';
  if (s.includes('৯ম') || lower.includes('class 9') || s === '9') return '৯ম শ্রেণি';
  if (s.includes('১০ম') || lower.includes('class 10') || s === '10') return '১০ম শ্রেণি';
  return null;
}

export function classNameToSlug(className: string): string | null {
  const normalized = normalizeClassName(className);
  return normalized ? CLASS_NAME_TO_SLUG[normalized] : null;
}

export interface ClassResultSheet {
  id: string;
  className: ResultClassName;
  classSlug: string;
  examName: string;
  year: string;
  publishDate: string;
  description: string;
  fileName: string;
  fileSize: string;
  hasFile: boolean;
  isExternal: boolean;
  updatedAt: string;
}
