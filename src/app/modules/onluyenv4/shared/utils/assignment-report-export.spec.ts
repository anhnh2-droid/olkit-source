import type { ReportAssignment } from '../models/assignment-report.types';
import { assignmentRow } from './assignment-report-stats';
import {
  EXPORT_HEADERS,
  assignmentReportSheet,
  detailSheet,
  exportFileName,
} from './assignment-report-export';

const NOW = new Date('2026-11-10T09:00:00');
const RANGE = { from: '2026-11-01', to: '2026-11-30' };

function a(id: string, n: number): ReportAssignment {
  return {
    id,
    classId: '10A1',
    subjectId: 'math',
    title: `Bài ${id}`,
    source: 'pdf',
    mode: { kind: 'test', minutes: 45 },
    grading: 'manual',
    maxScore: 10,
    assignedAt: '2026-11-01T07:00:00',
    dueAt: '2026-11-11T23:59:00',
    studentIds: Array.from({ length: n }, (_, i) => `s${i}`),
    questionCount: null,
    retakeAllowed: false,
    bilingual: false,
  };
}

describe('assignment-report-export', () => {
  const rows = [
    assignmentRow(
      a('1', 40),
      [{ assignmentId: '1', studentId: 's0', submittedAt: '2026-11-02T10:00:00', score: null }],
      NOW,
    ),
    assignmentRow(a('2', 38), [], NOW),
  ];
  const sheet = assignmentReportSheet(rows, {
    subjectName: 'Toán',
    className: '10A1',
    range: RANGE,
    tabLabel: 'Tất cả',
    exportedAt: NOW,
  });

  it('đúng 10 cột của mẫu v4 — không có Đã chấm / Chờ chấm / Điểm TB', () => {
    const header = sheet.rows.find((r) => r.cells[0] === 'STT');
    expect(header?.cells).toEqual([...EXPORT_HEADERS]);
    expect(header?.cells).not.toContain('Điểm TB');
    expect(header?.cells).not.toContain('Chờ chấm');
  });

  it('ghi ngữ cảnh lọc và nhãn dữ liệu minh hoạ', () => {
    const flat = sheet.rows.map((r) => r.cells.join('|')).join('\n');
    expect(flat).toContain('Bài có hạn nộp trong kỳ|01/11/2026 – 30/11/2026');
    expect(flat).toContain('Dữ liệu minh hoạ');
  });

  it('dòng tổng = tổng tử / tổng mẫu, khớp các dòng', () => {
    const total = sheet.rows[sheet.rows.length - 1];
    expect(total.cells.slice(7)).toEqual([78, 1, 77]);
    expect(total.cells[6]).toBe('Tỉ lệ nộp 1%');
  });

  it('tên file theo mẫu, bỏ dấu tiếng Việt', () => {
    expect(exportFileName('Vật lí', '10A1', RANGE)).toBe(
      'Bao_cao_bai_tap_Vat_li_10A1_2026-11-01_2026-11-30.xlsx',
    );
  });

  it('sheet chi tiết: chưa nộp để trống điểm và tổng câu, không ghi 0', () => {
    const sh = detailSheet(
      { ...a('9', 2), questionCount: 20 },
      [
        {
          student: { id: 's0', classId: '10A1', name: 'An', account: 'an@x' },
          status: 'done',
          retakes: 1,
          score: 7.25,
          answered: 18,
          correctPct: 70,
        },
        {
          student: { id: 's1', classId: '10A1', name: 'Bình', account: 'binh@x' },
          status: 'not-submitted',
          retakes: null,
          score: null,
          answered: null,
          correctPct: null,
        },
      ],
      { className: '10A1', exportedAt: NOW, filterLabel: 'Tất cả' },
    );
    const body = sh.rows.slice(-2).map((r) => r.cells);
    expect(body[0]).toEqual([1, 'An', 'an@x', 'Đã làm', 1, '7,3', 18, 20]);
    expect(body[1]).toEqual([2, 'Bình', 'binh@x', 'Chưa làm', null, null, null, null]);
  });
});
