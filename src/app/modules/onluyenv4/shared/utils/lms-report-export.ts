import type { LmsReportRow } from '../models/lms-report.types';
import type { XlsxRow, XlsxSheet } from '../models/xlsx.types';
import { sumRows } from './lms-report-query';
import { fullDateTime } from './assignment-report-format';

/**
 * Sheet "Báo cáo học liệu số" — 5 cột: STT · Giáo viên · Học liệu đã tạo ·
 * Cấp trường · Cấp sở.
 *
 * Phạm vi = ĐÚNG các dòng đang hiện trên màn (cùng bộ lọc, cùng thứ tự sắp
 * xếp), nên số trong file khớp số trên bảng. Đầu sheet ghi lại ngữ cảnh lọc:
 * mở file ra sau một tháng mà không có dòng đó thì không ai biết ba cột số
 * đang nói về môn nào, khối nào.
 */

export const LMS_EXPORT_HEADERS = [
  'STT',
  'Giáo viên',
  'Học liệu đã tạo',
  'Học liệu cấp trường',
  'Học liệu cấp sở',
] as const;

export interface LmsExportContext {
  schoolName: string;
  schoolYear: string;
  /** Nhãn đang chọn của hai ô lọc — "Tất cả" khi không lọc. */
  subjectLabel: string;
  gradeLabel: string;
  exportedAt: Date;
}

export function lmsReportSheet(rows: readonly LmsReportRow[], ctx: LmsExportContext): XlsxSheet {
  const total = sumRows(rows);
  const out: XlsxRow[] = [
    { cells: [`Báo cáo học liệu số — ${ctx.schoolName}`], bold: true },
    { cells: ['Niên khoá', ctx.schoolYear] },
    { cells: ['Môn học', ctx.subjectLabel] },
    { cells: ['Khối', ctx.gradeLabel] },
    { cells: ['Xuất lúc', fullDateTime(ctx.exportedAt.toISOString())] },
    { cells: ['Ghi chú', 'Dữ liệu minh hoạ (mock) — chưa phải báo cáo thật.'] },
    { cells: [] },
    { cells: [...LMS_EXPORT_HEADERS], bold: true },
    ...rows.map((r, i) => ({
      cells: [i + 1, r.teacher.name, r.created, r.school, r.department],
    })),
    {
      cells: ['Tổng', `${rows.length} giáo viên`, total.created, total.school, total.department],
      bold: true,
    },
  ];
  return { name: 'Học liệu số', rows: out, columnWidths: [6, 28, 18, 22, 18] };
}

/** `bao-cao-hoc-lieu-so-toan-khoi-10-2026-12-02.xlsx`. */
export function lmsExportFileName(ctx: LmsExportContext): string {
  const slug = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/đ/gi, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  const d = ctx.exportedAt;
  const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
  return `bao-cao-hoc-lieu-so-${slug(ctx.subjectLabel)}-${slug(ctx.gradeLabel)}-${day}.xlsx`;
}
