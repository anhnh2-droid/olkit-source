import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  Event as RouterEvent,
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';
import { OlProgressBarService } from '@edmicro/olkit/progress';

/**
 * Hai kiểu "đang tải", dùng cho hai tình huống khác hẳn nhau.
 *
 * ## 1. Thanh ở đỉnh trang — không chặn thao tác
 *
 * Tự chạy khi chuyển trang. Người dùng vẫn bấm được mọi thứ. Đây là mặc định:
 * phần lớn việc tải không đáng ngăn người ta làm việc khác.
 *
 * Dựa trên `OlProgressBarService` của thư viện, service đó **đếm số việc đang
 * chạy** chứ không dùng cờ bật/tắt — hai lời gọi song song thì cái xong trước
 * không tắt thanh khi cái kia còn chạy.
 *
 * ## 2. Lớp phủ toàn màn — CHẶN thao tác
 *
 * Gọi tay, chỉ dùng khi thao tác tiếp theo sẽ hỏng nếu người dùng bấm tiếp:
 * đang lưu biểu mẫu, đang xoá, đang tải tệp lên. Lạm dụng nó là biến mọi thao
 * tác thành khoá màn hình.
 *
 * ```ts
 * const loading = inject(LoadingService);
 *
 * loading.block('Đang lưu…');
 * this.api.save(form).subscribe({
 *   next: () => loading.unblock(),
 *   error: () => loading.unblock(),   // PHẢI gỡ ở cả nhánh lỗi
 * });
 * ```
 */
@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly progressBar = inject(OlProgressBarService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private readonly blockingText = signal<string>('');
  private readonly blockingCount = signal<number>(0);

  /** Lớp phủ toàn màn có đang hiện. */
  readonly blocking = computed(() => this.blockingCount() > 0);

  /** Chữ hiện dưới vòng quay của lớp phủ. */
  readonly blockingMessage = this.blockingText.asReadonly();

  constructor() {
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
      this.onRouterEvent(event);
    });
  }

  /**
   * Bật lớp phủ chặn thao tác.
   *
   * Đếm số lần gọi chứ không đặt cờ: hai việc chạy song song thì việc xong
   * trước không được gỡ lớp phủ khi việc kia còn chạy. Cùng lý do với
   * `OlProgressBarService`.
   */
  block(message = 'Đang xử lý…'): void {
    this.blockingText.set(message);
    this.blockingCount.update((n) => n + 1);
  }

  /** Gỡ một việc. Lớp phủ chỉ tắt khi việc cuối cùng xong. */
  unblock(): void {
    this.blockingCount.update((n) => Math.max(0, n - 1));
  }

  /**
   * Gỡ mọi lớp phủ ngay.
   *
   * Dùng khi rời trang giữa chừng — nếu không, một lời gọi `block()` mà nhánh
   * lỗi quên `unblock()` sẽ khoá màn hình vĩnh viễn, và người dùng không có
   * cách nào thoát ngoài tải lại trang.
   */
  reset(): void {
    this.blockingCount.set(0);
    this.progressBar.reset();
  }

  /**
   * Nối sự kiện router vào thanh tiến trình.
   *
   * Phải bắt cả ba sự kiện kết thúc (`End`, `Cancel`, `Error`), không chỉ
   * `End`: điều hướng bị guard chặn phát `NavigationCancel`, và khi đó thanh
   * sẽ chạy mãi không dứt vì không ai gọi `done()`.
   */
  private onRouterEvent(event: RouterEvent): void {
    if (event instanceof NavigationStart) {
      this.progressBar.start();
      return;
    }

    if (
      event instanceof NavigationEnd ||
      event instanceof NavigationCancel ||
      event instanceof NavigationError
    ) {
      this.progressBar.done();
      // Rời trang thì gỡ luôn lớp phủ còn sót — xem chú thích `reset()`.
      this.blockingCount.set(0);
    }
  }
}
