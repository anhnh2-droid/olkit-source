import { Service, signal, computed } from '@angular/core';

/**
 * Chờ trước khi kết thúc lượt chạy khi việc cuối xong: việc nối tiếp ngay sau
 * (route xong → trang gọi HTTP) sẽ chạy tiếp cùng một lượt thay vì thanh về 0
 * rồi bò lại từ đầu.
 */
const FINISH_GRACE_MS = 100;

/**
 * Giữ thanh ở 100 trước khi ẩn. Dài hơn hiệu ứng `duration-200` của width
 * trong `ol-progress-bar-top`, để người dùng thấy thanh đầy tới 100 rồi mới ẩn.
 */
const FINISH_HIDE_MS = 300;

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
  private readonly shown = signal(false);
  private timer: ReturnType<typeof setTimeout> | null = null;

  /**
   * Đang có việc chạy (bộ đếm > 0). Dùng cho chặn thao tác / `aria-busy` —
   * tắt NGAY khi việc cuối xong.
   *
   * KHÔNG dùng để vẽ thanh: khi `visible` tắt thanh vẫn còn bước kết thúc (chờ
   * + chạy tới 100). Vẽ thanh thì dùng `barVisible`.
   */
  readonly visible = computed(() => this.activeCount() > 0);

  /**
   * Thanh có đang được vẽ. Vẫn `true` suốt bước kết thúc (chờ
   * `FINISH_GRACE_MS` + chạy tới 100 trong `FINISH_HIDE_MS`) sau khi `visible`
   * đã thành `false`, để thanh không biến mất giữa chừng.
   */
  readonly barVisible = this.shown.asReadonly();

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

    // Còn đang trong bước kết thúc (chưa tới 100) thì chạy tiếp lượt cũ từ giá
    // trị hiện tại thay vì về 0 — việc nối tiếp ngay sau không làm thanh giật.
    if (!(this.shown() && this.progressValue() < 100)) {
      this.progressValue.set(0);
    }
    // Huỷ bước kết thúc đang chờ (nếu có) để lượt chạy tiếp tục.
    this.clearTimer();
    this.shown.set(true);
    // Bò dần tới 90% rồi dừng: không biết bao lâu nên không thể tới 100 trước
    // khi việc xong. Bước nhỏ dần cho cảm giác "đang chạy nhưng sắp xong".
    this.timer = setInterval(() => {
      // Kẹp bằng `Math.min`, KHÔNG chỉ `if (t >= 90) return`: kiểm trước khi
      // cộng thì bước cuối vẫn nhảy qua trần — đo được 90.44.
      this.progressValue.update((v) => Math.min(90, v + Math.max(0.5, (90 - v) / 12)));
    }, 200);
  }

  /**
   * Kết thúc một việc. Chỉ khi việc CUỐI xong thì mới vào bước kết thúc:
   *
   * 1. Chờ `FINISH_GRACE_MS` — `start()` gọi trong lúc này huỷ bước kết thúc,
   *    lượt chạy tiếp tục (không về 0).
   * 2. Đẩy tới 100.
   * 3. Chờ `FINISH_HIDE_MS` cho hiệu ứng chạy hết rồi mới ẩn (`barVisible`
   *    tắt) và về 0.
   *
   * `visible` thì tắt NGAY khi bộ đếm về 0, không chờ các bước trên.
   */
  done(): void {
    if (this.activeCount() === 0) return; // gọi thừa — bỏ qua, không cho âm
    this.activeCount.update((n) => n - 1);
    if (this.activeCount() > 0) return;

    this.clearTimer();
    this.timer = setTimeout(() => {
      this.progressValue.set(100);
      // Chờ hiệu ứng chạy hết rồi mới ẩn, nếu không người dùng chỉ thấy thanh
      // nhảy tới 100 rồi biến mất tức thì.
      this.timer = setTimeout(() => {
        this.shown.set(false);
        this.progressValue.set(0);
        this.timer = null;
      }, FINISH_HIDE_MS);
    }, FINISH_GRACE_MS);
  }

  /** Dừng mọi việc và ẩn ngay — dùng khi huỷ điều hướng. */
  reset(): void {
    this.clearTimer();
    this.activeCount.set(0);
    this.shown.set(false);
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
