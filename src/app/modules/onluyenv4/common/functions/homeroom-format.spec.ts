import { describe, expect, it } from 'vitest';
import {
  accountSlug,
  formatDateKey,
  formatDayMonthKey,
  formatHomeroomScore,
  nameInitials,
} from './homeroom-format';

describe('homeroom-format', () => {
  it('đối chứng dương: chữ cái đầu lấy HAI TỪ CUỐI', () => {
    expect(nameInitials('Nguyễn Văn An')).toBe('VA');
    expect(nameInitials('  Đặng   Minh Giang ')).toBe('MG');
    expect(nameInitials('An')).toBe('A');
  });

  it('tài khoản bỏ dấu, kể cả đ/Đ', () => {
    expect(accountSlug('Đặng Minh Giang')).toBe('dangminhgiang');
    expect(accountSlug('Lý Thị Khoa')).toBe('lythikhoa');
    expect(accountSlug('Ngô Quang Long')).toBe('ngoquanglong');
  });

  it('ngày: dd/mm, dd/mm/yyyy, thiếu thì chỗ trống như thiết kế', () => {
    expect(formatDayMonthKey('2026-09-07')).toBe('07/09');
    expect(formatDateKey('2014-03-12')).toBe('12/03/2014');
    expect(formatDateKey(null)).toBe('dd/mm/yyyy');
  });

  it('điểm một chữ số thập phân, dấu phẩy; chưa có điểm là "—"', () => {
    expect(formatHomeroomScore(8.8)).toBe('8,8');
    expect(formatHomeroomScore(9)).toBe('9,0');
    expect(formatHomeroomScore(null)).toBe('—');
  });
});
