import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';

/**
 * OlSpinner - Loading spinner component
 *
 * Hiển thị loading indicator với nhiều variants và sizes
 *
 * @example
 * // Circle spinner (default)
 * <ol-spinner />
 *
 * // Dots spinner
 * <ol-spinner variant="dots" size="lg" color="brand" />
 *
 * // Pulse spinner
 * <ol-spinner variant="pulse" size="xl" color="success" />
 */
export type OlSpinnerVariant = 'circle' | 'dots' | 'pulse';
export type OlSpinnerSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl';
export type OlSpinnerColor = 'brand' | 'white' | 'success' | 'warning' | 'danger' | 'gray';

@Component({
  selector: 'ol-spinner',
  standalone: true,
  template: `
    <div
      [class]="spinnerClasses()"
      role="status"
      aria-live="polite"
      [attr.aria-label]="ariaLabel()"
    >
      @if (variant() === 'circle') {
        <svg
          class="animate-spin"
          [class]="sizeClasses()"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          ></circle>
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      } @else if (variant() === 'dots') {
        <div [class]="'flex items-center gap-1 ' + sizeClasses()">
          <div [class]="dotClasses() + ' animate-bounce'" style="animation-delay: 0ms;"></div>
          <div [class]="dotClasses() + ' animate-bounce'" style="animation-delay: 150ms;"></div>
          <div [class]="dotClasses() + ' animate-bounce'" style="animation-delay: 300ms;"></div>
        </div>
      } @else if (variant() === 'pulse') {
        <div [class]="pulseClasses() + ' animate-ping'"></div>
      }
      <span class="sr-only">Đang tải...</span>
    </div>
  `,
  styles: [
    `
      @keyframes ping {
        75%,
        100% {
          transform: scale(1.5);
          opacity: 0;
        }
      }
      .animate-ping {
        animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlSpinner {
  /**
   * Variant của spinner
   * - circle: Vòng tròn xoay với viền khuyết (default)
   * - dots: 3 chấm tròn nhấp nhô
   * - pulse: Hình tròn nhấp nháy scale
   */
  readonly variant = input<OlSpinnerVariant>('circle');

  /**
   * Kích thước spinner
   * - xs: 12px (w-3 h-3)
   * - sm: 16px (w-4 h-4)
   * - md: 24px (w-6 h-6) - default
   * - lg: 36px (w-9 h-9)
   * - xl: 48px (w-12 h-12)
   */
  readonly size = input<OlSpinnerSize>('base');

  /**
   * Màu sắc của spinner.
   *
   * Figma `ol-spinner` (#1149:83311) chỉ có hai trục `Size=[xs|small|base|
   * medium|large]` và `Track=[True|False]` — KHÔNG có trục màu nào. Vì vậy chỉ
   * `brand` bám Figma và dùng token; bốn màu trạng thái bên dưới là biến thể
   * ngoài Figma nên giữ nguyên bậc số cho tới khi thiết kế định nghĩa, cùng
   * cách xử lý đã áp cho `ol-speed-dial` và `ol-banner`.
   *
   * - brand: text-fg-brand (theo Figma)
   * - white: border-white
   * - success: border-emerald-600  (ngoài Figma)
   * - warning: border-yellow-500   (ngoài Figma)
   * - danger: text-fg-danger       (token — trùng rose-600 ở chế độ sáng)
   * - gray: border-gray-400        (ngoài Figma)
   */
  readonly color = input<OlSpinnerColor>('brand');

  /**
   * Aria label cho accessibility
   */
  readonly ariaLabel = input<string>('Đang tải');

  /**
   * Computed classes cho spinner container
   */
  spinnerClasses = computed(() => {
    const classes: string[] = ['inline-flex', 'items-center', 'justify-center'];

    // Color classes
    const colorValue = this.color();
    switch (colorValue) {
      case 'brand':
        classes.push('text-fg-brand');
        break;
      case 'white':
        classes.push('text-white');
        break;
      case 'success':
        classes.push('text-emerald-600');
        break;
      case 'warning':
        classes.push('text-yellow-500');
        break;
      case 'danger':
        /**
         * `text-fg-danger` thay `text-rose-600` (BUG-015 mục 3).
         *
         * Ở chế độ SÁNG hai màu trùng khít `rgb(236, 0, 63)` — đã đo, nên thay
         * không đổi giao diện hiện có. Ở chế độ TỐI chúng LỆCH: `rose-600`
         * đứng yên `rgb(236,0,63)` còn `fg-danger` sáng lên `rgb(255,32,86)`.
         * Tức đây không chỉ là dọn màu thô mà còn sửa một lỗi: spinner danger
         * trước đây không sáng lên trên nền tối.
         *
         * `success` và `warning` GIỮ NGUYÊN bậc số: đo được `emerald-600`
         * (0,153,102) vs `fg-success` (0,122,85) và `yellow-500` (255,176,0)
         * vs `fg-warning` (143,95,0) — lệch thật, thay là đổi giao diện.
         * `fg-warning` là màu CHỮ nâu sẫm, dùng cho nét vẽ sẽ tối khó thấy.
         * Cần Figma chốt sắc độ cho nét đồ hoạ trước khi đụng vào.
         */
        classes.push('text-fg-danger');
        break;
      case 'gray':
        classes.push('text-fg-disabled');
        break;
    }

    return classes.join(' ');
  });

  /**
   * Computed classes cho size
   */
  sizeClasses = computed(() => {
    const sizeValue = this.size();
    switch (sizeValue) {
      case 'xs':
        return 'w-3 h-3';
      case 'sm':
        return 'w-4 h-4';
      case 'base':
        return 'w-6 h-6';
      case 'lg':
        return 'w-9 h-9';
      case 'xl':
        return 'w-12 h-12';
      default:
        return 'w-6 h-6';
    }
  });

  /**
   * Computed classes cho dots
   */
  dotClasses = computed(() => {
    const classes: string[] = ['rounded-full', 'bg-current'];
    const sizeValue = this.size();

    switch (sizeValue) {
      case 'xs':
        classes.push('w-1 h-1');
        break;
      case 'sm':
        classes.push('w-1.5 h-1.5');
        break;
      case 'base':
        classes.push('w-2 h-2');
        break;
      case 'lg':
        classes.push('w-3 h-3');
        break;
      case 'xl':
        classes.push('w-4 h-4');
        break;
    }

    return classes.join(' ');
  });

  /**
   * Computed classes cho pulse
   */
  pulseClasses = computed(() => {
    const classes: string[] = ['rounded-full', 'bg-current', 'opacity-75'];
    const sizeValue = this.size();

    switch (sizeValue) {
      case 'xs':
        classes.push('w-3 h-3');
        break;
      case 'sm':
        classes.push('w-4 h-4');
        break;
      case 'base':
        classes.push('w-6 h-6');
        break;
      case 'lg':
        classes.push('w-9 h-9');
        break;
      case 'xl':
        classes.push('w-12 h-12');
        break;
    }

    return classes.join(' ');
  });
}
