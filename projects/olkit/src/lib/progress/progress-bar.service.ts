import { Service, signal, computed } from '@angular/core';

/**
 * Thanh tiến trình mảnh ở mép trên trang — kiểu nprogress / YouTube.
 *
 * Dùng cho việc **không biết trước bao lâu**: chuyển route, tải dữ liệu nền.
 * Khác `ol-progress` (thanh trong luồng, biết phần trăm chính xác) và khác
 * `ol-loading-overlay` (phủ và CHẶN thao tác).
 *
 * Là SERVICE chứ không phải component đặt trong template, theo nếp
 * `OlToastService`: nơi gọi thường là router guard hay HTTP interceptor, không
 * phải template.
 *
 * ```ts
 * // router guard
 * progressBar.start();
 * // ... điều hướng xong
 * progressBar.done();
 *
 * // HTTP interceptor — `done()` trong `finalize` để lỗi cũng tắt thanh
 * intercept(req: HttpRequest<unknown>, next: HttpHandler) {
 *   this.pb.start();
 *   return next.handle(req).pipe(finalize(() => this.pb.done()));
 * }
 * ```
 *
 * `<ol-progress-bar-top />` đặt một lần ở app root để vẽ.
 *
 * **Figma chưa vẽ component này** (node `3283:24173` chỉ có thanh trong luồng).
 * Đã ghi vào `FIGMA-CAN-VE-THEM.md`; dựng theo thông lệ phổ biến và dùng token
 * sẵn có, sẽ đối chiếu lại khi thiết kế vẽ xong.
 */
@Service()
export class OlProgressBarService {
  /** Đếm số việc đang chạy, KHÔNG phải cờ bật/tắt. */
  private readonly activeCount = signal<number>(0);

  private readonly progressValue = signal<number>(0);
  private timer: ReturnType<typeof setTimeout> | null = null;

  /** Thanh có đang hiện. */
  readonly visible = computed(() => this.activeCount() > 0);

  /** Phần trăm hiện tại (0–100). */
  readonly percent = this.progressValue.asReadonly();

  /**
   * Bắt đầu một việc.
   *
   * Đếm việc thay vì đặt cờ: hai lời gọi HTTP song song thì `done()` của cái
   * xong trước KHÔNG được tắt thanh khi cái kia còn chạy. Cờ boolean sẽ tắt
   * sớm và thanh nhấp nháy.
   */
  start(): void {
    this.activeCount.update((n) => n + 1);
    if (this.activeCount() > 1) return; // đã chạy rồi, không khởi động lại

    this.progressValue.set(0);
    this.clearTimer();
    // Bò dần tới 90% rồi dừng: không biết bao lâu nên không thể tới 100 trước
    // khi việc xong. Bước nhỏ dần cho cảm giác "đang chạy nhưng sắp xong".
    this.timer = setInterval(() => {
      // Kẹp bằng `Math.min`, KHÔNG chỉ `if (t >= 90) return`: kiểm trước khi
      // cộng thì bước cuối vẫn nhảy qua trần — đo được 90.44.
      this.progressValue.update((v) => Math.min(90, v + Math.max(0.5, (90 - v) / 12)));
    }, 200);
  }

  /**
   * Kết thúc một việc. Chỉ khi việc CUỐI xong thì thanh mới chạy tới 100 và ẩn.
   */
  done(): void {
    if (this.activeCount() === 0) return; // gọi thừa — bỏ qua, không cho âm
    this.activeCount.update((n) => n - 1);
    if (this.activeCount() > 0) return;

    this.clearTimer();
    this.progressValue.set(100);
    // Chờ hiệu ứng chạy hết rồi mới ẩn, nếu không người dùng chỉ thấy thanh
    // nhảy tới 100 rồi biến mất tức thì.
    this.timer = setTimeout(() => {
      this.progressValue.set(0);
    }, 300);
  }

  /** Dừng mọi việc và ẩn ngay — dùng khi huỷ điều hướng. */
  reset(): void {
    this.clearTimer();
    this.activeCount.set(0);
    this.progressValue.set(0);
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer as ReturnType<typeof setTimeout>);
      clearInterval(this.timer as unknown as ReturnType<typeof setInterval>);
      this.timer = null;
    }
  }
}
