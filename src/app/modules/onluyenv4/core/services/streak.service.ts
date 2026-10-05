import { Injectable, computed, signal } from '@angular/core';
import { STREAK_HISTORY, STREAK_REPORT } from '../data/layout-data';
import type { StreakDay, StreakDayItem, StreakReport } from '../../shared/models/layout.types';

/**
 * Chuỗi ngày học của người dùng — dùng ở header (mọi màn) và trang `/streak`.
 *
 * Ở `core/` vì header thuộc khung; khung không import từ `features/`.
 *
 * Dữ liệu ĐỒNG BỘ từ `core/data/layout.json` (qua `core/data/layout-data.ts`):
 * có ngay khi tạo service, không có trạng thái đang tải.
 */
@Injectable({ providedIn: 'root' })
export class StreakService {
  private readonly report = signal<StreakReport>(STREAK_REPORT);
  private readonly historyDays = signal<StreakDayItem[]>(STREAK_HISTORY);

  /** Bản ghi chuỗi ngày học. */
  readonly streak = this.report.asReadonly();

  /** Số ngày liên tiếp. */
  readonly streakCount = computed(() => this.report().currentStreak);

  /**
   * Bảy ngày cho dải ô.
   *
   * `getDay()` trả 0 cho Chủ nhật nên bảng tra bắt đầu bằng 'CN'. Viết nhầm thứ
   * tự thì lệch đúng một ngày — nhìn bảy ô vẫn thấy "hợp lý", rất khó phát hiện.
   *
   * Dựng ngày bằng `T00:00:00` (giờ địa phương); `new Date('YYYY-MM-DD')` quy về
   * UTC và ở Việt Nam lùi về hôm trước.
   */
  readonly days = computed<StreakDay[]>(() => {
    const WEEKDAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const today = new Date().toLocaleDateString('sv-SE');
    return this.report().days.map((day) => {
      const isToday = day.date === today;
      return {
        label: isToday ? 'Nay' : WEEKDAY[new Date(`${day.date}T00:00:00`).getDay()],
        done: day.isDone,
        today: isToday,
      };
    });
  });

  /** Lịch sử 90 ngày, cũ nhất trước — cho trang chuỗi ngày học. */
  readonly history = this.historyDays.asReadonly();

  /** Số ngày đã học trong toàn bộ lịch sử. */
  readonly totalDone = computed(() => this.historyDays().filter((d) => d.isDone).length);

  /** Kỷ lục. */
  readonly longestStreak = computed(() => this.report().longestStreak);

  /**
   * Số ngày đã học trong 30 ngày gần nhất.
   *
   * Cắt từ CUỐI mảng vì lịch sử xếp cũ nhất trước. Cắt từ đầu là lấy nhầm
   * quãng xa nhất — sai mà nhìn vẫn "hợp lý".
   */
  readonly doneLast30 = computed(
    () =>
      this.historyDays()
        .slice(-30)
        .filter((d) => d.isDone).length,
  );
}
