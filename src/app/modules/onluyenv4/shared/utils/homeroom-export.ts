import type { DateRangeKeys, StudentProgressRow, SubjectColumn } from '../models/homeroom.types';

/**
 * Xuất bảng Báo cáo bài tập ra CSV — hàm thuần, component chỉ lo tải file.
 *
 * CSV chứ không `.xlsx`: không thêm thư viện, Excel / Google Sheets mở thẳng.
 * Có BOM UTF-8 ở đầu — thiếu nó Excel trên Windows đọc tiếng Việt thành chữ lỗi.
 */
const BOM = '﻿';

/** Bọc ô có dấu phẩy, ngoặc kép hoặc xuống dòng; ngoặc kép bên trong nhân đôi. */
export function csvCell(value: string | number): string {
  const s = String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Nội dung CSV: STT · Học sinh · Tài khoản · mỗi môn "nộp/giao" · Chưa nộp ·
 * Quá hạn — đúng thứ tự dòng đang hiện (đã lọc, chưa chia trang).
 */
export function progressCsv(
  rows: readonly StudentProgressRow[],
  subjects: readonly SubjectColumn[],
): string {
  const header = [
    'STT',
    'Học sinh',
    'Tài khoản',
    ...subjects.map((s) => `${s.label} (nộp/giao)`),
    'Chưa nộp',
    'Quá hạn',
  ];
  const lines = rows.map((r, i) => [
    i + 1,
    r.student.name,
    r.student.account,
    ...subjects.map((s) => {
      const p = r.bySubject.find((b) => b.subjectId === s.id);
      return p ? `${p.submitted}/${p.assigned}` : '0/0';
    }),
    r.pending,
    r.overdue,
  ]);
  return BOM + [header, ...lines].map((cells) => cells.map(csvCell).join(',')).join('\r\n');
}

/** `bao-cao-bai-tap-6a1-2026-10-01_2026-10-31.csv`. */
export function progressCsvFileName(classId: string, range: DateRangeKeys): string {
  return `bao-cao-bai-tap-${classId.toLowerCase()}-${range.from}_${range.to}.csv`;
}
