import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { OlProgressBarService } from './progress-bar.service';

/**
 * Vẽ thanh tiến trình mép trên trang. Đặt MỘT LẦN ở app root.
 *
 * ```html
 * <!-- app.html -->
 * <ol-progress-bar-top />
 * <router-outlet />
 * ```
 *
 * Trạng thái do `OlProgressBarService` giữ — component này chỉ đọc. Xem chú
 * thích đầy đủ ở service về lý do tách hai phần.
 *
 * `z-toast` (100) là bậc cao nhất trong thang z-index của lib: thanh này phải
 * thấy được cả khi modal (80) đang mở, vì điều hướng và tải nền vẫn xảy ra
 * trong lúc modal mở.
 */
@Component({
  selector: 'ol-progress-bar-top',
  standalone: true,
  template: `
    @if (service.barVisible()) {
      <!--
        'aria-hidden' + không 'role="progressbar"': đây là chỉ báo TRANG TRÍ cho
        việc không rõ thời lượng. Khai 'progressbar' với giá trị bò dần giả sẽ
        bắt trình đọc màn hình đọc một con số vô nghĩa liên tục.

        Thông báo cho trình đọc màn hình là việc của nơi gọi ('aria-live' ở vùng
        nội dung đang tải), không phải của thanh này.
      -->
      <div
        aria-hidden="true"
        class="pointer-events-none fixed inset-x-0 top-0 z-toast h-0.5 overflow-hidden"
      >
        <div
          class="h-full transition-[width] duration-200 ease-out"
          [class]="barClasses()"
          [style.width.%]="service.percent()"
        ></div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlProgressBarTop {
  readonly service = inject(OlProgressBarService);

  /** Màu thanh. Mặc định `brand` theo Figma `ol-progress` (#3283:24173). */
  readonly color = input<'brand' | 'success' | 'warning' | 'danger'>('brand');

  readonly barClasses = computed(() => {
    switch (this.color()) {
      case 'success':
        return 'bg-success';
      case 'warning':
        return 'bg-warning-surface';
      case 'danger':
        return 'bg-danger-surface';
      default:
        return 'bg-brand';
    }
  });
}
