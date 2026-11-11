import {
  DETAIL_STATUS_LABELS,
  SOURCE_LABELS,
  type AssignmentDetailRow,
  type AssignmentReportRow,
  type ReportAssignment,
  type DateRangeFilterKeys,
} from '../models/assignment-report.types';
import {
  dateKeyLabel,
  fullDateTime,
  modeLabel,
  percentText,
  scoreText,
} from './assignment-report-format';
import { computeReportKpis, remainingLabel } from './assignment-report-stats';
import type { XlsxRow, XlsxSheet } from '../models/xlsx.types';

/**
 * Sheet "Báo cáo bài tập" — mẫu Excel phiên bản 4 (09/11/2026), 10 cột:
 * STT · Tên bài · Nguồn bài · Hình thức / thời lượng · Ngày giao · Hạn nộp ·
 * Trạng thái hạn nộp · HS được giao · Đã nộp · Chưa làm.
 *
 * Yêu cầu 09/11 đã BỎ 5 cột Đã chấm · Chờ chấm · Cách chấm · Điểm TB · Số bài
 * tính điểm khỏi MẪU XUẤT — không thêm lại (màn hình vẫn hiện các chỉ số đó).
 *
 * Phạm vi = đúng các dòng đang có trên màn (cùng Môn, Lớp, Thời gian, tab), nên
 * số trong file khớp số trên màn. Trên đầu sheet ghi ngữ cảnh lọc và thời điểm
 * xuất: trạng thái hạn nộp là trạng thái TẠI LÚC XUẤT, không phải cuối kỳ.
 *
 * Ngày ghi đủ năm (`dd/mm/yyyy giờ`) — mẫu v4 chỉ có `dd/mm`, bản bàn giao ghi
 * đó là điểm bất nhất (dễ nhầm niên khoá), nên file xuất thêm năm.
 */

export const EXPORT_HEADERS = [
  'STT',
  'Tên bài',
  'Nguồn bài',
  'Hình thức / thời lượng',
  'Ngày giao',
  'Hạn nộp',
  'Trạng thái hạn nộp',
  'HS được giao',
  'Đã nộp',
  'Chưa làm',
] as const;

export interface ExportContext {
  subjectName: string;
  className: string;
  range: DateRangeFilterKeys;
  /** Nhãn tab đang lọc, vd "Tất cả" — ghi vào file để biết phạm vi. */
  tabLabel: string;
  exportedAt: Date;
}

export function assignmentReportSheet(
  rows: readonly AssignmentReportRow[],
  ctx: ExportContext,
): XlsxSheet {
  const kpis = computeReportKpis(rows);
  const blank = (): XlsxRow => ({ cells: [] });
  const out: XlsxRow[] = [
    { cells: [`Báo cáo bài tập — ${ctx.subjectName} ${ctx.className}`], bold: true },
    { cells: ['Môn học', ctx.subjectName] },
    { cells: ['Lớp', ctx.className] },
    {
      cells: [
        'Bài có hạn nộp trong kỳ',
        `${dateKeyLabel(ctx.range.from)} – ${dateKeyLabel(ctx.range.to)}`,
      ],
    },
    { cells: ['Lọc', ctx.tabLabel] },
    { cells: ['Xuất lúc', fullDateTime(ctx.exportedAt.toISOString())] },
    { cells: ['Ghi chú', 'Dữ liệu minh hoạ (mock) — chưa phải báo cáo thật.'] },
    blank(),
    { cells: [...EXPORT_HEADERS], bold: true },
    ...rows.map((r, i) => ({
      cells: [
        i + 1,
        r.assignment.title,
        SOURCE_LABELS[r.assignment.source],
        modeLabel(r.assignment.mode),
        fullDateTime(r.assignment.assignedAt),
        fullDateTime(r.assignment.dueAt),
        remainingLabel(r.remainingMs),
        r.assigned,
        r.submitted,
        r.notSubmitted,
      ],
    })),
    {
      cells: [
        'Tổng',
        `${rows.length} bài`,
        null,
        null,
        null,
        null,
        `Tỉ lệ nộp ${percentText(kpis.submitRatePct)}`,
        kpis.assignedTurns,
        kpis.submittedTurns,
        kpis.assignedTurns - kpis.submittedTurns,
      ],
      bold: true,
    },
  ];
  return {
    name: 'Báo cáo bài tập',
    rows: out,
    columnWidths: [6, 44, 22, 22, 18, 18, 20, 13, 10, 10],
  };
}

/** `Bao_cao_bai_tap_Toan_10A1_2026-11-01_2026-11-30.xlsx` — theo tên file mẫu. */
export function exportFileName(
  subjectName: string,
  className: string,
  range: DateRangeFilterKeys,
): string {
  const ascii = subjectName
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/\s+/g, '_');
  return `Bao_cao_bai_tap_${ascii}_${className}_${range.from}_${range.to}.xlsx`;
}

/**
 * Sheet "Danh sách học sinh" của màn Chi tiết bài tập — cùng các cột của bảng
 * Figma `211:2734`, đúng các dòng đang lọc. Chưa nộp / chờ chấm để trống ô điểm,
 * không ghi 0.
 */
export function detailSheet(
  a: ReportAssignment,
  rows: readonly AssignmentDetailRow[],
  ctx: { className: string; exportedAt: Date; filterLabel: string },
): XlsxSheet {
  const out: XlsxRow[] = [
    { cells: [a.title], bold: true },
    { cells: ['Lớp', ctx.className] },
    { cells: ['Giao', fullDateTime(a.assignedAt)] },
    { cells: ['Hạn nộp', fullDateTime(a.dueAt)] },
    { cells: ['Lọc', ctx.filterLabel] },
    { cells: ['Xuất lúc', fullDateTime(ctx.exportedAt.toISOString())] },
    { cells: ['Ghi chú', 'Dữ liệu minh hoạ (mock) — chưa phải báo cáo thật.'] },
    { cells: [] },
    {
      cells: [
        'STT',
        'Họ và tên',
        'Tài khoản',
        'Trạng thái',
        'Số lần làm lại',
        'Điểm số',
        'Số câu đã làm',
        'Tổng số câu',
      ],
      bold: true,
    },
    ...rows.map((r, i) => ({
      cells: [
        i + 1,
        r.student.name,
        r.student.account,
        DETAIL_STATUS_LABELS[r.status],
        r.retakes,
        r.score === null ? null : scoreText(r.score),
        r.answered,
        r.status === 'not-submitted' ? null : a.questionCount,
      ],
    })),
  ];
  return { name: 'Danh sách học sinh', rows: out, columnWidths: [6, 28, 32, 12, 14, 10, 14, 12] };
}
