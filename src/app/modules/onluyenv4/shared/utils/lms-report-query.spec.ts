import { describe, expect, it } from 'vitest';
import type { LmsMaterial, LmsReportTeacher } from '../models/lms-report.types';
import {
  buildReportRows,
  findTeacher,
  materialsOfTeacher,
  matchesFilter,
  sortReportRows,
  sumRows,
} from './lms-report-query';

const TEACHERS: LmsReportTeacher[] = [
  { id: 'GV1', name: 'An', initials: 'AA', email: 'an@onluyen.vn' },
  { id: 'GV2', name: 'Bình', initials: 'BB', email: 'binh@onluyen.vn' },
  { id: 'GV3', name: 'Cường', initials: 'CC', email: 'cuong@onluyen.vn' },
];

let seq = 0;
const mat = (p: Partial<LmsMaterial> = {}): LmsMaterial => ({
  id: `HL${++seq}`,
  teacherId: 'GV1',
  subjectId: 'TOANTHPT',
  gradeId: '10',
  title: 'Phiếu học tập',
  periods: 1,
  school: false,
  department: false,
  ...p,
});

/** `n` học liệu của một thầy cô, trong đó `school` cái đạt cấp trường, `dept` cấp sở. */
const many = (
  teacherId: string,
  n: number,
  school = 0,
  dept = 0,
  rest: Partial<LmsMaterial> = {},
): LmsMaterial[] =>
  Array.from({ length: n }, (_, i) =>
    mat({ teacherId, school: i < school, department: i < dept, ...rest }),
  );

const NONE = { subjectId: null, gradeId: null };

describe('matchesFilter', () => {
  const m = mat();

  it('đối chứng dương: không lọc gì thì học liệu nào cũng khớp', () => {
    expect(matchesFilter(m, NONE)).toBe(true);
  });

  it('lọc đúng từng tiêu chí một', () => {
    expect(matchesFilter(m, { ...NONE, subjectId: 'TOANTHPT' })).toBe(true);
    expect(matchesFilter(m, { ...NONE, subjectId: 'VANTHPT' })).toBe(false);
    expect(matchesFilter(m, { ...NONE, gradeId: '10' })).toBe(true);
    expect(matchesFilter(m, { ...NONE, gradeId: '11' })).toBe(false);
  });

  it('hai tiêu chí là VÀ, không phải HOẶC', () => {
    expect(matchesFilter(m, { subjectId: 'VANTHPT', gradeId: '10' })).toBe(false);
    expect(matchesFilter(m, { subjectId: 'TOANTHPT', gradeId: '11' })).toBe(false);
    expect(matchesFilter(m, { subjectId: 'TOANTHPT', gradeId: '10' })).toBe(true);
  });
});

describe('buildReportRows', () => {
  const materials = [
    ...many('GV1', 5, 3, 1, { gradeId: '10' }),
    ...many('GV1', 4, 2, 0, { gradeId: '11' }),
    ...many('GV2', 7, 0, 0, { gradeId: '10' }),
  ];

  it('đếm mọi học liệu của cùng một giáo viên', () => {
    const rows = buildReportRows(TEACHERS, materials, NONE);

    expect(rows.find((r) => r.teacher.id === 'GV1')).toMatchObject({
      created: 9,
      school: 5,
      department: 1,
    });
  });

  /** Màn này sinh ra để thấy AI CHƯA SOẠN — bỏ dòng 0 là mất đúng thông tin cần. */
  it('giáo viên không có học liệu nào vẫn còn dòng với ba số 0', () => {
    const rows = buildReportRows(TEACHERS, materials, NONE);

    expect(rows).toHaveLength(3);
    expect(rows.find((r) => r.teacher.id === 'GV3')).toMatchObject({
      created: 0,
      school: 0,
      department: 0,
    });
  });

  it('bộ lọc thu hẹp số đếm được, danh sách giáo viên giữ nguyên', () => {
    const rows = buildReportRows(TEACHERS, materials, { ...NONE, gradeId: '11' });

    expect(rows).toHaveLength(3);
    expect(rows.find((r) => r.teacher.id === 'GV1')!.created).toBe(4);
    expect(rows.find((r) => r.teacher.id === 'GV2')!.created).toBe(0);
  });

  it('học liệu trỏ tới giáo viên lạ bị bỏ qua, không dựng dòng không tên', () => {
    const rows = buildReportRows(TEACHERS, many('GV9', 3), NONE);

    expect(rows).toHaveLength(3);
    expect(sumRows(rows).created).toBe(0);
  });
});

