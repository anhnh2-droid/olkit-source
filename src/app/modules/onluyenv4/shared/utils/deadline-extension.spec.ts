import { describe, expect, it } from 'vitest';
import type { ReportAssignment } from '../models/assignment-report.types';
import {
  applyExtensions,
  extensionError,
  noticeDueText,
  noticeText,
  reminderText,
  studentExtensionError,
  timeOf,
  withTime,
} from './deadline-extension';

const a = {
  id: 'a1',
  assignedAt: new Date(2026, 9, 1, 7, 0).toISOString(),
  dueAt: new Date(2026, 9, 10, 23, 59).toISOString(),
  retakeAllowed: false,
} as ReportAssignment;
const now = new Date(2026, 9, 5, 12, 0);

describe('deadline-extension', () => {
  it('withTime ghép giờ; giờ sai định dạng lấy 00:00', () => {
    const d = new Date(2026, 9, 14, 18, 30);
    expect(timeOf(withTime(d, '7:05'))).toBe('07:05');
    expect(timeOf(withTime(d, 'abc'))).toBe('00:00');
    expect(withTime(d, '7:05').getDate()).toBe(14);
  });

  it('giữ nguyên hạn là hợp lệ; dời muộn hơn là hợp lệ', () => {
    expect(extensionError(new Date(a.dueAt), a, now)).toBeNull();
    expect(extensionError(new Date(2026, 9, 14, 0, 0), a, now)).toBeNull();
  });

  it('đối chứng âm: sớm hơn hạn hiện tại hoặc đã qua thì báo lỗi', () => {
    expect(extensionError(new Date(2026, 9, 8, 0, 0), a, now)).toContain('không được sớm hơn');
    expect(extensionError(new Date(2026, 9, 4, 0, 0), a, now)).toContain('sau thời điểm hiện tại');
    expect(extensionError(new Date(NaN), a, now)).toBe('Chọn ngày kết thúc.');
  });

  it('bài đã hết hạn: hạn mới chỉ cần sau hiện tại', () => {
    const late = new Date(2026, 9, 12, 9, 0);
    expect(extensionError(new Date(2026, 9, 11, 0, 0), a, late)).toContain(
      'sau thời điểm hiện tại',
    );
    expect(extensionError(new Date(2026, 9, 13, 0, 0), a, late)).toBeNull();
  });

  it('applyExtensions chỉ thay bài có gia hạn', () => {
    const b = { ...a, id: 'b' };
    const due = new Date(2026, 9, 20).toISOString();
    const [x, y] = applyExtensions([a, b], {
      a1: { assignmentId: 'a1', dueAt: due, resultVisibility: 'never', retakeAllowed: true },
    });
    expect(x).toMatchObject({ dueAt: due, resultVisibility: 'never', retakeAllowed: true });
    expect(y).toBe(b);
  });

  it('tin nhắn gia hạn: thời hạn "HH:mm:ss dd/MM/yyyy", môn viết hoa, đủ 5 dòng', () => {
    const dueAt = new Date(2026, 10, 27, 22, 57).toISOString();
    expect(noticeDueText(dueAt)).toBe('22:57:00 27/11/2026');
    const text = noticeText({
      className: '10A1',
      subjectName: 'Ngữ văn',
      title: 'Bài 1',
      dueAt,
      link: 'https://app.onluyen.vn/school/test/a1',
    });
    const lines = text.split('\n');
    expect(lines).toHaveLength(5);
    expect(lines[0]).toContain('lớp (10A1 - NGỮ VĂN) chú ý');
    expect(lines[2]).toBe('Thời hạn: 22:57:00 27/11/2026');
    expect(lines[3]).toBe('Link: https://app.onluyen.vn/school/test/a1');
  });

  it('gia hạn cho HS: phải chọn ít nhất một em, hạn mới sau hiện tại', () => {
    expect(studentExtensionError(new Date(2026, 9, 6), 0, now)).toBe('Chọn ít nhất một học sinh.');
    expect(studentExtensionError(new Date(2026, 9, 4), 2, now)).toContain('sau thời điểm hiện tại');
    expect(studentExtensionError(new Date(2026, 9, 6), 2, now)).toBeNull();
  });

  it('tin nhắn gia hạn riêng: lớp không ngoặc, hạn "HH:mm dd/MM/yyyy", danh sách đánh số', () => {
    const text = noticeText({
      className: '12-CP',
      subjectName: 'Toán',
      title: 'Bài 1',
      dueAt: new Date(2026, 10, 3, 17, 0).toISOString(),
      link: 'https://app.onluyen.vn/school/test/a1',
      students: ['Mark Lee', 'Bùi Minh Nghĩa'],
    });
    const lines = text.split('\n');
    expect(lines[0]).toContain('lớp 12-CP chú ý, thầy/cô vừa gia hạn bài tập môn Toán cho các bạn');
    expect(lines).toContain('Hạn nộp mới: 17:00 03/11/2026');
    expect(lines).toContain('Học sinh được gia hạn (2):');
    expect(lines).toContain('2. Bùi Minh Nghĩa');
    expect(lines.at(-1)).toBe('Các bạn sắp xếp thời gian hoàn thành bài tập trước hạn mới nhé!');
  });

  it('tin nhắn nhắc làm bài: đủ mục theo Figma 196:1819, danh sách đánh số', () => {
    const lines = reminderText({
      className: '12-CP',
      subjectName: 'Toán',
      title: 'Bài 1',
      assignedAt: new Date(2026, 10, 1, 16, 55).toISOString(),
      dueAt: new Date(2026, 10, 4, 22, 57).toISOString(),
      duration: 'Không giới hạn · 20 câu',
      link: 'https://app.onluyen.vn/school/test/a1',
      students: ['Mark Lee'],
    }).split('\n');
    expect(lines[0]).toContain('bài tập môn Toán đã bắt đầu, vẫn còn một số bạn chưa hoàn thành');
    expect(lines).toContain('Ngày giao: 16:55 01/11/2026');
    expect(lines).toContain('Hạn nộp: 22:57 04/11/2026');
    expect(lines).toContain('Thời gian làm bài: Không giới hạn · 20 câu');
    expect(lines).toContain('Học sinh chưa hoàn thành (1):');
    expect(lines).toContain('1. Mark Lee');
  });
});
