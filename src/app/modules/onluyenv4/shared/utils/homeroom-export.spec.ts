import { describe, expect, it } from 'vitest';
import type { HomeroomStudent, StudentProgressRow, SubjectColumn } from '../models/homeroom.types';
import { csvCell, progressCsv, progressCsvFileName } from './homeroom-export';

const student = (name: string, account: string): HomeroomStudent => ({
  id: account,
  classId: '6A1',
  name,
  initials: '',
  account,
  lastLoginMinutesAgo: null,
  parentCode: '',
  birthday: null,
});

const SUBJECTS: SubjectColumn[] = [
  { id: 'math', label: 'Toán', assigned: 4 },
  { id: 'english', label: 'Anh', assigned: 2 },
];

const ROWS: StudentProgressRow[] = [
  {
    student: student('Nguyễn Văn An', 'an@onluyen.vn'),
    bySubject: [
      { subjectId: 'math', submitted: 3, assigned: 4 },
      { subjectId: 'english', submitted: 2, assigned: 2 },
    ],
    pending: 1,
    overdue: 1,
  },
  {
    student: student('Lê "Bé", Na', 'na@onluyen.vn'),
    bySubject: [{ subjectId: 'math', submitted: 4, assigned: 4 }],
    pending: 0,
    overdue: 0,
  },
];

/** CSV Báo cáo bài tập: BOM cho Excel, đúng cột, bọc ô đặc biệt, tên file theo lớp + khoảng ngày. */
describe('homeroom-export', () => {
  it('đối chứng dương: dòng tiêu đề và dòng đầu đúng cột, đúng số', () => {
    const lines = progressCsv(ROWS, SUBJECTS).replace('﻿', '').split('\r\n');

    expect(lines[0]).toBe('STT,Học sinh,Tài khoản,Toán (nộp/giao),Anh (nộp/giao),Chưa nộp,Quá hạn');
    expect(lines[1]).toBe('1,Nguyễn Văn An,an@onluyen.vn,3/4,2/2,1,1');
    expect(lines).toHaveLength(3);
  });

  it('mở đầu bằng BOM UTF-8 để Excel đọc đúng tiếng Việt', () => {
    expect(progressCsv(ROWS, SUBJECTS).startsWith('﻿')).toBe(true);
  });

  it('môn không có trong dòng ghi 0/0; tên có dấu phẩy, ngoặc kép được bọc đúng', () => {
    const line = progressCsv(ROWS, SUBJECTS).split('\r\n')[2];

    expect(line).toBe('2,"Lê ""Bé"", Na",na@onluyen.vn,4/4,0/0,0,0');
  });

  it('csvCell để nguyên ô thường, bọc ô có xuống dòng', () => {
    expect(csvCell('abc')).toBe('abc');
    expect(csvCell(12)).toBe('12');
    expect(csvCell('a\nb')).toBe('"a\nb"');
  });

  it('danh sách rỗng vẫn có dòng tiêu đề', () => {
    expect(progressCsv([], SUBJECTS).split('\r\n')).toHaveLength(1);
  });

  it('tên file theo lớp (chữ thường) và khoảng ngày', () => {
    expect(progressCsvFileName('12-CP', { from: '2026-10-01', to: '2026-10-31' })).toBe(
      'bao-cao-bai-tap-12-cp-2026-10-01_2026-10-31.csv',
    );
  });
});
