import type { SortDirection } from '../models/assignment-report.types';
import type {
  LmsMaterial,
  LmsReportFilter,
  LmsReportRow,
  LmsReportSortKey,
  LmsReportTeacher,
} from '../models/lms-report.types';

/**
 * Lọc · đếm · sắp xếp cho hai màn Báo cáo học liệu số — hàm thuần, không biết
 * gì về Angular. Component chỉ giữ trạng thái bộ lọc rồi gọi xuống đây.
 */

/** Một học liệu có khớp bộ lọc đang áp dụng không — `null` nghĩa là "mọi giá trị". */
export function matchesFilter(material: LmsMaterial, filter: LmsReportFilter): boolean {
  if (filter.subjectId && material.subjectId !== filter.subjectId) return false;
  if (filter.gradeId && material.gradeId !== filter.gradeId) return false;
  return true;
}

/**
 * Đếm học liệu theo giáo viên, trả về ĐỦ danh sách giáo viên.
 *
 * Giáo viên không có học liệu nào khớp bộ lọc vẫn còn dòng với ba số 0 — đúng
 * như ảnh thiết kế. Bỏ họ đi thì "chưa soạn gì" trông giống "không có trong
 * trường", mà cột này sinh ra chính là để thấy ai chưa soạn.
 */
export function buildReportRows(
  teachers: readonly LmsReportTeacher[],
  materials: readonly LmsMaterial[],
  filter: LmsReportFilter,
): LmsReportRow[] {
  const rows = new Map<string, LmsReportRow>(
    teachers.map((teacher) => [teacher.id, { teacher, created: 0, school: 0, department: 0 }]),
  );
  for (const m of materials) {
    if (!matchesFilter(m, filter)) continue;
    const row = rows.get(m.teacherId);
    // Học liệu trỏ tới giáo viên không có trong danh sách: bỏ qua, không dựng
    // dòng "ma" không tên.
    if (!row) continue;
    row.created++;
    if (m.school) row.school++;
    if (m.department) row.department++;
  }
  return [...rows.values()];
}

/**
 * Học liệu của MỘT giáo viên — màn chi tiết.
 *
 * Dùng chung `matchesFilter` với bảng tổng: hai màn lọc khác nhau thì mở chi
 * tiết ra đếm tay sẽ không khớp con số ở bảng, và không ai gỡ nổi lệch đó.
 * Thứ tự giữ nguyên như trong JSON.
 */
export function materialsOfTeacher(
  materials: readonly LmsMaterial[],
  teacherId: string,
  filter: LmsReportFilter = { subjectId: null, gradeId: null },
): LmsMaterial[] {
  return materials.filter((m) => m.teacherId === teacherId && matchesFilter(m, filter));
}

/** Giáo viên theo mã, `null` nếu URL mang mã không có thật. */
export function findTeacher(
  teachers: readonly LmsReportTeacher[],
  teacherId: string,
): LmsReportTeacher | null {
  return teachers.find((t) => t.id === teacherId) ?? null;
}

/**
 * Sắp xếp theo một cột số. Bằng nhau thì xếp theo tên (A → Z tiếng Việt) để
 * thứ tự dòng không nhảy lung tung giữa hai lần lọc — 24 dòng mà quá nửa bằng
 * 0 thì không có mốc phụ là bảng xáo mỗi lần bấm.
 */
export function sortReportRows(
  rows: readonly LmsReportRow[],
  key: LmsReportSortKey,
  dir: SortDirection,
): LmsReportRow[] {
  const sign = dir === 'asc' ? 1 : -1;
  return [...rows].sort(
    (a, b) => sign * (a[key] - b[key]) || a.teacher.name.localeCompare(b.teacher.name, 'vi'),
  );
}

/** Tổng ba cột của toàn bộ dòng đang hiện — dải tóm tắt trên bảng. */
export function sumRows(rows: readonly LmsReportRow[]): {
  created: number;
  school: number;
  department: number;
} {
  return rows.reduce(
    (sum, r) => ({
      created: sum.created + r.created,
      school: sum.school + r.school,
      department: sum.department + r.department,
    }),
    { created: 0, school: 0, department: 0 },
  );
}
