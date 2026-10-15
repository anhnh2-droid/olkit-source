import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';

export type BannerVariant = 'brand' | 'gradient' | 'warning' | 'dark' | 'subtle';
export type BannerPosition = 'top-fixed' | 'top-sticky' | 'inline' | 'bottom-floating';

/**
 * Figma `ol-banner` (#1146:21254) KHÔNG có trục màu — Type chỉ là bố cục
 * (Default / Logo + Button / Newsletter / Icon & link / Heading & description).
 * Nền Figma bind là `bg-brand` và `bg-neutral-tertiary`; nên chỉ `brand` và
 * `subtle` dùng token, còn `warning`/`dark`/`gradient` là biến thể ngoài Figma
 * nên giữ bậc số cho tới khi thiết kế định nghĩa.
 */
const VARIANT_CLASSES: Record<BannerVariant, string> = {
  brand: 'bg-brand text-white',
  gradient: 'bg-gradient-to-r from-brand-600 to-purple-600 text-white',
  warning: 'bg-warning-soft text-fg-warning border-warning-subtle',
  // #030712 ở dark = `bg-neutral-primary`. `bg-gray-900` (#101828) giữ vì
  // không token nền nào khớp hex đó — `bg-dark-strong` đo ra #000000.
  dark: 'bg-gray-900 text-white dark:bg-neutral-primary',
  subtle: 'bg-neutral-tertiary text-heading border-default-medium',
};

const POSITION_CLASSES: Record<BannerPosition, string> = {
  'top-fixed': 'fixed top-0 left-0 right-0 z-sticky',
  'top-sticky': 'sticky top-0 z-sticky',
  inline: 'relative',
  'bottom-floating':
    'fixed bottom-4 left-4 right-4 z-toast rounded-md shadow-lg max-w-screen-xl mx-auto',
};

/**
 * `brand` và `gradient` dùng nền ĐEN mờ, không phải trắng mờ.
 *
 * Chip `bg-white/20` làm SÁNG nền lên 20%, nên chữ trắng tụt xuống **3,56**
 * ở hai chỗ — dưới chuẩn 4,5:
 *
 *   gradient   điểm SÁNG NHẤT của dải là `rgb(81,104,172)`
 *   brand      nền `bg-brand` ở CHẾ ĐỘ TỐI lật thành `rgb(81,104,172)`
 *              (sáng là `rgb(43,65,130)` nên chế độ sáng vẫn đạt 5,52)
 *
 * Hai đường khác nhau nhưng ra đúng cùng một màu nền, và cả hai đều chỉ lộ
 * ra khi đo — chế độ sáng của `brand` vẫn đúng nên không ai thấy.
 *
 * Đo trên nền đó: `white/20` 3,56 · `white/10` 4,35 · bỏ chip 5,35 ·
 * **`black/20` 7,42**. Nền đen mờ vừa đạt vừa giữ cảm giác chip nổi.
 *
 * `dark` giữ `white/10` — nền của nó vốn tối nên chip sáng mờ là đúng
 * (đo: 13,32).
 */
const BADGE_CLASSES: Record<BannerVariant, string> = {
  brand: 'bg-black/20 text-white',
  gradient: 'bg-black/20 text-white',
  warning: 'bg-warning-medium text-fg-warning-strong',
  dark: 'bg-white/10 text-white',
  subtle: 'bg-neutral-quaternary text-heading',
};

/**
 * Banner Component - Full-width announcement component
 *
 * @example
 * ```html
 * <ol-banner>
 *   Ôn Luyện ra mắt kho học liệu số mới cho giáo viên
 * </ol-banner>
 *
 * <ol-banner
 *   variant="gradient"
 *   [showBadge]="true"
 *   badgeText="Mới"
 *   icon="notification-unread">
 *   Tính năng AI chấm bài tự động đã có mặt!
 * </ol-banner>
 *
 * <ol-banner
 *   variant="warning"
 *   position="bottom-floating"
 *   storageKey="maintenance-2024-09"
 *   (onDismiss)="handleDismiss()">
 *   <span>Hệ thống sẽ bảo trì vào 20:00 tối nay</span>
 *   <button bannerCta class="btn btn-sm btn-warning">
 *     Gia hạn ngay
 *   </button>
 * </ol-banner>
 * ```
 */
@Component({
  selector: 'ol-banner',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './banner.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      'close': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/></svg>',
    }),
  ],
  styles: [
    `
      @import '../shared/styles/animations.css';
    `,
  ],
})
export class OlBanner implements OnInit {
  // Inputs
  readonly variant = input<BannerVariant>('brand');
  readonly position = input<BannerPosition>('top-sticky');
  readonly storageKey = input<string>('');
  readonly dismissible = input<boolean>(true);
  readonly showBadge = input<boolean>(false);
  readonly badgeText = input<string>('Mới');
  readonly icon = input<string>('');

  // Outputs
  readonly onDismiss = output<void>();

  // State
  readonly visible = signal(true);

  // Computed
  readonly bannerClasses = computed(() => {
    const variantClass = VARIANT_CLASSES[this.variant()];
    const positionClass = POSITION_CLASSES[this.position()];
    const borderClass = ['warning', 'subtle'].includes(this.variant()) ? 'border-b' : '';

    return `${variantClass} ${positionClass} ${borderClass}`.trim();
  });

  readonly badgeClasses = computed(() => {
    const baseClasses = 'px-2 py-0.5 rounded-full text-xs font-semibold';
    const variantClass = BADGE_CLASSES[this.variant()];

    return `${baseClasses} ${variantClass}`;
  });

  readonly dismissButtonClasses = computed(() => {
    const variant = this.variant();

    if (variant === 'warning') {
      return 'text-fg-warning hover:bg-warning-medium';
    }

    if (variant === 'subtle') {
      return 'text-body hover:bg-neutral-quaternary';
    }

    // Default for brand, gradient, dark
    return 'text-white/70 hover:bg-white/10 hover:text-white';
  });

  ngOnInit(): void {
    // Check localStorage if storageKey provided
    const key = this.storageKey();
    if (key) {
      const dismissed = this.getStoredDismissState(key);
      if (dismissed) {
        this.visible.set(false);
      }
    }
  }

  dismiss(): void {
    this.visible.set(false);

    // Persist to localStorage
    const key = this.storageKey();
    if (key) {
      this.setStoredDismissState(key, true);
    }

    // Emit after animation
    setTimeout(() => {
      this.onDismiss.emit();
    }, 300);
  }

  private getStoredDismissState(key: string): boolean {
    try {
      const value = localStorage.getItem(`ol-banner-dismissed-${key}`);
      return value === 'true';
    } catch {
      return false;
    }
  }

  private setStoredDismissState(key: string, dismissed: boolean): void {
    try {
      localStorage.setItem(`ol-banner-dismissed-${key}`, String(dismissed));
    } catch {
      // Silent fail if localStorage is not available
    }
  }
}
