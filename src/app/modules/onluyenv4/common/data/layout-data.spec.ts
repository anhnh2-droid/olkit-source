import { describe, expect, it } from 'vitest';
import LAYOUT from './layout.json';
import { NOTIFICATIONS, STREAK_REPORT, buildStreakHistory, longestStreakIn } from './layout-data';

/**
 * Dữ liệu mẫu của khung — thông báo và lịch chuỗi ngày học, SINH từ luật trong
 * `layout.json` chứ không ghim ngày.
 */
describe('layout-data', () => {
  const NOW = new Date(2026, 9, 2, 10, 0); // thứ Sáu 02/10/2026, giờ địa phương

  it('đối chứng dương: lịch đủ số ngày, ngày cuối là hôm nay', () => {
    const days = buildStreakHistory(NOW);
    expect(days.length).toBe(LAYOUT.streak.historyDays);
    expect(days.at(-1)!.date).toBe('2026-10-02');
  });

  it('bảy ngày gần nhất theo đúng mảng `recent` (cũ trước)', () => {
    const lastSeven = buildStreakHistory(NOW)
      .slice(-7)
      .map((d) => d.isDone);
    expect(lastSeven).toEqual(LAYOUT.streak.recent);
  });

  it('khoảng nghỉ dài và ngày nghỉ trong tuần là ô trống', () => {
    const days = buildStreakHistory(NOW);
    const at = (daysAgo: number) => days[days.length - 1 - daysAgo];

    expect(at(LAYOUT.streak.longBreak.fromDaysAgo).isDone).toBe(false);
    expect(at(LAYOUT.streak.longBreak.toDaysAgo).isDone).toBe(false);
    // 02/10/2026 là thứ Sáu → 12 ngày trước (20/09) là Chủ nhật
    expect(at(12).date).toBe('2026-09-20');
    expect(at(12).isDone).toBe(false);
  });

  it('chuỗi dài nhất đếm đúng đoạn liền nhau', () => {
    const d = (isDone: boolean) => ({ date: '', isDone });
    expect(longestStreakIn([d(true), d(true), d(false), d(true), d(true), d(true)])).toBe(3);
    expect(longestStreakIn([])).toBe(0);
  });

  it('kỷ lục tính TỪ dữ liệu, không nhỏ hơn chuỗi hiện tại', () => {
    expect(STREAK_REPORT.longestStreak).toBeGreaterThanOrEqual(STREAK_REPORT.currentStreak);
    expect(STREAK_REPORT.days.length).toBe(7);
  });

  it('thông báo đổi `minutesAgo` sang epoch giây trong quá khứ', () => {
    const nowSec = Date.now() / 1000;
    expect(NOTIFICATIONS.length).toBe(LAYOUT.notifications.length);
    for (const n of NOTIFICATIONS) {
      expect(n.time).toBeLessThanOrEqual(nowSec);
      expect(n.time).toBeGreaterThan(nowSec - 30 * 86400);
    }
  });
});
