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
import { trigger, transition, style, animate } from '@angular/animations';
import { IconComponent } from '../icon/icon.component';

export type BannerVariant = 'brand' | 'gradient' | 'warning' | 'dark' | 'subtle';
export type BannerPosition = 'top-fixed' | 'top-sticky' | 'inline' | 'bottom-floating';

const VARIANT_CLASSES: Record<BannerVariant, string> = {
  brand: 'bg-brand-700 text-white dark:bg-brand-800',
  gradient: 'bg-gradient-to-r from-brand-600 to-purple-600 text-white',
  warning: 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-100 dark:border-amber-900',
  dark: 'bg-slate-900 text-white dark:bg-slate-950',
  subtle: 'bg-gray-50 text-gray-900 border-gray-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700',
};

const POSITION_CLASSES: Record<BannerPosition, string> = {
  'top-fixed': 'fixed top-0 left-0 right-0 z-50',
  'top-sticky': 'sticky top-0 z-40',
  'inline': 'relative',
  'bottom-floating': 'fixed bottom-4 left-4 right-4 z-50 rounded-xl shadow-lg max-w-screen-xl mx-auto',
};

const BADGE_CLASSES: Record<BannerVariant, string> = {
  brand: 'bg-white/20 text-white',
  gradient: 'bg-white/20 text-white',
  warning: 'bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-100',
  dark: 'bg-white/10 text-white',
  subtle: 'bg-gray-200 text-gray-900 dark:bg-slate-700 dark:text-slate-100',
};

const slideDown = trigger('slideDown', [
  transition(':enter', [
    style({ transform: 'translateY(-100%)', opacity: 0 }),
    animate('300ms cubic-bezier(0.4, 0, 0.2, 1)', style({ transform: 'translateY(0)', opacity: 1 })),
  ]),
  transition(':leave', [
    animate('300ms cubic-bezier(0.4, 0, 0.6, 1)', style({ transform: 'translateY(-100%)', opacity: 0 })),
  ]),
]);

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
 *   icon="bullhorn">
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
  imports: [CommonModule, IconComponent],
  templateUrl: './ol-banner.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [slideDown],
})
export class OlBannerComponent implements OnInit {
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
      return 'text-amber-600 hover:bg-amber-100 dark:text-amber-200 dark:hover:bg-amber-900/40';
    }

    if (variant === 'subtle') {
      return 'text-gray-500 hover:bg-gray-200 dark:text-slate-400 dark:hover:bg-slate-700';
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
