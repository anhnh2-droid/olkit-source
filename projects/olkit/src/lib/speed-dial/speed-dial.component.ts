import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '@edmicro/olkit-icons';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';
import { OlTooltipDirective } from '../tooltip/tooltip.directive';
import {
  SpeedDialAction,
  SpeedDialColor,
  SpeedDialDirection,
  SpeedDialTrigger,
  SpeedDialType,
} from './speed-dial.interface';

/**
 * Màu nút chính. Figma `ol-speed-dial-examples` (#1149:84847) KHÔNG có trục
 * màu — nút chính chỉ bind `bg-brand-strong`, và `bg-dark` cho biến thể tối.
 * Nên `brand` và `neutral` dùng token; `success`/`danger`/`warning` là biến
 * thể ngoài Figma nên giữ nguyên bậc số cho tới khi thiết kế định nghĩa.
 */
const TRIGGER_COLOR_CLASSES: Record<SpeedDialColor, string> = {
  brand: 'bg-brand-strong text-white hover:bg-brand active:bg-brand-strong focus:ring-brand-subtle',
  neutral: 'bg-dark text-white hover:bg-dark-strong active:bg-dark-strong focus:ring-brand-subtle',
  success:
    'bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800 focus:ring-emerald-300 dark:bg-emerald-500 dark:hover:bg-emerald-600 dark:focus:ring-emerald-800',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 focus:ring-rose-300 dark:bg-rose-500 dark:hover:bg-rose-600 dark:focus:ring-rose-800',
  warning:
    'bg-yellow-400 text-black hover:bg-yellow-500 active:bg-yellow-600 focus:ring-yellow-300 dark:bg-yellow-500 dark:hover:bg-yellow-600 dark:focus:ring-yellow-800',
};

@Component({
  selector: 'ol-speed-dial',
  standalone: true,
  imports: [CommonModule, OlIcon, OlTooltipDirective],
  templateUrl: './speed-dial.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      @import '../shared/styles/animations.css';
    `,
  ],
})
export class OlSpeedDial {
  private readonly elementRef: ElementRef;
  private readonly overlayContainer: OlOverlayContainer;

  /** Hàm gỡ khỏi ngăn xếp Escape. `null` khi đang đóng. */
  private releaseEscape: (() => void) | null = null;

  constructor() {


    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build


    this.elementRef = inject(ElementRef);


    this.overlayContainer = inject(OlOverlayContainer);
    /**
     * Vào ngăn xếp Escape khi mở, ra khi đóng.
     *
     * Bản cũ nghe `document:keydown.escape` riêng nên nút nổi mở trong một
     * modal sẽ kéo modal đóng theo — cả hai cùng bắt một phím, không ai biết
     * ai đang ở trên.
     */
    effect(() => {
      if (this.isOpen() && this.closeOnEscape()) {
        this.releaseEscape ??= this.overlayContainer.register(() => this.close());
      } else {
        this.releaseEscape?.();
        this.releaseEscape = null;
      }
    });
  }

  // Inputs
  readonly direction = input<SpeedDialDirection>('top');
  readonly type = input<SpeedDialType>('default');
  readonly trigger = input<SpeedDialTrigger>('click');
  readonly color = input<SpeedDialColor>('brand');
  readonly icon = input<string>('plus');
  readonly ariaLabel = input<string>('Mở menu hành động');
  readonly tooltip = input<string>();
  readonly disabled = input<boolean>(false);
  readonly backdrop = input<boolean>(false);
  readonly closeOnClickOutside = input<boolean>(true);
  readonly closeOnEscape = input<boolean>(true);
  readonly actions = input<SpeedDialAction[]>([]);
  readonly customClass = input<string>('', { alias: 'class' });

  // Two-way binding for isOpen state
  readonly isOpen = model<boolean>(false);

  // Outputs
  readonly onOpen = output<void>();
  readonly onClose = output<void>();
  readonly actionClick = output<SpeedDialAction>();

  private hoverTimeout?: ReturnType<typeof setTimeout>;

  // Computed classes
  containerClasses = computed(() => {
    return `relative inline-flex items-center justify-center w-12 h-12 z-dropdown ${this.customClass()}`;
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
      return `${positionClasses} ${originClass} p-1.5 bg-neutral-primary border border-default rounded-md shadow-xl flex flex-col gap-1 min-w-[150px] z-dropdown pointer-events-auto`;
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

    return `${positionClasses} ${layoutClasses} ${originClass} z-dropdown pointer-events-auto`;
  });

  triggerButtonClasses = computed(() => {
    const colorClasses = TRIGGER_COLOR_CLASSES[this.color()] || TRIGGER_COLOR_CLASSES.brand;
    const roundedClass = this.type() === 'rounded' ? 'rounded-full' : 'rounded-md';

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
}
