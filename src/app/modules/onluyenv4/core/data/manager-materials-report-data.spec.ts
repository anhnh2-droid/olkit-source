import { describe, expect, it } from 'vitest';
import {
  MANAGER_MATERIALS_LEVELS,
  MANAGER_MATERIALS_REPORT,
  MANAGER_MATERIALS_ROWS,
  MANAGER_MATERIALS_SCHOOLS,
  MANAGER_MATERIALS_SUBJECTS,
} from './manager-materials-report-builder';
import { MATERIAL_METRIC_COLUMNS } from '../../shared/models/manager-materials-report.types';

/**
 * Gác `manager-materials-report.json` — bản JSON của
 * `documents/Bao_cao_HLS_HP.xlsx`, sinh bằng `scripts/gen-bao-cao-hls.cjs`.
 *
 * Chạy lại script với file nguồn mới mà số liệu hỏng (bóc nhầm cột, rụng
 * dòng, lẫn dòng "Tổng" vào thân bảng) thì màn vẫn dựng ra một bảng trông rất
 * bình thường. Những ca dưới đây là chỗ duy nhất phát hiện ra.
 */
describe('manager-materials-report.json', () => {
  it('giữ đủ 475 dòng, 139 trường, 28 môn, 4 cấp của file nguồn', () => {
    expect(MANAGER_MATERIALS_ROWS).toHaveLength(475);
    expect(MANAGER_MATERIALS_SCHOOLS).toHaveLength(139);
    expect(MANAGER_MATERIALS_SUBJECTS).toHaveLength(28);
    expect(MANAGER_MATERIALS_LEVELS).toHaveLength(4);
  });

  /** Sáu con số chép tay từ dòng "Tổng" (dòng 477) của file nguồn. */
  it('cộng sáu cột ra đúng dòng Tổng của file nguồn', () => {
    const total = MATERIAL_METRIC_COLUMNS.map((c) =>
      MANAGER_MATERIALS_ROWS.reduce((s, r) => s + r[c.key], 0),
    );

    expect(total).toEqual([1091, 277, 264, 158, 202, 2019]);
  });

  /**
   * `pending` KHÔNG phải tổng năm cột kia — 64/475 dòng lệch, cả hai chiều.
   * Ca này gác để không ai "dọn dẹp" bằng cách tính `pending` ra từ năm cột:
   * làm thế là đổi số liệu của Sở.
   */
  it('Chờ duyệt là con số RIÊNG, không suy ra được từ năm loại học liệu', () => {
    const mismatched = MANAGER_MATERIALS_ROWS.filter(
      (r) => r.lecture + r.presentation + r.interactive + r.assessment + r.selfStudy !== r.pending,
    );

    expect(mismatched.length).toBeGreaterThan(0);
  });

  it('mỗi cặp trường–môn chỉ xuất hiện một lần', () => {
    const keys = MANAGER_MATERIALS_ROWS.map((r) => `${r.schoolId}|${r.subjectId}`);

    expect(new Set(keys).size).toBe(keys.length);
  });

  it('không dòng nào mang số âm hay số lẻ', () => {
    const invalid = MANAGER_MATERIALS_ROWS.filter((r) =>
      MATERIAL_METRIC_COLUMNS.some((c) => !Number.isInteger(r[c.key]) || r[c.key] < 0),
    );

    expect(invalid).toEqual([]);
  });

  it('mọi dòng trỏ tới trường và môn có thật; mọi trường thuộc một cấp có thật', () => {
    const schoolIds = new Set(MANAGER_MATERIALS_SCHOOLS.map((s) => s.id));
    const subjectIds = new Set(MANAGER_MATERIALS_SUBJECTS.map((s) => s.id));
    const levelIds = new Set(MANAGER_MATERIALS_LEVELS.map((l) => l.id));

    expect(MANAGER_MATERIALS_ROWS.every((r) => schoolIds.has(r.schoolId))).toBe(true);
    expect(MANAGER_MATERIALS_ROWS.every((r) => subjectIds.has(r.subjectId))).toBe(true);
    expect(MANAGER_MATERIALS_SCHOOLS.every((s) => levelIds.has(s.levelId))).toBe(true);
  });

  /** Dòng "Tổng" của sheet không có SchoolID nên phải rụng lúc sinh JSON. */
  it('không lẫn dòng tổng vào thân bảng', () => {
    expect(MANAGER_MATERIALS_ROWS.some((r) => !r.schoolId || !r.subjectId)).toBe(false);
  });

  it('ghi rõ nguồn và mốc chốt số liệu để còn đối chiếu', () => {
    expect(MANAGER_MATERIALS_REPORT.source).toBe('documents/Bao_cao_HLS_HP.xlsx');
    expect(MANAGER_MATERIALS_REPORT.snapshotAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(MANAGER_MATERIALS_REPORT.province).toContain('Hải Phòng');
  });
});
