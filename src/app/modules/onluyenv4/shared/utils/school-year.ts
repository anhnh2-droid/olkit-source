import type { SchoolYearOption } from '../models/account.types';

/** Tháng mở năm học mới (0 = tháng 1) — năm học bắt đầu tháng 8. */
const SCHOOL_YEAR_START_MONTH = 7;

/** Năm bắt đầu của năm học chứa ngày `date`: 10/2026 → 2026; 3/2026 → 2025. */
export function currentSchoolYearStart(date: Date = new Date()): number {
  return date.getMonth() >= SCHOOL_YEAR_START_MONTH ? date.getFullYear() : date.getFullYear() - 1;
}

/** `2026` → `"2026 - 2027"`. */
export function schoolYearLabel(start: number): string {
  return `${start} - ${start + 1}`;
}

/** `count` năm học gần nhất, mới nhất trước — danh sách của popup Đổi niên khoá. */
export function schoolYearOptions(date: Date = new Date(), count = 5): SchoolYearOption[] {
  const latest = currentSchoolYearStart(date);
  return Array.from({ length: count }, (_, i) => ({
    start: latest - i,
    label: schoolYearLabel(latest - i),
  }));
}
