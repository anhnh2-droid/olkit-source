import LAYOUT from './layout.json';
import { dateKeyDaysAgo, epochMinutesAgo } from '../../shared/utils/date';
import type {
  NotificationItem,
  StreakDayItem,
  StreakReport,
} from '../../shared/models/layout.types';

/**
 * Dữ liệu mẫu của khung — đọc `core/data/layout.json`, đổi độ lệch ra ngày
 * thật. Component không import JSON trực tiếp; đi qua file này.
 */

/**
 * Thông báo ở chuông. `minutesAgo` → `time` (epoch giây).
 *
 * JSON import suy `group` thành `string` nên phải thu hẹp ở đây — không có
 * `group` thì coi như HÔM NAY (khớp chú thích ở `NotificationItem`).
 */
export const NOTIFICATIONS: NotificationItem[] = LAYOUT.notifications.map(
  ({ minutesAgo, group, ...item }) => ({
    ...item,
    group: group === 'earlier' ? 'earlier' : 'today',
    time: epochMinutesAgo(minutesAgo),
  }),
);

/**
 * Một ngày (tính ngược `daysAgo`) có phải ngày nghỉ không.
 *
 * Luật tất định, đọc từ JSON — không `Math.random()`: mỗi lần tải phải ra
 * cùng một lịch thì mới so ảnh và kiểm thử được.
 * - 7 ngày gần nhất theo `recent` (cũ nhất trước) — khớp Figma "Chuỗi 1 ngày"
 * - một đợt nghỉ dài ở quãng XA (`longBreak`) để kỷ lục > chuỗi hiện tại và
 *   "30 ngày gần nhất" khác "30 ngày xa nhất"
 * - còn lại nghỉ đúng thứ `restWeekday` (0 = Chủ nhật) — ô trống rải đều làm
 *   lộ lỗi căn lịch theo cột
 */
function isRestDay(daysAgo: number, now: Date): boolean {
  const { recent, longBreak, restWeekday } = LAYOUT.streak;
  if (daysAgo < recent.length) return !recent[recent.length - 1 - daysAgo];
  if (daysAgo >= longBreak.fromDaysAgo && daysAgo <= longBreak.toDaysAgo) return true;
  return new Date(dateKeyDaysAgo(daysAgo, now) + 'T00:00:00').getDay() === restWeekday;
}

/** Lịch sử `historyDays` ngày, cũ nhất trước. */
export function buildStreakHistory(now = new Date()): StreakDayItem[] {
  const total = LAYOUT.streak.historyDays;
  return Array.from({ length: total }, (_, i) => {
    const daysAgo = total - 1 - i;
    return { date: dateKeyDaysAgo(daysAgo, now), isDone: !isRestDay(daysAgo, now) };
  });
}

/** Chuỗi ngày học liên tiếp dài nhất trong một mảng ngày. */
export function longestStreakIn(days: readonly StreakDayItem[]): number {
  let current = 0;
  let longest = 0;
  for (const day of days) {
    current = day.isDone ? current + 1 : 0;
    longest = Math.max(longest, current);
  }
  return longest;
}

/** 90 ngày cho trang chuỗi ngày học. */
export const STREAK_HISTORY: StreakDayItem[] = buildStreakHistory();

/**
 * Bản ghi cho header. `longestStreak` TÍNH từ lịch sử, không ghim số — ngày nghỉ
 * Chủ nhật đổi theo hôm nay là thứ mấy, ghim số thì spec đỏ theo lịch.
 */
export const STREAK_REPORT: StreakReport = {
  currentStreak: LAYOUT.streak.currentStreak,
  longestStreak: longestStreakIn(STREAK_HISTORY),
  days: STREAK_HISTORY.slice(-7),
};
