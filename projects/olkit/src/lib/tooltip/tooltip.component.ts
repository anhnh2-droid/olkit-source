import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';
export type TooltipTrigger = 'hover' | 'click';
export type TooltipTheme = 'dark' | 'light';

@Component({
  selector: 'ol-tooltip',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tooltip.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'relative inline-block',
  },
})
export class TooltipComponent {
  readonly content = input<string>('');
  readonly placement = input<TooltipPlacement>('top');
  readonly trigger = input<TooltipTrigger>('hover');
  readonly theme = input<TooltipTheme>('dark');

  readonly isVisible = signal<boolean>(false);

  readonly opened = output<void>();
  readonly closed = output<void>();

  readonly tooltipPositionClasses = computed(() => {
    switch (this.placement()) {
      case 'bottom':
        return 'top-full left-1/2 -translate-x-1/2 mt-2';
      case 'left':
        return 'right-full top-1/2 -translate-y-1/2 me-2';
      case 'right':
        return 'left-full top-1/2 -translate-y-1/2 ms-2';
      case 'top':
      default:
        return 'bottom-full left-1/2 -translate-x-1/2 mb-2';
    }
  });

  readonly tooltipThemeClasses = computed(() => {
    if (this.theme() === 'light') {
      return 'bg-white text-slate-900 border border-slate-200 shadow-lg dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700';
    }
    return 'bg-slate-900 text-white shadow-md dark:bg-slate-700';
  });

  onMouseEnter(): void {
    if (this.trigger() === 'hover') {
      this.show();
    }
  }

  onMouseLeave(): void {
    if (this.trigger() === 'hover') {
      this.hide();
    }
  }

  onClick(): void {
    if (this.trigger() === 'click') {
      this.toggle();
    }
  }

  show(): void {
    if (!this.isVisible()) {
      this.isVisible.set(true);
      this.opened.emit();
    }
  }

  hide(): void {
    if (this.isVisible()) {
      this.isVisible.set(false);
      this.closed.emit();
    }
  }

  toggle(): void {
    if (this.isVisible()) {
      this.hide();
    } else {
      this.show();
    }
  }
}
