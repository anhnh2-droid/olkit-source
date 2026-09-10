import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate, state } from '@angular/animations';
import { IconComponent } from '../icon/icon.component';
import { OlTooltipDirective } from '../tooltip/ol-tooltip.directive';
import {
  SpeedDialAction,
  SpeedDialColor,
  SpeedDialDirection,
  SpeedDialTrigger,
  SpeedDialType,
} from './ol-speed-dial.interface';

const TRIGGER_COLOR_CLASSES: Record<SpeedDialColor, string> = {
  brand:
    'bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 focus:ring-brand-300 dark:bg-brand-500 dark:hover:bg-brand-600 dark:focus:ring-brand-800',
  neutral:
    'bg-gray-800 text-white hover:bg-gray-900 active:bg-black focus:ring-gray-300 dark:bg-slate-700 dark:hover:bg-slate-600 dark:focus:ring-slate-800',
  success:
    'bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800 focus:ring-emerald-300 dark:bg-emerald-500 dark:hover:bg-emerald-600 dark:focus:ring-emerald-800',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 focus:ring-rose-300 dark:bg-rose-500 dark:hover:bg-rose-600 dark:focus:ring-rose-800',
  warning:
    'bg-amber-600 text-white hover:bg-amber-700 active:bg-amber-800 focus:ring-amber-300 dark:bg-amber-500 dark:hover:bg-amber-600 dark:focus:ring-amber-800',
};

@Component({
  selector: 'ol-speed-dial',
  standalone: true,
  imports: [CommonModule, IconComponent, OlTooltipDirective],
  templateUrl: './speed-dial.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('menuAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.85)' }),
        animate('150ms cubic-bezier(0, 0, 0.2, 1)', style({ opacity: 1, transform: 'scale(1)' })),
      ]),
      transition(':leave', [
        animate('100ms cubic-bezier(0.4, 0, 1, 1)', style({ opacity: 0, transform: 'scale(0.85)' })),
      ]),
    ]),
  ],
})
export class OlSpeedDialComponent {
  private readonly elementRef = inject(ElementRef);

  // Inputs
  direction = input<SpeedDialDirection>('top');
  type = input<SpeedDialType>('default');
  trigger = input<SpeedDialTrigger>('click');
  color = input<SpeedDialColor>('brand');
  icon = input<string>('plus');
  ariaLabel = input<string>('Mở menu hành động');
  tooltip = input<string>();
  disabled = input<boolean>(false);
  backdrop = input<boolean>(false);
  closeOnClickOutside = input<boolean>(true);
  closeOnEscape = input<boolean>(true);
  actions = input<SpeedDialAction[]>([]);
  customClass = input<string>('', { alias: 'class' });

  // Two-way binding for isOpen state
  isOpen = model<boolean>(false);

  // Outputs
  onOpen = output<void>();
  onClose = output<void>();
  actionClick = output<SpeedDialAction>();

  private hoverTimeout?: ReturnType<typeof setTimeout>;

  // Computed classes
  containerClasses = computed(() => {
    return `relative inline-flex items-center justify-center w-12 h-12 z-50 ${this.customClass()}`;
  });

  itemsContainerClasses = computed(() => {
    const dir = this.direction();
    const t = this.type();

    let positionClasses = '';
    let layoutClasses = '';
    let originClass = '';

    if (t === 'menu') {
      switch (dir) {
        case 'top':
          positionClasses = 'absolute bottom-full mb-2 left-1/2 -translate-x-1/2';
          originClass = 'origin-bottom';
          break;
        case 'bottom':
          positionClasses = 'absolute top-full mt-2 left-1/2 -translate-x-1/2';
          originClass = 'origin-top';
          break;
        case 'left':
          positionClasses = 'absolute right-full mr-2 top-1/2 -translate-y-1/2';
          originClass = 'origin-right';
          break;
        case 'right':
          positionClasses = 'absolute left-full ml-2 top-1/2 -translate-y-1/2';
          originClass = 'origin-left';
          break;
      }
      return `${positionClasses} ${originClass} p-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl shadow-xl flex flex-col gap-1 min-w-[150px] z-50 pointer-events-auto`;
    }

    switch (dir) {
      case 'top':
        positionClasses = 'absolute bottom-full mb-3 left-1/2 -translate-x-1/2';
        layoutClasses = 'flex flex-col-reverse items-center gap-2.5';
        originClass = 'origin-bottom';
        break;
      case 'bottom':
        positionClasses = 'absolute top-full mt-3 left-1/2 -translate-x-1/2';
        layoutClasses = 'flex flex-col items-center gap-2.5';
        originClass = 'origin-top';
        break;
      case 'left':
        positionClasses = 'absolute right-full mr-3 top-1/2 -translate-y-1/2';
        layoutClasses = 'flex flex-row-reverse items-center gap-2.5';
        originClass = 'origin-right';
        break;
      case 'right':
        positionClasses = 'absolute left-full ml-3 top-1/2 -translate-y-1/2';
        layoutClasses = 'flex flex-row items-center gap-2.5';
        originClass = 'origin-left';
        break;
    }

    return `${positionClasses} ${layoutClasses} ${originClass} z-50 pointer-events-auto`;
  });

  triggerButtonClasses = computed(() => {
    const colorClasses = TRIGGER_COLOR_CLASSES[this.color()] || TRIGGER_COLOR_CLASSES.brand;
    const roundedClass = this.type() === 'rounded' ? 'rounded-full' : 'rounded-xl';

    return `flex items-center justify-center w-12 h-12 shadow-md focus:outline-none focus:ring-4 transition-all duration-200 z-10 disabled:opacity-50 disabled:cursor-not-allowed ${roundedClass} ${colorClasses}`;
  });

  tooltipPositionForItems = computed(() => {
    const dir = this.direction();
    switch (dir) {
      case 'top':
      case 'bottom':
        return 'left';
      case 'left':
        return 'top';
      case 'right':
        return 'top';
    }
  });

  // Methods
  toggle(): void {
    if (this.disabled()) return;

    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  open(): void {
    if (this.disabled() || this.isOpen()) return;
    this.isOpen.set(true);
    this.onOpen.emit();
  }

  close(): void {
    if (this.hoverTimeout) {
      clearTimeout(this.hoverTimeout);
      this.hoverTimeout = undefined;
    }
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.onClose.emit();
  }

  handleAction(action: SpeedDialAction, event: MouseEvent): void {
    if (action.disabled) return;

    event.stopPropagation();
    if (action.onClick) {
      action.onClick();
    }
    this.actionClick.emit(action);
    this.close();
  }

  // Hover trigger handlers with smooth debounce to avoid flickering across gaps
  onMouseEnter(): void {
    if (this.hoverTimeout) {
      clearTimeout(this.hoverTimeout);
      this.hoverTimeout = undefined;
    }
    if (this.trigger() === 'hover') {
      this.open();
    }
  }

  onMouseLeave(): void {
    if (this.trigger() === 'hover') {
      this.hoverTimeout = setTimeout(() => {
        this.close();
      }, 150);
    }
  }

  onBackdropMouseEnter(): void {
    if (this.trigger() === 'hover') {
      this.onMouseLeave();
    }
  }

  // Host Listeners
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (
      this.closeOnClickOutside() &&
      this.isOpen() &&
      !this.elementRef.nativeElement.contains(event.target)
    ) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.closeOnEscape() && this.isOpen()) {
      this.close();
    }
  }
}
