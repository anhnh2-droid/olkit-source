import { Component, ChangeDetectionStrategy, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '../icon/icon.component';
import { OlTooltipDirective } from '../tooltip/tooltip.directive';
import { SpeedDialType } from './speed-dial.interface';

export type OlSpeedDialTooltipPosition = 'top' | 'bottom' | 'left' | 'right';

@Component({
  selector: 'ol-speed-dial-item',
  standalone: true,
  imports: [CommonModule, OlIcon, OlTooltipDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (type() === 'menu') {
      <button
        type="button"
        [disabled]="disabled()"
        (click)="handleClick($event)"
        class="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-body rounded-lg hover:bg-neutral-tertiary transition-colors focus:outline-none focus:ring-2 focus:ring-brand-subtle disabled:opacity-50 disabled:cursor-not-allowed text-left"
        [class]="customClass()"
      >
        @if (icon()) {
          <ol-icon [name]="icon()!" size="sm" class="shrink-0 text-body-subtle"></ol-icon>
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
        class="flex items-center justify-center w-12 h-12 bg-neutral-primary text-body border border-default shadow-sm hover:bg-neutral-tertiary hover:text-fg-brand focus:outline-none focus:ring-2 focus:ring-brand-subtle transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed group relative"
        [class.rounded-md]="type() === 'default'"
        [class.rounded-full]="type() === 'rounded'"
        [class]="customClass()"
        [attr.aria-label]="label()"
      >
        @if (icon()) {
          <ol-icon
            [name]="icon()!"
            size="base"
            class="transition-transform group-hover:scale-110"
          ></ol-icon>
        } @else {
          <ng-content />
        }
      </button>
    }
  `,
})
export class OlSpeedDialItem {
  readonly label = input.required<string>();
  readonly icon = input<string>();
  readonly tooltip = input<string>();
  readonly tooltipPosition = input<OlSpeedDialTooltipPosition>('left');
  readonly disabled = input<boolean>(false);
  readonly type = input<SpeedDialType>('default');
  readonly customClass = input<string>('', { alias: 'class' });

  readonly onClick = output<MouseEvent>();

  handleClick(event: MouseEvent): void {
    if (!this.disabled()) {
      this.onClick.emit(event);
    }
  }
}
