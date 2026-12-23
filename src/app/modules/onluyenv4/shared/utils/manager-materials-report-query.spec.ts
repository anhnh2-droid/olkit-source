import { describe, expect, it } from 'vitest';
import type {
  ManagerReportOption,
  ManagerReportSchool,
  MaterialStatRow,
} from '../models/manager-materials-report.types';
import {
  buildRows,
  countScope,
  emptyMetrics,
  filterRows,
  schoolsOfLevel,
  sortRows,
  sumMetrics,
} from './manager-materials-report-query';

/**
 * Bốn trường trên hai cấp, hai môn — đủ nhỏ để đếm tay, đủ rộng để mọi nhánh
 * của bộ lọc và cả hai cách gom đều có ít nhất hai dòng đối chứng.
 */
const LEVELS: ManagerReportOption[] = [
  { id: 'thcs', name: 'THCS' },
  { id: 'thpt', name: 'THPT' },
];

const SCHOOLS: ManagerReportSchool[] = [
  { id: 'S1', name: 'THCS An Khánh', levelId: 'thcs' },
  { id: 'S2', name: 'THCS Bến Bính', levelId: 'thcs' },
  { id: 'S3', name: 'THPT Cát Bà', levelId: 'thpt' },
];

const SUBJECTS: ManagerReportOption[] = [
  { id: 'TOAN', name: 'Toán' },
  { id: 'VAN', name: 'Ngữ văn' },
];

const row = (
  schoolId: string,
  subjectId: string,
  n: Partial<MaterialStatRow>,
): MaterialStatRow => ({
  schoolId,
  subjectId,
  ...emptyMetrics(),
  ...n,
});

const ROWS: MaterialStatRow[] = [
  row('S1', 'TOAN', { lecture: 4, presentation: 1, pending: 5 }),
  row('S1', 'VAN', { lecture: 2, selfStudy: 3, pending: 5 }),
  row('S2', 'TOAN', { lecture: 7, interactive: 2, pending: 9 }),
  row('S3', 'TOAN', { lecture: 1, assessment: 6, pending: 2 }),
];

const NO_FILTER = { levelId: null, schoolId: null };