/**
 * Hai màn phải khớp nhau: số dòng ở màn chi tiết = cột "Học liệu đã tạo" của
 * thầy cô đó ở bảng tổng. Ca này gác đúng chỗ dễ trôi nhất.
 */
describe('materialsOfTeacher', () => {
  const materials = [...many('GV1', 5, 2, 1), ...many('GV2', 3)];

  it('chỉ trả học liệu của đúng thầy cô đó', () => {
    const list = materialsOfTeacher(materials, 'GV1');

    expect(list).toHaveLength(5);
    expect(list.every((m) => m.teacherId === 'GV1')).toBe(true);
  });

  it('số dòng khớp cột "Học liệu đã tạo" của bảng tổng', () => {
    const row = buildReportRows(TEACHERS, materials, NONE).find((r) => r.teacher.id === 'GV1')!;

    expect(materialsOfTeacher(materials, 'GV1')).toHaveLength(row.created);
  });

  it('nhận được bộ lọc như bảng tổng', () => {
    const mixed = [
      ...many('GV1', 2, 0, 0, { gradeId: '10' }),
      ...many('GV1', 3, 0, 0, { gradeId: '12' }),
    ];

    expect(materialsOfTeacher(mixed, 'GV1', { subjectId: null, gradeId: '12' })).toHaveLength(3);
  });

  it('mã giáo viên lạ cho danh sách rỗng, không ném lỗi', () => {
    expect(materialsOfTeacher(materials, 'GV404')).toEqual([]);
  });
});

describe('findTeacher', () => {
  it('tìm được theo mã; mã lạ cho null chứ không undefined', () => {
    expect(findTeacher(TEACHERS, 'GV2')?.name).toBe('Bình');
    expect(findTeacher(TEACHERS, 'GV404')).toBeNull();
  });
});

describe('sortReportRows', () => {
  const rows = buildReportRows(
    TEACHERS,
    [...many('GV1', 2), ...many('GV2', 9), ...many('GV3', 2)],
    NONE,
  );

  it('giảm dần đưa người nhiều nhất lên đầu', () => {
    expect(sortReportRows(rows, 'created', 'desc').map((r) => r.teacher.id)).toEqual([
      'GV2',
      'GV1',
      'GV3',
    ]);
  });

  /** Bằng nhau mà không có mốc phụ thì bảng xáo thứ tự mỗi lần bấm lọc. */
  it('bằng điểm thì xếp theo tên A → Z', () => {
    expect(sortReportRows(rows, 'created', 'asc').map((r) => r.teacher.name)).toEqual([
      'An',
      'Cường',
      'Bình',
    ]);
  });

  it('không sửa mảng gốc', () => {
    const before = rows.map((r) => r.teacher.id);
    sortReportRows(rows, 'created', 'desc');

    expect(rows.map((r) => r.teacher.id)).toEqual(before);
  });
});

describe('sumRows', () => {
  it('cộng cả ba cột', () => {
    const rows = buildReportRows(
      TEACHERS,
      [...many('GV1', 5, 3, 2), ...many('GV2', 4, 1, 0)],
      NONE,
    );

    expect(sumRows(rows)).toEqual({ created: 9, school: 4, department: 2 });
  });

  it('danh sách rỗng cho ba số 0', () => {
    expect(sumRows([])).toEqual({ created: 0, school: 0, department: 0 });
  });
});
