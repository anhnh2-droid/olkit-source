import { describe, expect, it } from 'vitest';
import {
  MANAGER_MATERIALS_LEVELS,
  MANAGER_MATERIALS_ROWS,
  MANAGER_MATERIALS_SCHOOLS,
  MANAGER_MATERIALS_SUBJECTS,
} from '../../core/data/manager-materials-report-builder';
import type { MaterialStatRow } from '../models/manager-materials-report.types';
import {
  MATERIAL_EXPORT_HEADERS,
  exportFileName,
  materialsReportSheet,
  type MaterialExportContext,
} from './manager-materials-report-export';

const ctx: MaterialExportContext = {
  schools: MANAGER_MATERIALS_SCHOOLS,
  subjects: MANAGER_MATERIALS_SUBJECTS,
  levels: MANAGER_MATERIALS_LEVELS,
  levelLabel: 'THPT',
  schoolLabel: 'Tất cả',
  exportedAt: new Date(2026, 11, 22, 9, 30),
};

describe('manager-materials-report-export', () => {
  /**
   * File tải về phải THAY THẾ ĐƯỢC `documents/Bao_cao_HLS_HP.xlsx` ở mọi chỗ
   * đang dùng nó, nên mười hai đầu cột phải khớp từng ký tự và từng vị trí.
   * Ca này là bản sao chép tay của dòng 1 trong file nguồn.
   */
  it('mười hai đầu cột khớp đúng file Sở gửi', () => {
    expect([...MATERIAL_EXPORT_HEADERS]).toEqual([
      'STT',
      'SchoolID',
      'Tên trường',
      'Cấp học',
      'Mã môn',
      'Tên môn',
      'Bài giảng số',
      'Trình bày & minh họa',
      'Tương tác & Mô phỏng',
      'Kiểm tra, đánh giá',
      'Hỗ trợ tự học',
      'Chờ duyệt',
    ]);
  });

  it('dòng 1 là ĐẦU BẢNG — không có khối ngữ cảnh chèn phía trên', () => {
    const sheet = materialsReportSheet(MANAGER_MATERIALS_ROWS, ctx);

    expect(sheet.name).toBe('Học liệu số');
    expect(sheet.rows[0].cells[0]).toBe('STT');
    expect(sheet.rows[0].bold).toBe(true);
  });

  it('mỗi dòng gốc thành một dòng sheet, cộng một dòng Tổng ở cuối', () => {
    const sheet = materialsReportSheet(MANAGER_MATERIALS_ROWS, ctx);

    expect(sheet.rows).toHaveLength(MANAGER_MATERIALS_ROWS.length + 2);
    expect(sheet.rows.at(-1)?.cells[0]).toBe('Tổng');
    expect(sheet.rows.at(-1)?.bold).toBe(true);
  });

  /**
   * Số trong file phải bằng số trên màn. Đối chứng bằng cách cộng lại từ dòng
   * gốc chứ không chép hằng số: chép hằng số thì đổi dữ liệu là test đỏ oan.
   */
  it('dòng Tổng cộng đúng sáu cột của các dòng được xuất', () => {
    const sheet = materialsReportSheet(MANAGER_MATERIALS_ROWS, ctx);
    const total = sheet.rows.at(-1)!.cells.slice(6);
    const expected = (
      ['lecture', 'presentation', 'interactive', 'assessment', 'selfStudy', 'pending'] as const
    ).map((k) => MANAGER_MATERIALS_ROWS.reduce((s, r) => s + r[k], 0));

    expect(total).toEqual(expected);
  });

  /** Con số của file Sở gửi, chép tay từ dòng "Tổng" của chính nó. */
  it('xuất toàn bộ thì dòng Tổng khớp dòng Tổng của file nguồn', () => {
    const total = materialsReportSheet(MANAGER_MATERIALS_ROWS, ctx).rows.at(-1)!.cells.slice(6);

    expect(total).toEqual([1091, 277, 264, 158, 202, 2019]);
  });

  it('tra được tên trường, cấp học và tên môn từ mã trên dòng gốc', () => {
    const first = MANAGER_MATERIALS_ROWS[0];
    const school = MANAGER_MATERIALS_SCHOOLS.find((s) => s.id === first.schoolId)!;
    const cells = materialsReportSheet([first], ctx).rows[1].cells;

    expect(cells[0]).toBe(1);
    expect(cells[1]).toBe(first.schoolId);
    expect(cells[2]).toBe(school.name);
    expect(cells[3]).toBe(MANAGER_MATERIALS_LEVELS.find((l) => l.id === school.levelId)?.name);
    expect(cells[4]).toBe(first.subjectId);
  });

  /** Dòng cuối gộp ô A:F trong file nguồn; bộ ghi của dự án không gộp được. */
  it('năm ô sau chữ "Tổng" để trống, không điền gì cho đủ chỗ', () => {
    const cells = materialsReportSheet(MANAGER_MATERIALS_ROWS, ctx).rows.at(-1)!.cells;

    expect(cells.slice(1, 6)).toEqual([null, null, null, null, null]);
  });

  it('xuất danh sách rỗng vẫn ra sheet hợp lệ: đầu bảng + Tổng sáu số 0', () => {
    const sheet = materialsReportSheet([] as MaterialStatRow[], ctx);

    expect(sheet.rows).toHaveLength(2);
    expect(sheet.rows[1].cells.slice(6)).toEqual([0, 0, 0, 0, 0, 0]);
  });

  describe('exportFileName', () => {
    it('hai nhãn lọc và ngày nằm trong tên file, bỏ dấu và viết thường', () => {
      expect(exportFileName(ctx)).toBe('bao-cao-hoc-lieu-so-thpt-tat-ca-2026-12-22.xlsx');
    });

    it('tên trường dài có dấu và ký tự lạ vẫn ra tên file an toàn', () => {
      const name = exportFileName({ ...ctx, schoolLabel: 'TH & THCS Trường Thành' });

      expect(name).toContain('th-thcs-truong-thanh');
      expect(name).toMatch(/^[a-z0-9.-]+$/);
    });
  });
});