describe('manager-materials-report-query', () => {
  describe('filterRows', () => {
    it('đối chứng dương: không lọc thì giữ đủ dòng, đúng thứ tự nguồn', () => {
      expect(filterRows(ROWS, NO_FILTER, SCHOOLS)).toEqual(ROWS);
    });

    it('lọc theo cấp học đi qua bảng trường, không nằm trên dòng số liệu', () => {
      const out = filterRows(ROWS, { ...NO_FILTER, levelId: 'thpt' }, SCHOOLS);

      expect(out.map((r) => r.schoolId)).toEqual(['S3']);
    });

    it('hai tiêu chí cùng lúc thì phải khớp cả hai', () => {
      const out = filterRows(ROWS, { levelId: 'thcs', schoolId: 'S1' }, SCHOOLS);

      expect(out.map((r) => r.subjectId)).toEqual(['TOAN', 'VAN']);
    });

    /** Cấp và trường chỏi nhau (trường S3 là THPT) — không dòng nào khớp cả hai. */
    it('đối chứng âm: bộ lọc tự mâu thuẫn trả về rỗng, không trả về "gần đúng"', () => {
      expect(filterRows(ROWS, { ...NO_FILTER, levelId: 'thcs', schoolId: 'S3' }, SCHOOLS)).toEqual(
        [],
      );
    });
  });

  describe('buildRows', () => {
    it('gom theo trường: mỗi trường một dòng, cộng mọi môn, phụ đề là cấp học', () => {
      const out = buildRows(ROWS, 'school', SCHOOLS, SUBJECTS, LEVELS);

      expect(out).toHaveLength(3);
      const s1 = out.find((r) => r.id === 'S1');
      expect(s1?.label).toBe('THCS An Khánh');
      expect(s1?.sublabel).toBe('THCS');
      expect(s1?.lecture).toBe(6);
      expect(s1?.pending).toBe(10);
    });

    it('chi tiết: một dòng gốc một dòng bảng, phụ đề là tên môn', () => {
      const out = buildRows(ROWS, 'detail', SCHOOLS, SUBJECTS, LEVELS);

      expect(out).toHaveLength(ROWS.length);
      expect(out[1]).toMatchObject({ id: 'S1|VAN', label: 'THCS An Khánh', sublabel: 'Ngữ văn' });
    });

    /**
     * Bấm tên trường trên bảng lọc theo `schoolId`, nên dòng nào cũng phải
     * mang mã trường — kể cả chế độ chi tiết, nơi `id` là "trường|môn".
     */
    it('dòng nào cũng mang schoolId, cả hai cách gom', () => {
      expect(buildRows(ROWS, 'school', SCHOOLS, SUBJECTS, LEVELS).map((r) => r.schoolId)).toEqual([
        'S1',
        'S2',
        'S3',
      ]);
      expect(buildRows(ROWS, 'detail', SCHOOLS, SUBJECTS, LEVELS).map((r) => r.schoolId)).toEqual([
        'S1',
        'S1',
        'S2',
        'S3',
      ]);
    });

    /**
     * 139 trường × 28 môn = 3 892 ô trong khi nguồn chỉ ghi 475: ô trống là
     * "trường không dạy môn đó", không phải "dạy mà chưa có học liệu".
     */
    it('không dựng dòng 0 cho trường vắng mặt sau bộ lọc', () => {
      const scoped = filterRows(ROWS, { ...NO_FILTER, schoolId: 'S1' }, SCHOOLS);
      const out = buildRows(scoped, 'school', SCHOOLS, SUBJECTS, LEVELS);

      expect(out.map((r) => r.id)).toEqual(['S1']);
    });

    it('hai cách gom cho cùng một tổng — chúng chỉ khác cách nhìn', () => {
      const totals = (['school', 'detail'] as const).map((mode) =>
        sumMetrics(buildRows(ROWS, mode, SCHOOLS, SUBJECTS, LEVELS)),
      );

      expect(totals[0]).toEqual(totals[1]);
      expect(totals[0].lecture).toBe(14);
      expect(totals[0].pending).toBe(21);
    });
  });

  describe('sortRows', () => {
    const rows = buildRows(ROWS, 'school', SCHOOLS, SUBJECTS, LEVELS);

    it('xếp theo cột số, giảm dần', () => {
      expect(sortRows(rows, 'lecture', 'desc').map((r) => r.id)).toEqual(['S2', 'S1', 'S3']);
    });

    it('xếp theo tên, A → Z tiếng Việt', () => {
      expect(sortRows(rows, 'label', 'asc').map((r) => r.id)).toEqual(['S1', 'S2', 'S3']);
    });

    /**
     * Bảng thật có hàng trăm số 0 bằng nhau; không có mốc phụ thì thứ tự dòng
     * nhảy mỗi lần bấm và người xem tưởng dữ liệu đổi.
     */
    it('bằng điểm thì xếp tiếp theo tên, không để thứ tự tuỳ hứng', () => {
      const tie = buildRows(
        [row('S2', 'TOAN', { lecture: 3 }), row('S1', 'TOAN', { lecture: 3 })],
        'school',
        SCHOOLS,
        SUBJECTS,
        LEVELS,
      );

      expect(sortRows(tie, 'lecture', 'desc').map((r) => r.label)).toEqual([
        'THCS An Khánh',
        'THCS Bến Bính',
      ]);
    });

    it('không sửa mảng gốc', () => {
      const before = rows.map((r) => r.id);
      sortRows(rows, 'pending', 'desc');

      expect(rows.map((r) => r.id)).toEqual(before);
    });
  });

  it('countScope đếm theo dòng CÒN LẠI, không phải theo bảng danh mục', () => {
    expect(countScope(filterRows(ROWS, { ...NO_FILTER, schoolId: 'S1' }, SCHOOLS))).toEqual({
      schools: 1,
      subjects: 2,
    });
  });

  describe('schoolsOfLevel', () => {
    it('không chọn cấp thì trả về đủ danh sách', () => {
      expect(schoolsOfLevel(SCHOOLS, null)).toHaveLength(3);
    });

    it('chọn cấp thì chỉ còn trường của cấp đó', () => {
      expect(schoolsOfLevel(SCHOOLS, 'thpt').map((s) => s.id)).toEqual(['S3']);
    });
  });
});
