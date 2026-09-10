import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { OlTooltipDirective } from '../tooltip/ol-tooltip.directive';
import { SpeedDialType } from './ol-speed-dial.interface';

@Component({
  selector: 'ol-speed-dial-item',
  standalone: true,
  imports: [CommonModule, IconComponent, OlTooltipDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (type() === 'menu') {
      <button
        type="button"
        [disabled]="disabled()"
        (click)="handleClick($event)"
        class="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700/70 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-50 disabled:cursor-not-allowed text-left"
        [class]="customClass()"
      >
        @if (icon()) {
          <ol-icon [name]="icon()!" size="sm" class="shrink-0 text-gray-500 dark:text-gray-400"></ol-icon>
        }
        <span class="truncate flex-1">{{ label() }}</span>
      </button>
    } @else {
      <button
        type="button"
        [disabled]="disabled()"
        (click)="handleClick($event)"
        [olTooltip]="tooltip() || label()"
        [tooltipPosition]="tooltipPosition()"
        class="flex items-center justify-center w-12 h-12 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-slate-700 shadow-sm hover:bg-gray-50 dark:hover:bg-slate-700 hover:text-brand-600 dark:hover:text-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed group relative"
        [class.rounded-xl]="type() === 'default'"
        [class.rounded-full]="type() === 'rounded'"
        [class]="customClass()"
        [attr.aria-label]="label()"
      >
        @if (icon()) {
          <ol-icon [name]="icon()!" size="md" class="transition-transform group-hover:scale-110"></ol-icon>
        } @else {
          <ng-content />
        }
      </button>
    }
  `,
})
export class OlSpeedDialItemComponent {
  label = input.required<string>();
  icon = input<string>();
  tooltip = input<string>();
  tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('left');
  disabled = input<boolean>(false);
  type = input<SpeedDialType>('default');
  customClass = input<string>('', { alias: 'class' });

  onClick = output<MouseEvent>();

  handleClick(event: MouseEvent): void {
    if (!this.disabled()) {
      this.onClick.emit(event);
    }
  }
}
