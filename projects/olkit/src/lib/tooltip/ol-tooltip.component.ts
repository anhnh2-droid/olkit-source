import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
} from '@angular/core';

/**
 * Internal Tooltip Component
 * Renders the actual tooltip content with theme and arrow support
 * Used internally by OlTooltipDirective
 */
@Component({
  selector: 'ol-tooltip-internal',
  standalone: true,
  template: `
    <div
      [class]="tooltipClasses()"
      role="tooltip"
      [id]="tooltipId()"
      animate.enter="tooltip-fade-enter">
      {{ content() }}
      @if (arrow()) {
        <div [class]="arrowClasses()" #arrowEl></div>
      }
    </div>
  `,
  styles: [`
    @import '../shared/styles/animations.css';
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlTooltipComponent {
  /** Tooltip content text */
  content = input.required<string>();

  /** Theme variant */
  theme = input<'dark' | 'light' | 'brand'>('dark');

  /** Tooltip ID for ARIA */
  tooltipId = input<string>('');

  /** Show arrow */
  arrow = input<boolean>(true);

  /**
   * Computed tooltip classes based on theme
   */
  tooltipClasses = computed(() => {
    const baseClasses =
      'px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap z-tooltip max-w-xs';

    const themeClasses = {
      dark: 'bg-gray-900 dark:bg-gray-950 text-white shadow-lg',
      light:
        'bg-white dark:bg-gray-100 text-gray-900 dark:text-gray-800 border border-gray-200 shadow-md',
      brand: 'bg-brand-700 text-white shadow-lg',
    };

    return `${baseClasses} ${themeClasses[this.theme()]}`;
  });

  /**
   * Computed arrow classes based on theme
   */
  arrowClasses = computed(() => {
    const baseClasses = 'absolute w-2 h-2 rotate-45';

    const themeClasses = {
      dark: 'bg-gray-900 dark:bg-gray-950',
      light: 'bg-white dark:bg-gray-100 border border-gray-200',
      brand: 'bg-brand-700',
    };

    return `${baseClasses} ${themeClasses[this.theme()]}`;
  });
}
