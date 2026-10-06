import { describe, expect, it } from 'vitest';
import { currentSchoolYearStart, schoolYearLabel, schoolYearOptions } from './school-year';

describe('school-year', () => {
  it('năm học bắt đầu tháng 8: tháng 8 sang năm học mới, tháng 7 còn năm cũ', () => {
    expect(currentSchoolYearStart(new Date(2026, 9, 6))).toBe(2026);
    expect(currentSchoolYearStart(new Date(2026, 7, 1))).toBe(2026);
    expect(currentSchoolYearStart(new Date(2026, 6, 31))).toBe(2025);
    expect(currentSchoolYearStart(new Date(2026, 2, 1))).toBe(2025);
  });

  it('nhãn "YYYY - YYYY+1"', () => {
    expect(schoolYearLabel(2026)).toBe('2026 - 2027');
  });

  it('danh sách: 5 năm gần nhất, mới nhất trước, liền nhau', () => {
    const opts = schoolYearOptions(new Date(2026, 9, 6));
    expect(opts.map((o) => o.label)).toEqual([
      '2026 - 2027',
      '2025 - 2026',
      '2024 - 2025',
      '2023 - 2024',
      '2022 - 2023',
    ]);
    expect(schoolYearOptions(new Date(2026, 9, 6), 2)).toHaveLength(2);
  });
});
