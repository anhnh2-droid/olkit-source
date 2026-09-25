import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';
import { STREAK_REPORT } from '../../data/dashboard/streak.data';
import { mockApi } from '../../data/mock.helper';
import type { StreakReport } from '../../data/api.types';

/**
 * Một ô trong dải bảy ngày, đã sẵn sàng để vẽ.
 *
 * Khác `StreakDayItem` của API (`date: string`, `isDone`): đây là kiểu VIEW,
 * nhãn đã dịch sang tiếng Việt và cờ `today` đã tính sẵn.
 */
export interface StreakDay {
  /** Nhãn hiện dưới ô: "T3".."CN", riêng hôm nay là "Nay". */
  label: string;
  /** Hôm đó có học không. */
  done: boolean;
  /** Đúng một ngày trong bảy ngày là hôm nay. */
  today: boolean;
}

/**
 * Chuỗi ngày học của người dùng đang đăng nhập.
 *
 * ## Vì sao nằm ở `core/` chứ không `features/dashboard/`
 *
 * Từ 2026-09-25 chuỗi ngày học hiện ở HEADER, tức khung ứng dụng — nó đi theo
 * người dùng suốt phiên, mọi màn đều thấy. Trước đó nó là một khối trong trang
 * chủ nên `DashboardService` giữ là hợp lý; nay khung mà gọi vào
 * `features/` là ngược tầng (xem `docs/cau-truc.md` mục bốn tầng).
 *
 * ## Nạp MỘT LẦN cho cả phiên
 *
 * `load()` chỉ gọi mạng ở lần đầu. Header sống suốt phiên nên không có lý do
 * gọi lại mỗi khi đổi màn; muốn làm mới sau khi học xong thì gọi `reload()`.
 *
 * Backend CHƯA có endpoint — xem `docs/api-contract.md` mục 4b. Nối HTTP thật
 * thì chỉ thay thân `fetch()`.
 */
@Injectable({ providedIn: 'root' })
export class StreakService {
  private readonly destroyRef = inject(DestroyRef);

  private readonly report = signal<StreakReport | null>(null);
  private readonly isLoading = signal<boolean>(false);
  private hasRequested = false;

  /** Bản ghi gốc từ API. `null` khi chưa tải xong. */
  readonly streak = this.report.asReadonly();
  readonly loading = this.isLoading.asReadonly();

  /** Số ngày liên tiếp. `0` khi chưa có dữ liệu — để header khỏi phải kiểm null. */
  readonly streakCount = computed(() => this.report()?.currentStreak ?? 0);

  /**
   * Bảy ngày cho dải ô.
   *
   * Nhãn thứ tính TẠI ĐÂY chứ không để máy chủ trả: đó là chuỗi hiển thị, mà
   * máy chủ trả ngày dạng `YYYY-MM-DD` là đủ. Trả sẵn nhãn tiếng Việt thì
   * backend phải biết ngôn ngữ giao diện.
   *
   * `getDay()` trả 0 cho Chủ nhật, 1 cho Thứ hai — nên bảng tra bắt đầu bằng
   * 'CN'. Viết nhầm thứ tự thì lệch đúng một ngày, và lệch một ngày thì nhìn
   * bảy ô vẫn thấy "hợp lý", rất khó phát hiện.
   *
   * `toLocaleDateString('sv-SE')` cho `YYYY-MM-DD` theo giờ ĐỊA PHƯƠNG;
   * `toISOString()` cắt theo UTC nên lệch ngày với múi giờ Việt Nam.
   */
  readonly days = computed<StreakDay[]>(() => {
    const report = this.report();
    if (!report) return [];
    const WEEKDAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const today = new Date().toLocaleDateString('sv-SE');
    return report.days.map((day) => {
      const isToday = day.date === today;
      return {
        label: isToday ? 'Nay' : WEEKDAY[new Date(day.date).getDay()],
        done: day.isDone,
        today: isToday,
      };
    });
  });

  /** Nạp lần đầu. Gọi nhiều lần cũng chỉ chạm mạng một lượt. */
  load(): void {
    if (this.hasRequested) return;
    this.hasRequested = true;
    this.fetch();
  }

  /** Buộc tải lại — dùng sau khi người dùng hoàn thành một hoạt động học. */
  reload(): void {
    this.fetch();
  }

  private fetch(): void {
    this.isLoading.set(true);
    mockApi(STREAK_REPORT)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.report.set(data);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false),
      });
  }
}
