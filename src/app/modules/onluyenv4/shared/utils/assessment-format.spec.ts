import { describe, expect, it } from 'vitest';
import {
  formatAssessmentTime,
  formatClockTime,
  formatDuration,
  formatRatio,
  formatShareDeadline,
  shareMessage,
  shareMessageText,
  withClockTime,
} from './assessment-format';

describe('assessment-format', () => {
  it('formatAssessmentTime đệm số 0 cho ngày, tháng, giờ, phút', () => {
    expect(formatAssessmentTime(new Date(2026, 8, 6, 7, 5))).toBe('06/09/2026, 07:05');
    expect(formatAssessmentTime(new Date(2026, 11, 31, 16, 55))).toBe('31/12/2026, 16:55');
  });

  it('formatRatio', () => {
    expect(formatRatio(1, 5)).toBe('1/5');
  });

  it('formatDuration: có phút → "Kiểm tra N phút", null → "Không giới hạn"', () => {
    expect(formatDuration(15)).toBe('Kiểm tra 15 phút');
    expect(formatDuration(null)).toBe('Không giới hạn');
  });

  it('formatShareDeadline: giờ:phút:giây trước ngày', () => {
    expect(formatShareDeadline(new Date(2026, 9, 14, 0, 0, 0))).toBe('00:00:00 14/10/2026');
  });

  it('shareMessage: lớp viết hoa môn, link theo id bài; bản chép đủ 5 dòng', () => {
    const m = shareMessage(
      { name: '12-T', subject: 'Toán' },
      { id: 'abc', title: 'Bài 1', dueAt: new Date(2026, 9, 14) },
    );
    expect(m.intro).toContain('(12-T - TOÁN)');
    expect(m.intro).toContain('(Bài 1)');
    expect(m.link).toBe('https://app.onluyen.vn/school/test/abc');
    expect(shareMessageText(m).split('\n')).toHaveLength(5);
  });

  it('formatClockTime / withClockTime đi một vòng; giờ sai dạng → 00:00', () => {
    const d = new Date(2026, 8, 26, 20, 44);
    expect(formatClockTime(d)).toBe('20:44');
    expect(withClockTime(new Date(2026, 8, 26), '20:44')).toEqual(d);
    expect(withClockTime(new Date(2026, 8, 26, 9, 9), 'abc').getHours()).toBe(0);
  });
});

describe('formatScore', () => {
  it('dấu phẩy thập phân, số nguyên không kèm ",0"', async () => {
    const { formatScore } = await import('./assessment-format');
    expect(formatScore(5.5)).toBe('5,5');
    expect(formatScore(8)).toBe('8');
  });
});

describe('formatDurationShort / formatTimeFirst', () => {
  it('thời gian làm: "N phút" hoặc "Không giới hạn"', async () => {
    const { formatDurationShort } = await import('./assessment-format');
    expect(formatDurationShort(45)).toBe('45 phút');
    expect(formatDurationShort(null)).toBe('Không giới hạn');
  });

  it('giờ trước ngày, cách bằng " · "', async () => {
    const { formatTimeFirst } = await import('./assessment-format');
    expect(formatTimeFirst(new Date(2026, 9, 8, 9, 43))).toBe('09:43 · 08/10/2026');
  });
});
