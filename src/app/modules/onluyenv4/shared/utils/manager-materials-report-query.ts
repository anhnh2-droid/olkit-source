import type { SortDirection } from '../models/assignment-report.types';
import {
  MATERIAL_METRIC_COLUMNS,
  type ManagerMaterialsFilter,
  type ManagerReportOption,
  type ManagerReportSchool,
  type MaterialGroupBy,
  type MaterialMetricKey,
  type MaterialMetrics,
  type MaterialReportRow,
  type MaterialSortKey,
  type MaterialStatRow,
} from '../models/manager-materials-report.types';

/**
 * Lọc · gom nhóm · cộng · sắp xếp cho màn **Báo cáo Học liệu số** (Phòng / Sở
 * GD) — hàm thuần, không biết gì về Angular. Component chỉ giữ trạng thái bộ
 * lọc rồi gọi xuống đây.
 *
 * Hai chế độ gom (`theo trường` · `chi tiết`) đi qua CÙNG một hàm
 * `buildRows`: chúng chỉ khác nhau ở khoá gom và ở nhãn phụ của cột đầu.
 * Viết hai hàm riêng thì sớm muộn một chế độ cộng sót một cột.
 */

const METRIC_KEYS: readonly MaterialMetricKey[] = MATERIAL_METRIC_COLUMNS.map((c) => c.key);

/** Sáu số 0 — mốc khởi đầu của mọi phép cộng. */
export function emptyMetrics(): MaterialMetrics {
  return { lecture: 0, presentation: 0, interactive: 0, assessment: 0, selfStudy: 0, pending: 0 };
}

function addInto(target: MaterialMetrics, row: MaterialMetrics): void {
  for (const key of METRIC_KEYS) target[key] += row[key];
}

/**
 * Dòng gốc có khớp bộ lọc không.
 *
 * `levelId` lọc theo cấp học của TRƯỜNG, nên cần tra bảng trường; dòng trỏ tới
 * mã trường lạ bị loại (builder đã chặn, đây là lớp phòng thứ hai).
 */
export function matchesFilter(
  row: MaterialStatRow,
  filter: ManagerMaterialsFilter,
  schoolLevel: ReadonlyMap<string, string>,
): boolean {
  if (filter.schoolId && row.schoolId !== filter.schoolId) return false;
  if (filter.levelId && schoolLevel.get(row.schoolId) !== filter.levelId) return false;
  return true;
}

/** `schoolId` → `levelId`, dựng một lần rồi dùng lại cho mọi dòng. */
export function schoolLevelMap(schools: readonly ManagerReportSchool[]): Map<string, string> {
  return new Map(schools.map((s) => [s.id, s.levelId]));
}

/** Các dòng gốc còn lại sau khi lọc — giữ nguyên thứ tự file nguồn. */
export function filterRows(
  rows: readonly MaterialStatRow[],
  filter: ManagerMaterialsFilter,
  schools: readonly ManagerReportSchool[],
): MaterialStatRow[] {
  const level = schoolLevelMap(schools);
  return rows.filter((row) => matchesFilter(row, filter, level));
}

/**
 * Gom các dòng đã lọc thành dòng bảng.
 *
 * Chỉ gom những dòng CÓ MẶT: trường không còn dòng nào sau bộ lọc thì biến
 * mất khỏi bảng, không để lại một dòng sáu số 0.
 *
 * Khác hẳn bảng giáo viên của `lms-report-query.ts` — ở đó giữ dòng 0 là có
 * nghĩa ("thầy cô này chưa soạn gì"). Ở đây 139 trường × 28 môn = 3 892 ô,
 * trong khi file nguồn chỉ ghi 475: phần còn lại là "trường không dạy môn
 * đó", không phải "dạy mà chưa có học liệu". Vẽ chúng ra là bịa 3 417 dòng.
 */
export function buildRows(
  rows: readonly MaterialStatRow[],
  groupBy: MaterialGroupBy,
  schools: readonly ManagerReportSchool[],
  subjects: readonly ManagerReportOption[],
  levels: readonly ManagerReportOption[],
): MaterialReportRow[] {
  const schoolById = new Map(schools.map((s) => [s.id, s]));
  const subjectById = new Map(subjects.map((s) => [s.id, s]));
  const levelById = new Map(levels.map((l) => [l.id, l]));

  const schoolName = (id: string) => schoolById.get(id)?.name ?? id;
  const subjectName = (id: string) => subjectById.get(id)?.name ?? id;
  const levelName = (id: string) => levelById.get(schoolById.get(id)?.levelId ?? '')?.name ?? '';

  const out = new Map<string, MaterialReportRow>();
  for (const row of rows) {
    const id = groupBy === 'school' ? row.schoolId : `${row.schoolId}|${row.subjectId}`;

    let target = out.get(id);
    if (!target) {
      target = {
        id,
        schoolId: row.schoolId,
        label: schoolName(row.schoolId),
        // 'Theo trường' gộp mọi môn nên cột phụ nói CẤP HỌC; 'Chi tiết' thì
        // mỗi dòng đúng một môn, nên nói tên môn.
        sublabel: groupBy === 'school' ? levelName(row.schoolId) : subjectName(row.subjectId),
        ...emptyMetrics(),
      };
      out.set(id, target);
    }
    addInto(target, row);
  }
  return [...out.values()];
}

/**
 * Sắp xếp bảng.
 *
 * Hai dòng bằng nhau ở cột số thì xếp tiếp theo TÊN (A → Z tiếng Việt): bảng
 * này có hàng trăm số 0 giống nhau, không có mốc phụ thì thứ tự dòng nhảy mỗi
 * lần bấm và người xem tưởng dữ liệu đổi.
 */
export function sortRows(
  rows: readonly MaterialReportRow[],
  key: MaterialSortKey,
  dir: SortDirection,
): MaterialReportRow[] {
  const sign = dir === 'asc' ? 1 : -1;
  const byName = (a: MaterialReportRow, b: MaterialReportRow) =>
    a.label.localeCompare(b.label, 'vi') || a.sublabel.localeCompare(b.sublabel, 'vi');
  if (key === 'label') return [...rows].sort((a, b) => sign * byName(a, b));
  return [...rows].sort((a, b) => sign * (a[key] - b[key]) || byName(a, b));
}

/** Cộng sáu cột của MỌI dòng truyền vào — chân bảng và dải tóm tắt dùng chung. */
export function sumMetrics(rows: readonly MaterialMetrics[]): MaterialMetrics {
  const total = emptyMetrics();
  for (const row of rows) addInto(total, row);
  return total;
}

/** Số trường và số môn CÒN LẠI sau bộ lọc — dải tóm tắt đầu màn. */
export function countScope(rows: readonly MaterialStatRow[]): {
  schools: number;
  subjects: number;
} {
  return {
    schools: new Set(rows.map((r) => r.schoolId)).size,
    subjects: new Set(rows.map((r) => r.subjectId)).size,
  };
}

/** Trường thuộc cấp đang chọn — ô "Trường" thu hẹp theo ô "Cấp học". */
export function schoolsOfLevel(
  schools: readonly ManagerReportSchool[],
  levelId: string | null,
): ManagerReportSchool[] {
  return levelId ? schools.filter((s) => s.levelId === levelId) : [...schools];
}
