import {
  MATERIAL_METRIC_COLUMNS,
  type ManagerReportOption,
  type ManagerReportSchool,
  type MaterialStatRow,
} from '../models/manager-materials-report.types';
import type { XlsxRow, XlsxSheet } from '../models/xlsx.types';
import { sumMetrics } from './manager-materials-report-query';

/**
 * Sheet "Học liệu số" — dựng lại ĐÚNG file Sở gửi
 * (`documents/Bao_cao_HLS_HP.xlsx`).
 *
 * Mười hai cột, đúng thứ tự và đúng tên của file nguồn:
 * **STT · SchoolID · Tên trường · Cấp học · Mã môn · Tên môn** rồi sáu cột số
 * lấy thẳng từ `MATERIAL_METRIC_COLUMNS` — đầu bảng trên màn và đầu bảng
 * trong file vì thế không thể lệch tên nhau.
 *
 * ## Không có khối ngữ cảnh ở đầu sheet
 *
 * Khác `lms-report-export.ts` (chèn sáu dòng Niên khoá · Môn · Khối · Xuất
 * lúc… trước đầu bảng): ở đây **dòng 1 là đầu bảng**, y như file nguồn. Màn
 * này sinh ra để xuất lại CHÍNH báo cáo đó, nên file tải về phải thay thế
 * được file gốc trong mọi chỗ đang dùng nó — chèn thêm sáu dòng là mọi công
 * thức và mọi lần dán của người nhận lệch đi sáu dòng.
 *
 * Phạm vi lọc không mất: nó nằm trong TÊN FILE (`exportFileName`).
 *
 * ## Luôn xuất dòng CHI TIẾT, kể cả khi màn đang gom theo trường
 *
 * Chế độ "Theo trường" là cách NHÌN, không phải báo cáo khác. File tải về
 * giữ nguyên dạng trường × môn để còn gom lại kiểu khác được; xuất ra bảng
 * đã gom thì mất chi tiết, không ai dựng lại nổi.
 */

export const MATERIAL_EXPORT_HEADERS: readonly string[] = [
  'STT',
  'SchoolID',
  'Tên trường',
  'Cấp học',
  'Mã môn',
  'Tên môn',
  ...MATERIAL_METRIC_COLUMNS.map((c) => c.label),
];

export interface MaterialExportContext {
  schools: readonly ManagerReportSchool[];
  subjects: readonly ManagerReportOption[];
  levels: readonly ManagerReportOption[];
  /** Nhãn hai ô lọc đang áp dụng — "Tất cả" khi không lọc. Chỉ dùng cho tên file. */
  levelLabel: string;
  schoolLabel: string;
  exportedAt: Date;
}

/**
 * Dòng cuối "Tổng".
 *
 * File nguồn gộp ô A:F cho chữ "Tổng"; bộ ghi `.xlsx` của dự án không gộp ô
 * nên ở đây chữ nằm ở cột A và năm cột sau để trống — nhìn ra cùng một thứ,
 * và `null` không sinh ô nào trong XML.
 */
function totalRow(rows: readonly MaterialStatRow[]): XlsxRow {
  const total = sumMetrics(rows);
  return {
    cells: [
      'Tổng',
      null,
      null,
      null,
      null,
      null,
      ...MATERIAL_METRIC_COLUMNS.map((c) => total[c.key]),
    ],
    bold: true,
  };
}

export function materialsReportSheet(
  rows: readonly MaterialStatRow[],
  ctx: MaterialExportContext,
): XlsxSheet {
  const schoolById = new Map(ctx.schools.map((s) => [s.id, s]));
  const subjectById = new Map(ctx.subjects.map((s) => [s.id, s]));
  const levelById = new Map(ctx.levels.map((l) => [l.id, l]));

  const body: XlsxRow[] = rows.map((row, i) => {
    const school = schoolById.get(row.schoolId);
    return {
      cells: [
        i + 1,
        row.schoolId,
        school?.name ?? row.schoolId,
        levelById.get(school?.levelId ?? '')?.name ?? '',
        row.subjectId,
        subjectById.get(row.subjectId)?.name ?? row.subjectId,
        ...MATERIAL_METRIC_COLUMNS.map((c) => row[c.key]),
      ],
    };
  });

  return {
    name: 'Học liệu số',
    rows: [{ cells: [...MATERIAL_EXPORT_HEADERS], bold: true }, ...body, totalRow(rows)],
    // Sáu cột số rộng bằng nhau; "Trình bày & minh họa" là đầu cột dài nhất.
    columnWidths: [6, 10, 34, 12, 16, 32, 14, 22, 22, 18, 16, 12],
  };
}

const slug = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * `bao-cao-hoc-lieu-so-thpt-tat-ca-2026-12-23.xlsx`.
 *
 * Hai nhãn lọc nằm trong tên file vì sheet không còn chỗ nào ghi chúng: hai
 * file cùng tên `bao-cao-hoc-lieu-so.xlsx` trong thư mục Tải về là hai báo cáo
 * khác nhau mà không cách nào phân biệt trước khi mở.
 */
export function exportFileName(ctx: MaterialExportContext): string {
  const d = ctx.exportedAt;
  const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
  const scope = [ctx.levelLabel, ctx.schoolLabel].map(slug).join('-');
  return `bao-cao-hoc-lieu-so-${scope}-${day}.xlsx`;
}
