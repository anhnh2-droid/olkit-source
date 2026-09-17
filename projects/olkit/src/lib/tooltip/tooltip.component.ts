import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';

/**
 * Internal Tooltip Component
 * Renders the actual tooltip content with theme and arrow support
 * Used internally by OlTooltipDirective
 */
/**
 * Tông màu tooltip. Khai ở ĐÂY và `OlTooltipDirective` dùng lại — hai nơi
 * cùng một union, tách thành hai kiểu riêng là để người dùng phải nhớ chúng
 * bằng nhau.
 */
export type OlTooltipTheme = 'dark' | 'light' | 'brand';

/** Hướng hiện tooltip so với phần tử đích. */
export type OlTooltipPosition = 'top' | 'bottom' | 'left' | 'right';

@Component({
  selector: 'ol-tooltip-internal',
  standalone: true,
  template: `
    <div
      [class]="tooltipClasses()"
      role="tooltip"
      [id]="tooltipId()"
      animate.enter="tooltip-fade-enter"
    >
      {{ content() }}
      @if (arrow()) {
        <div [class]="arrowClasses()" #arrowEl></div>
      }
    </div>
  `,
  styles: [
    `
      @import '../shared/styles/animations.css';
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlTooltip {
  /** Tooltip content text */
  readonly content = input.required<string>();

  /** Theme variant */
  readonly theme = input<OlTooltipTheme>('dark');

  /** Tooltip ID for ARIA */
  readonly tooltipId = input<string>('');

  /** Show arrow */
  readonly arrow = input<boolean>(true);

  /**
   * Computed tooltip classes based on theme
   */
  tooltipClasses = computed(() => {
    const baseClasses =
      'px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap z-tooltip max-w-xs';

    // Figma `ol-tooltip` chỉ định nghĩa nền tối; hai theme `light` và `brand`
    // là mở rộng NGOÀI Figma nên giữ bậc số cho tới khi thiết kế định nghĩa.
    const themeClasses = {
      dark: 'bg-dark text-white shadow-lg',
      light:
        'bg-white dark:bg-neutral-tertiary text-heading dark:text-gray-800 border border-default shadow-md',
      brand: 'bg-brand text-white shadow-lg',
    };

    return `${baseClasses} ${themeClasses[this.theme()]}`;
  });

  /**
   * Computed arrow classes based on theme
   */
  arrowClasses = computed(() => {
    const baseClasses = 'absolute w-2 h-2 rotate-45';

    const themeClasses = {
      dark: 'bg-dark',
      light: 'bg-white dark:bg-neutral-tertiary border border-default',
      brand: 'bg-brand',
    };

    return `${baseClasses} ${themeClasses[this.theme()]}`;
  });
}
