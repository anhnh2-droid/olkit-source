import raw from './manager-materials-report.json';
import type {
  ManagerMaterialsReport,
  ManagerReportOption,
  ManagerReportSchool,
  MaterialStatRow,
} from '../../shared/models/manager-materials-report.types';

/**
 * Đọc dữ liệu màn **Báo cáo Học liệu số** (Phòng / Sở GD) từ
 * `manager-materials-report.json`.
 *
 * File JSON do `scripts/gen-bao-cao-hls.cjs` sinh ra từ
 * `documents/Bao_cao_HLS_HP.xlsx` — **sửa tay JSON là mất ở lần chạy script
 * sau**; sửa file nguồn rồi chạy lại script.
 *
 * File này KHÔNG tính gì: không cộng, không nhân, không suy ra cột mới. JSON
 * ghi sao thì bảng hiện vậy, nên mở JSON là biết ngay màn ra số nào. Việc lọc,
 * gom nhóm và cộng tổng nằm ở `shared/utils/manager-materials-report-query.ts`
 * (hàm thuần, có spec).
 *
 * ## Đối chứng ngay lúc đọc
 *
 * Ba bất biến dưới đây nếu gãy thì màn vẫn dựng được, chỉ là **sai lặng lẽ**:
 * một dòng trỏ tới mã trường không có trong `schools` sẽ biến mất khỏi bảng
 * gom theo trường nhưng vẫn cộng vào dải tổng, và không ai dò ra vì sao hai
 * con số lệch nhau. Chặn ở cửa vào rẻ hơn nhiều.
 */

function fail(message: string): never {
  throw new Error(`manager-materials-report.json: ${message}`);
}

const LEVELS: readonly ManagerReportOption[] = raw.levels;
const SUBJECTS: readonly ManagerReportOption[] = raw.subjects;
const SCHOOLS: readonly ManagerReportSchool[] = raw.schools;

const levelIds = new Set(LEVELS.map((l) => l.id));
const subjectIds = new Set(SUBJECTS.map((s) => s.id));
const schoolIds = new Set(SCHOOLS.map((s) => s.id));

for (const school of SCHOOLS) {
  if (!levelIds.has(school.levelId)) {
    fail(`trường ${school.id} thuộc cấp "${school.levelId}" không có trong levels`);
  }
}

for (const row of raw.rows) {
  if (!schoolIds.has(row.schoolId)) fail(`dòng trỏ tới trường ${row.schoolId} không có thật`);
  if (!subjectIds.has(row.subjectId)) fail(`dòng trỏ tới môn ${row.subjectId} không có thật`);
}

/** Toàn bộ báo cáo — một đối tượng, dùng chung cho màn và cho file xuất ra. */
export const MANAGER_MATERIALS_REPORT: ManagerMaterialsReport = raw;

/** Bốn cấp học có mặt trong số liệu, xếp nhỏ → lớn. */
export const MANAGER_MATERIALS_LEVELS = LEVELS;

/** 28 môn, xếp theo tên tiếng Việt (A → Z). */
export const MANAGER_MATERIALS_SUBJECTS = SUBJECTS;

/** 139 trường trong phạm vi Sở, xếp theo tên tiếng Việt (A → Z). */
export const MANAGER_MATERIALS_SCHOOLS = SCHOOLS;

/** 475 dòng gốc trường × môn — giữ NGUYÊN thứ tự của file nguồn. */
export const MANAGER_MATERIALS_ROWS: readonly MaterialStatRow[] = raw.rows;
