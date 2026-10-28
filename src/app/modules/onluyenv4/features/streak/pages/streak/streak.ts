import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { OlCard } from '@edmicro/olkit/card';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { StreakService } from '../../../../core/services/streak.service';
import { solar_medal_ribbon_star_bold } from '@edmicro/olkit-icons/solar';
import { mynaui_calendar, mynaui_fire } from '@edmicro/olkit-icons/mynaui';

/** Một ô trong lưới lịch, đã sẵn sàng để vẽ. */
interface CalendarCell {
  /** `YYYY-MM-DD`. Rỗng với ô đệm đầu tháng. */
  date: string;
  /** Số ngày trong tháng. `0` với ô đệm. */
  dayOfMonth: number;
  done: boolean;
  today: boolean;
  /** Ô đệm để tháng bắt đầu đúng cột thứ. */
  filler: boolean;
}

/** Một tháng trong lịch. */
interface CalendarMonth {
  label: string;
  cells: CalendarCell[];
}

/**
 * Trang chuỗi ngày học — `/onluyenv4/streak`.
 *
 * Mở từ nút lửa ở header. Header chỉ đủ chỗ cho bảy ô; trang này cho toàn
 * cảnh: ba số liệu, lịch ba tháng, và dải bảy ngày gần nhất.
 *
 * ## Vì sao KHÔNG dùng lại `app-streak-menu`
 *
 * Bảng thả xuống rộng cố định 288px và xếp DỌC vì bị panel bó. Trang thì rộng
 * và cần lịch tháng — cùng dữ liệu nhưng khác hẳn hình dạng. Ép một component
 * phục vụ cả hai sẽ đẻ ra cờ `compact` rồi hai nhánh không liên quan gì nhau.
 *
 * ## Dữ liệu
 *
 * `StreakService` (đồng bộ, đọc `core/data/layout.json`): `history()` 90
 * ngày cho lịch, `days()` bảy ô cho dải "Tuần này" — cùng nguồn với header.
 */
@Component({
  selector: 'app-streak',
  standalone: true,
  imports: [OlCard, OlIcon],
  templateUrl: './streak.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ mynaui_calendar, mynaui_fire, solar_medal_ribbon_star_bold })],
})
export class Streak {
  private readonly streakService = inject(StreakService);

  protected readonly streakCount = this.streakService.streakCount;
  protected readonly longestStreak = this.streakService.longestStreak;
  protected readonly totalDone = this.streakService.totalDone;
  protected readonly doneLast30 = this.streakService.doneLast30;
  protected readonly recentDays = this.streakService.days;

  /**
   * Lịch ba tháng, tháng cũ nhất trước.
   *
   * Gom theo `YYYY-MM` lấy từ chính chuỗi ngày chứ không qua `Date`: tách chuỗi
   * không có múi giờ nên không lệch ngày, còn `new Date('2026-09-01').getMonth()`
   * quy về UTC và ở Việt Nam trả về tháng TRƯỚC cho ngày mùng 1.
   *
   * Ô đệm đầu tháng tính từ `getDay()` của ngày mùng 1 — thiếu nó thì mọi
   * tháng đều bắt đầu ở cột Chủ nhật và toàn bộ lịch lệch cột.
   */
  protected readonly months = computed<CalendarMonth[]>(() => {
    const history = this.streakService.history();
    if (!history.length) return [];

    const today = new Date().toLocaleDateString('sv-SE');
    const byMonth = new Map<string, CalendarCell[]>();

    for (const day of history) {
      const monthKey = day.date.slice(0, 7);
      const cells = byMonth.get(monthKey) ?? [];
      cells.push({
        date: day.date,
        dayOfMonth: Number(day.date.slice(8, 10)),
        done: day.isDone,
        today: day.date === today,
        filler: false,
      });
      byMonth.set(monthKey, cells);
    }

    return [...byMonth.entries()].map(([monthKey, cells]) => {
      const [year, month] = monthKey.split('-');
      // `T00:00:00` giữ phép dựng theo giờ địa phương, tránh lệch ngày do UTC.
      const weekdayOfFirst = new Date(`${monthKey}-01T00:00:00`).getDay();
      const fillers: CalendarCell[] = Array.from({ length: weekdayOfFirst }, () => ({
        date: '',
        dayOfMonth: 0,
        done: false,
        today: false,
        filler: true,
      }));

      return { label: `Tháng ${Number(month)}/${year}`, cells: [...fillers, ...cells] };
    });
  });

  /** Nhãn cột lịch. `getDay()` trả 0 cho Chủ nhật nên bảng bắt đầu bằng 'CN'. */
  protected readonly weekdayLabels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
}
