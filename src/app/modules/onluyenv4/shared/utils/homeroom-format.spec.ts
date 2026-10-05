import { describe, expect, it } from 'vitest';
import {
  accountSlug,
  formatDateKey,
  formatDayMonthKey,
  formatHomeroomScore,
  formatLastLogin,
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

  describe('formatLastLogin', () => {
    const NOW = new Date(2026, 9, 5, 15, 30); // 15:30 05/10/2026

    it('đối chứng dương: dưới một giờ nói số phút', () => {
      expect(formatLastLogin(12, NOW)).toBe('12 phút trước');
    });

    it('chưa đăng nhập, vừa xong, số giờ', () => {
      expect(formatLastLogin(null, NOW)).toBe('Chưa đăng nhập');
      expect(formatLastLogin(0, NOW)).toBe('Vừa xong');
      expect(formatLastLogin(59, NOW)).toBe('59 phút trước');
      expect(formatLastLogin(60, NOW)).toBe('1 giờ trước');
      expect(formatLastLogin(23 * 60 + 59, NOW)).toBe('23 giờ trước');
    });

    it('từ một ngày trở lên ghi giờ và ngày cụ thể', () => {
      expect(formatLastLogin(24 * 60, NOW)).toBe('15:30 04/10/2026');
      expect(formatLastLogin(3 * 24 * 60 + 90, NOW)).toBe('14:00 02/10/2026');
    });
  });
});
