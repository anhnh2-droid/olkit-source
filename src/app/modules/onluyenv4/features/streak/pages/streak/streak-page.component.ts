import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { OlCard, OlIcon, OlSkeleton } from '@edmicro/olkit';
import { StreakService } from '../../../../core/services/streak.service';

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
 * Trang chuỗi ngày học — `/chuoi-ngay-hoc`.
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
 * `StreakService.loadHistory()` nạp 90 ngày — chỉ trang này gọi. Header vẫn
 * dùng `load()` bảy ô như cũ; hai lượt nạp độc lập.
 */
@Component({
  selector: 'app-streak-page',
  standalone: true,
  imports: [OlCard, OlIcon, OlSkeleton],
  templateUrl: './streak-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StreakPageComponent implements OnInit {
  private readonly streakService = inject(StreakService);

  protected readonly streakCount = this.streakService.streakCount;
  protected readonly longestStreak = this.streakService.longestStreak;
  protected readonly totalDone = this.streakService.totalDone;
  protected readonly doneLast30 = this.streakService.doneLast30;
  protected readonly recentDays = this.streakService.days;
  protected readonly loading = computed(() => this.streakService.history().length === 0);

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

  /**
   * Số ô của khung xương một tháng: 7 nhãn thứ + 4 hàng × 7 ngày.
   *
   * ## Bốn hàng là con số ĐÁNH ĐỔI, không phải con số đúng
   *
   * Khung xương không biết trước mỗi tháng mấy hàng — đo dữ liệu thật ngày
   * 2026-09-25 ra **1, 5, 6, 4 hàng** cho bốn tháng, vì tháng đầu và tháng
   * cuối của quãng 90 ngày chỉ có vài ngày. Không giá trị cố định nào khớp
   * được cả bốn.
   *
   * Đo ba lựa chọn (độ lệch chiều cao trang lúc dữ liệu về):
   *
   * | hàng | 390px | 768px | 1440px |
   * |------|-------|-------|--------|
   * | 4    |  56px | 101px |   90px |
   * | 5    | 239px | 327px |    2px |
   * | 6    | 422px | 553px |   93px |
   *
   * Chọn 4: lệch lớn nhất 101px, và lệch đều ở mọi bề ngang. Năm hàng gần như
   * hoàn hảo ở 1440px nhưng đánh đổi bằng 239-327px ở màn hẹp — mà màn hẹp là
   * nơi cuộn nhiều nhất nên cú nhảy ở đó khó chịu hơn.
   *
   * Muốn hết lệch thì phải để máy chủ trả sẵn số tháng và số hàng từng tháng,
   * hoặc dựng khung xương sau khi đã biết quãng ngày — cả hai đều vượt phạm vi
   * một khung xương.
   */
  protected readonly skeletonCells = Array.from({ length: 7 + 4 * 7 });

  /** Nhãn cột lịch. `getDay()` trả 0 cho Chủ nhật nên bảng bắt đầu bằng 'CN'. */
  protected readonly weekdayLabels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  ngOnInit(): void {
    this.streakService.load();
    this.streakService.loadHistory();
  }
}
