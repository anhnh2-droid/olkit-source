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
  private readonly dangChay = signal<number>(0);

  private readonly tienDo = signal<number>(0);
  private hen: ReturnType<typeof setTimeout> | null = null;

  /** Thanh có đang hiện. */
  readonly hienThi = computed(() => this.dangChay() > 0);

  /** Phần trăm hiện tại (0–100). */
  readonly phanTram = this.tienDo.asReadonly();

  /**
   * Bắt đầu một việc.
   *
   * Đếm việc thay vì đặt cờ: hai lời gọi HTTP song song thì `done()` của cái
   * xong trước KHÔNG được tắt thanh khi cái kia còn chạy. Cờ boolean sẽ tắt
   * sớm và thanh nhấp nháy.
   */
  start(): void {
    this.dangChay.update((n) => n + 1);
    if (this.dangChay() > 1) return; // đã chạy rồi, không khởi động lại

    this.tienDo.set(0);
    this.boHen();
    // Bò dần tới 90% rồi dừng: không biết bao lâu nên không thể tới 100 trước
    // khi việc xong. Bước nhỏ dần cho cảm giác "đang chạy nhưng sắp xong".
    this.hen = setInterval(() => {
      // Kẹp bằng `Math.min`, KHÔNG chỉ `if (t >= 90) return`: kiểm trước khi
      // cộng thì bước cuối vẫn nhảy qua trần — đo được 90.44.
      this.tienDo.update((v) => Math.min(90, v + Math.max(0.5, (90 - v) / 12)));
    }, 200);
  }

  /**
   * Kết thúc một việc. Chỉ khi việc CUỐI xong thì thanh mới chạy tới 100 và ẩn.
   */
  done(): void {
    if (this.dangChay() === 0) return; // gọi thừa — bỏ qua, không cho âm
    this.dangChay.update((n) => n - 1);
    if (this.dangChay() > 0) return;

    this.boHen();
    this.tienDo.set(100);
    // Chờ hiệu ứng chạy hết rồi mới ẩn, nếu không người dùng chỉ thấy thanh
    // nhảy tới 100 rồi biến mất tức thì.
    this.hen = setTimeout(() => {
      this.tienDo.set(0);
    }, 300);
  }

  /** Dừng mọi việc và ẩn ngay — dùng khi huỷ điều hướng. */
  reset(): void {
    this.boHen();
    this.dangChay.set(0);
    this.tienDo.set(0);
  }

  private boHen(): void {
    if (this.hen !== null) {
      clearTimeout(this.hen as ReturnType<typeof setTimeout>);
      clearInterval(this.hen as unknown as ReturnType<typeof setInterval>);
      this.hen = null;
    }
  }
}
