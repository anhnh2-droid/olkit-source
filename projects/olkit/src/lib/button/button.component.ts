import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ButtonColor =
  | 'default'
  | 'brand'
  | 'primary'
  | 'alternative'
  | 'secondary'
  | 'tertiary'
  | 'ghost'
  | 'success'
  | 'green'
  | 'danger'
  | 'red'
  | 'warning'
  | 'yellow'
  | 'purple'
  | 'dark'
  | 'light';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'ol-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './button.component.html',
  // Icon đến qua ng-content nên mang encapsulation của component cha; ::ng-deep
  // là cách duy nhất để button ép size icon con. Selector luôn bắt đầu bằng
  // .ol-btn-ico-* nên chỉ ảnh hưởng bên trong chính button này.
  styles: [
    `
      .ol-btn-ico-14 ::ng-deep ol-icon,
      .ol-btn-ico-14 ::ng-deep ol-icon > span {
        width: 14px !important;
        height: 14px !important;
      }
      .ol-btn-ico-16 ::ng-deep ol-icon,
      .ol-btn-ico-16 ::ng-deep ol-icon > span {
        width: 16px !important;
        height: 16px !important;
      }
      .ol-btn-ico-20 ::ng-deep ol-icon,
      .ol-btn-ico-20 ::ng-deep ol-icon > span {
        width: 20px !important;
        height: 20px !important;
      }
      /* Loading: spinner đứng thay icon, nên mọi icon từ ng-content bị ẩn.
         Vẫn giữ chữ để người dùng biết nút đang làm gì. */
      .ol-btn-loading ::ng-deep ol-icon,
      .ol-btn-loading ::ng-deep > svg:not(.animate-spin),
      .ol-btn-loading ::ng-deep > img {
        display: none !important;
      }
      /* Icon dán thẳng bằng svg/img thay vì ol-icon cũng theo cùng kích thước. */
      .ol-btn-ico-14 ::ng-deep > svg:not(.animate-spin),
      .ol-btn-ico-14 ::ng-deep > img {
        width: 14px;
        height: 14px;
      }
      .ol-btn-ico-16 ::ng-deep > svg:not(.animate-spin),
      .ol-btn-ico-16 ::ng-deep > img {
        width: 16px;
        height: 16px;
      }
      .ol-btn-ico-20 ::ng-deep > svg:not(.animate-spin),
      .ol-btn-ico-20 ::ng-deep > img {
        width: 20px;
        height: 20px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex shrink-0',
  },
})
export class ButtonComponent {
  readonly color = input<ButtonColor>('brand');
  readonly size = input<ButtonSize>('md');
  readonly pill = input<boolean>(false);
  readonly outline = input<boolean>(false);
  readonly iconOnly = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly type = input<'button' | 'submit' | 'reset'>('button');

  readonly btnClick = output<MouseEvent>();

  /**
   * Kích thước icon (px) theo bảng Figma ol-button.
   * Có chữ:  xs 14 · sm/md/lg 16 · xl 20
   * Chỉ icon: xs/sm 14-16 · md/lg/xl 20
   */
  readonly iconPx = computed<14 | 16 | 20>(() => {
    const s = this.size();
    if (this.iconOnly()) {
      if (s === 'xs') return 14;
      if (s === 'sm') return 16;
      return 20;
    }
    if (s === 'xs') return 14;
    if (s === 'xl') return 20;
    return 16;
  });

  readonly buttonClasses = computed(() => {
    const c = this.color();
    const s = this.size();
    const isPill = this.pill();
    const isOutline = this.outline();
    const isIconOnly = this.iconOnly();
    const isDisabled = this.disabled() || this.loading();

    const classes: string[] = [
      'inline-flex',
      'items-center',
      'justify-center',
      'gap-1.5',
      'font-medium',
      'text-center',
      'whitespace-nowrap',
      'shrink-0',
      'leading-none',
      'focus:outline-hidden',
      'focus:ring-2',
      'select-none',
      'shadow-xs',
      'cursor-pointer',
      'border',
    ];

    // Corner radius (Figma standard 12px = rounded-md, Pill = rounded-full)
    if (isPill) {
      classes.push('rounded-full');
    } else {
      classes.push('rounded-md');
    }

    // Sizes (Matching Figma Dimensions: xs=32px, sm=36px, md=40px, lg=48px, xl=52px)
    if (isIconOnly) {
      switch (s) {
        case 'xs':
          classes.push('w-8', 'h-8', 'p-1.5', 'text-xs');
          break;
        case 'sm':
          classes.push('w-9', 'h-9', 'p-2', 'text-sm');
          break;
        case 'lg':
          classes.push('w-12', 'h-12', 'p-3', 'text-base');
          break;
        case 'xl':
          classes.push('w-13', 'h-13', 'p-3.5', 'text-base');
          break;
        case 'md':
        default:
          classes.push('w-10', 'h-10', 'p-2', 'text-sm');
          break;
      }
    } else {
      switch (s) {
        case 'xs':
          classes.push('px-3.5', 'py-1.5', 'text-xs', 'h-8');
          break;
        case 'sm':
          classes.push('px-4', 'py-2', 'text-sm', 'h-9');
          break;
        case 'lg':
          classes.push('px-6', 'py-3', 'text-base', 'h-12');
          break;
        case 'xl':
          classes.push('px-6.5', 'py-3.5', 'text-base', 'h-13');
          break;
        case 'md':
        default:
          classes.push('px-4.5', 'py-2.5', 'text-sm', 'h-10');
          break;
      }
    }

    // Kích thước icon con theo Figma. Icon vào qua ng-content nên không đặt
    // trực tiếp được; gắn class đánh dấu, isolation.css áp size cho ol-icon con.
    classes.push(`ol-btn-ico-${this.iconPx()}`);

    // Khi loading, spinner đứng thay icon: ẩn icon đến qua ng-content.
    if (this.loading()) {
      classes.push('ol-btn-loading');
    }

    // Disabled state (Figma exact match: #F3F4F6 bg, #99A1AF text)
    if (isDisabled) {
      classes.push(
        'bg-gray-100',
        'text-gray-400',
        'border-transparent',
        'shadow-none',
        'cursor-not-allowed',
        'pointer-events-none',
        'dark:bg-gray-800',
        'dark:text-gray-500',
      );
      return classes.join(' ');
    }

    // Colors & Outline Modes (Matching Figma Ôn Luyện Design System)
    if (isOutline) {
      switch (c) {
        case 'green':
        case 'success':
          classes.push(
            'text-green-700',
            'border',
            'border-green-700',
            'hover:bg-green-700',
            'hover:text-white',
            'active:bg-green-800',
            'focus:ring-success-subtle',
            'dark:border-emerald-500',
            'dark:text-emerald-400',
            'dark:hover:bg-emerald-600',
            'dark:hover:text-white',
          );
          break;
        case 'red':
        case 'danger':
          classes.push(
            'text-red-700',
            'border',
            'border-red-700',
            'hover:bg-red-700',
            'hover:text-white',
            'active:bg-red-800',
            'focus:ring-danger-subtle',
            'dark:border-rose-500',
            'dark:text-rose-400',
            'dark:hover:bg-rose-600',
            'dark:hover:text-white',
          );
          break;
        case 'yellow':
        case 'warning':
          classes.push(
            'text-orange-500',
            'border',
            'border-orange-500',
            'hover:bg-orange-500',
            'hover:text-white',
            'active:bg-orange-600',
            'focus:ring-warning-subtle',
            'dark:border-orange-500',
            'dark:text-orange-400',
            'dark:hover:bg-orange-600',
            'dark:hover:text-white',
          );
          break;
        case 'purple':
          classes.push(
            'text-purple-700',
            'border',
            'border-purple-600',
            'hover:bg-purple-600',
            'hover:text-white',
            'focus:ring-purple-300',
            'dark:border-purple-400',
            'dark:text-purple-400',
            'dark:hover:bg-purple-600',
            'dark:hover:text-white',
          );
          break;
        case 'dark':
          classes.push(
            'text-gray-800',
            'border',
            'border-gray-800',
            'hover:bg-gray-800',
            'hover:text-white',
            'focus:ring-gray-400',
            'dark:border-gray-600',
            'dark:text-gray-200',
            'dark:hover:bg-gray-700',
            'dark:hover:text-white',
          );
          break;
        case 'alternative':
        case 'secondary':
        case 'light':
          classes.push(
            'text-heading',
            'bg-white',
            'border',
            'border-default',
            'hover:bg-neutral-secondary',
            'active:bg-neutral-tertiary',
            'focus:ring-brand-100',
            'dark:bg-gray-900',
            'dark:border-gray-700',
            'dark:text-gray-200',
            'dark:hover:bg-gray-800',
          );
          break;
        case 'brand':
        case 'primary':
        case 'default':
        default:
          classes.push(
            'text-brand-700',
            'border',
            'border-brand-700',
            'hover:bg-brand-700',
            'hover:text-white',
            'active:bg-brand-800',
            'focus:ring-brand-200',
            'dark:border-brand-400',
            'dark:text-brand-400',
            'dark:hover:bg-brand-700',
            'dark:hover:text-white',
          );
          break;
      }
    } else {
      // Solid variants
      switch (c) {
        case 'ghost':
          // Figma Ghost: nền trong suốt, chữ text-heading, hover bg-secondary
          // #F9FAFB (code cũ dùng gray-100 #F3F4F6 — đậm hơn một bậc).
          classes.push(
            'text-heading',
            'bg-transparent',
            'border-transparent',
            'shadow-none',
            'hover:bg-neutral-secondary',
            'active:bg-neutral-tertiary',
            'focus:ring-border-light',
            'dark:text-gray-200',
            'dark:hover:bg-gray-800',
          );
          break;
        case 'secondary':
        case 'alternative':
          // Figma Secondary: nền bg-secondary #F9FAFB, hover #F3F4F6, chữ
          // text-body #4A5565. Khác Tertiary ở nền (trắng) — trước đây code
          // gộp chung nên Secondary bị hiển thị nền trắng.
          classes.push(
            'text-body',
            'bg-neutral-secondary',
            'border',
            'border-default',
            'hover:bg-neutral-tertiary',
            'hover:text-heading',
            'active:bg-neutral-tertiary',
            'focus:ring-brand-100',
            'dark:bg-gray-800',
            'dark:text-gray-200',
            'dark:border-gray-700',
            'dark:hover:bg-gray-700',
          );
          break;
        case 'tertiary':
          // Figma Tertiary: nền trắng, hover bg-secondary #F9FAFB.
          classes.push(
            'text-body',
            'bg-white',
            'border',
            'border-default',
            'hover:bg-neutral-secondary',
            'hover:text-heading',
            'active:bg-neutral-tertiary',
            'focus:ring-brand-100',
            'dark:bg-gray-900',
            'dark:text-gray-200',
            'dark:border-gray-700',
            'dark:hover:bg-gray-800',
          );
          break;
        case 'light':
          classes.push(
            'text-gray-900',
            'bg-gray-100',
            'border-transparent',
            'hover:bg-gray-200',
            'active:bg-gray-300',
            'focus:ring-border-light',
            'dark:bg-gray-800',
            'dark:text-white',
            'dark:hover:bg-gray-700',
          );
          break;
        case 'dark':
          classes.push(
            'text-white',
            'bg-gray-800',
            'border-transparent',
            'hover:bg-gray-900',
            'active:bg-gray-950',
            'focus:ring-border',
            'dark:bg-gray-800',
            'dark:hover:bg-gray-700',
          );
          break;
        case 'green':
        case 'success':
          // Figma Green: #007A55 (700), hover #006045 (800), active 900
          // (truoc day active hardcode #004D37 — khong co trong thang mau)
          classes.push(
            'text-white',
            'bg-green-700',
            'border-transparent',
            'hover:bg-green-800',
            'active:bg-green-900',
            'focus:ring-success-subtle',
            'dark:bg-emerald-600',
            'dark:hover:bg-emerald-700',
          );
          break;
        case 'red':
        case 'danger':
          // Figma Crimson Red: #C70036 (700), hover #A50036 (800), active 900
          // (truoc day active hardcode #85002C — khong co trong thang mau)
          classes.push(
            'text-white',
            'bg-red-700',
            'border-transparent',
            'hover:bg-red-800',
            'active:bg-red-900',
            'focus:ring-danger-subtle',
            'dark:bg-rose-600',
            'dark:hover:bg-rose-700',
          );
          break;
        case 'yellow':
        case 'warning':
          // Figma ol-button Warning: nền orange/700 #B43403, hover orange/800
          // #8A2C0D. Trước đây code lấy bậc 500/600 nên ra cam sáng hơn hẳn
          // thiết kế (#FF5A1F) và chữ trắng không đủ tương phản.
          classes.push(
            'text-white',
            'bg-orange-700',
            'border-transparent',
            'hover:bg-orange-800',
            'active:bg-orange-900',
            'focus:ring-warning-subtle',
            'dark:bg-orange-700',
            'dark:hover:bg-orange-800',
          );
          break;
        case 'purple':
          classes.push(
            'text-white',
            'bg-purple-600',
            'border-transparent',
            'hover:bg-purple-700',
            'active:bg-purple-800',
            'focus:ring-purple-300',
            'dark:bg-purple-600',
            'dark:hover:bg-purple-700',
          );
          break;
        case 'brand':
        case 'primary':
        case 'default':
        default:
          // Figma Brand Primary (Onluyen - Prime / Brand 700: #2B4182, hover 800: #203165, active 900: #152147)
          classes.push(
            'text-white',
            'bg-brand-700',
            'border-transparent',
            'hover:bg-brand-800',
            'active:bg-brand-900',
            'focus:ring-brand-200',
            'dark:bg-brand-700',
            'dark:hover:bg-brand-800',
          );
          break;
      }
    }

    return classes.join(' ');
  });

  handleClick(event: MouseEvent): void {
    if (!this.disabled() && !this.loading()) {
      this.btnClick.emit(event);
    }
  }
}
