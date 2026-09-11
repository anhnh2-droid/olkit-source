import {
  Directive,
  ElementRef,
  Renderer2,
  OnDestroy,
  input,
  inject,
  ApplicationRef,
  createComponent,
  ComponentRef,
  ViewContainerRef,
  EnvironmentInjector,
  effect,
} from '@angular/core';
import { OlTooltipComponent } from './ol-tooltip.component';
import { PositioningService } from '../shared/services/positioning.service';

/**
 * Tooltip Directive
 * Provides accessible tooltips with Floating UI positioning
 *
 * @example
 * ```html
 * <button olTooltip="Lưu câu hỏi">
 *   <ol-icon name="download" />
 * </button>
 *
 * <span olTooltip="Điểm cao nhất" tooltipPosition="bottom">9.5/10</span>
 *
 * <div olTooltip="Thông tin" tooltipTheme="light">Hover me</div>
 * ```
 */
@Directive({
  selector: '[olTooltip]',
  standalone: true,
})
export class OlTooltipDirective implements OnDestroy {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);
  private readonly positioningService = inject(PositioningService);

  /** Tooltip content */
  olTooltip = input.required<string>();

  /** Tooltip position */
  tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');

  /** Tooltip theme */
  tooltipTheme = input<'dark' | 'light' | 'brand'>('dark');

  /** Delay before showing tooltip (ms) */
  tooltipDelay = input<number>(150);

  /** Disable tooltip */
  tooltipDisabled = input<boolean>(false);

  /** Show arrow */
  tooltipArrow = input<boolean>(true);

  private showTimeout?: ReturnType<typeof setTimeout>;
  private hideTimeout?: ReturnType<typeof setTimeout>;
  private touchTimeout?: ReturnType<typeof setTimeout>;
  private tooltipComponent?: ComponentRef<OlTooltipComponent>;
  private tooltipElement?: HTMLElement;
  private cleanupAutoUpdate?: () => void;
  private tooltipId = `ol-tooltip-${Math.random().toString(36).substr(2, 9)}`;

  private mouseEnterListener?: () => void;
  private mouseLeaveListener?: () => void;
  private focusListener?: () => void;
  private blurListener?: () => void;
  private touchStartListener?: () => void;
  private touchEndListener?: () => void;

  constructor() {
    // Setup event listeners
    this.setupListeners();

    // React to disabled state changes
    effect(() => {
      if (this.tooltipDisabled()) {
        this.hide(true); // immediate hide
      }
    });
  }

  ngOnDestroy(): void {
    this.cleanup();
    this.removeListeners();
  }

  /**
   * Setup event listeners for tooltip triggers
   */
  private setupListeners(): void {
    const element = this.elementRef.nativeElement;

    // Mouse events
    this.mouseEnterListener = this.renderer.listen(
      element,
      'mouseenter',
      () => {
        if (!this.tooltipDisabled()) {
          this.scheduleShow();
        }
      }
    );

    this.mouseLeaveListener = this.renderer.listen(
      element,
      'mouseleave',
      () => {
        this.scheduleHide(100);
      }
    );

    // Focus events (keyboard accessibility)
    this.focusListener = this.renderer.listen(element, 'focus', () => {
      if (!this.tooltipDisabled()) {
        this.show(); // Show immediately on focus
      }
    });

    this.blurListener = this.renderer.listen(element, 'blur', () => {
      this.hide(true); // Hide immediately on blur
    });

    // Touch events (mobile support)
    this.touchStartListener = this.renderer.listen(
      element,
      'touchstart',
      (event: TouchEvent) => {
        if (!this.tooltipDisabled()) {
          event.preventDefault();
          this.show();
          // Auto-hide after 2s on touch
          this.touchTimeout = setTimeout(() => {
            this.hide();
          }, 2000);
        }
      },
      { passive: false }
    );

    this.touchEndListener = this.renderer.listen(element, 'touchend', () => {
      // Clear touch timeout if user lifts finger early
      if (this.touchTimeout) {
        clearTimeout(this.touchTimeout);
        this.touchTimeout = undefined;
      }
    });
  }

  /**
   * Remove event listeners
   */
  private removeListeners(): void {
    this.mouseEnterListener?.();
    this.mouseLeaveListener?.();
    this.focusListener?.();
    this.blurListener?.();
    this.touchStartListener?.();
    this.touchEndListener?.();
  }

  /**
   * Schedule tooltip show with delay
   */
  private scheduleShow(): void {
    // Clear any pending hide
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = undefined;
    }

    // If already showing, don't schedule again
    if (this.tooltipComponent) {
      return;
    }

    const delay = this.tooltipDelay();

    if (delay > 0) {
      this.showTimeout = setTimeout(() => {
        this.show();
      }, delay);
    } else {
      this.show();
    }
  }

  /**
   * Schedule tooltip hide with delay
   */
  private scheduleHide(delay: number = 0): void {
    // Clear any pending show
    if (this.showTimeout) {
      clearTimeout(this.showTimeout);
      this.showTimeout = undefined;
    }

    if (delay > 0) {
      this.hideTimeout = setTimeout(() => {
        this.hide();
      }, delay);
    } else {
      this.hide();
    }
  }

  /**
   * Show tooltip
   */
  private show(): void {
    if (this.tooltipDisabled() || this.tooltipComponent) {
      return;
    }

    const content = this.olTooltip();
    if (!content || content.trim() === '') {
      return;
    }

    // Create tooltip component
    this.tooltipComponent = createComponent(OlTooltipComponent, {
      environmentInjector: this.injector,
    });

    // Set inputs
    this.tooltipComponent.setInput('content', content);
    this.tooltipComponent.setInput('theme', this.tooltipTheme());
    this.tooltipComponent.setInput('tooltipId', this.tooltipId);
    this.tooltipComponent.setInput('arrow', this.tooltipArrow());

    // Attach to application
    this.appRef.attachView(this.tooltipComponent.hostView);

    // Render ngay để template có mặt trong DOM trước khi ta đọc phần tử con
    // (mũi tên). Ở chế độ zoneless, attachView không tự chạy change detection,
    // nên nếu bỏ dòng này thì querySelector('[class*="rotate-45"]') phía dưới
    // luôn trả null và mũi tên không bao giờ được định vị.
    this.tooltipComponent.changeDetectorRef.detectChanges();

    // Get tooltip element
    this.tooltipElement =
      this.tooltipComponent.location.nativeElement.firstElementChild as HTMLElement;

    // Append to body
    document.body.appendChild(this.tooltipElement);

    // Set ARIA attribute on host element
    this.renderer.setAttribute(
      this.elementRef.nativeElement,
      'aria-describedby',
      this.tooltipId
    );

    // Position tooltip
    this.positionTooltip();
  }

  /**
   * Hide tooltip
   */
  private hide(immediate: boolean = false): void {
    if (!this.tooltipComponent) {
      return;
    }

    if (immediate) {
      this.destroyTooltip();
    } else {
      // Allow animation to complete
      setTimeout(() => {
        this.destroyTooltip();
      }, 150); // Match fadeIn animation duration
    }
  }

  /**
   * Destroy tooltip component
   */
  private destroyTooltip(): void {
    if (!this.tooltipComponent) {
      return;
    }

    // Cleanup auto update
    if (this.cleanupAutoUpdate) {
      this.cleanupAutoUpdate();
      this.cleanupAutoUpdate = undefined;
    }

    // Remove ARIA attribute
    this.renderer.removeAttribute(
      this.elementRef.nativeElement,
      'aria-describedby'
    );

    // Remove from DOM
    if (this.tooltipElement && this.tooltipElement.parentElement) {
      this.tooltipElement.parentElement.removeChild(this.tooltipElement);
    }

    // Destroy component
    this.appRef.detachView(this.tooltipComponent.hostView);
    this.tooltipComponent.destroy();

    this.tooltipComponent = undefined;
    this.tooltipElement = undefined;
  }

  /**
   * Position tooltip using Floating UI
   */
  private async positionTooltip(): Promise<void> {
    if (!this.tooltipElement) {
      return;
    }

    const referenceElement = this.elementRef.nativeElement;
    const floatingElement = this.tooltipElement;

    // Get arrow element if present
    const arrowElement = this.tooltipArrow()
      ? (floatingElement.querySelector('[class*="rotate-45"]') as HTMLElement)
      : undefined;

    // Initial positioning
    const coordinates = await this.positioningService.computeAndApply(
      referenceElement,
      floatingElement,
      {
        placement: this.tooltipPosition(),
        offset: 8,
        flip: true,
        shift: true,
        arrow: arrowElement,
      }
    );

    // Setup auto update for dynamic positioning
    this.cleanupAutoUpdate = this.positioningService.autoUpdate(
      referenceElement,
      floatingElement,
      (newCoordinates) => {
        this.positioningService.applyPosition(floatingElement, newCoordinates);

        // Update arrow position
        if (arrowElement && newCoordinates.middlewareData['arrow']) {
          this.positioningService.applyArrowPosition(
            arrowElement,
            newCoordinates.middlewareData,
            newCoordinates.placement
          );
        }
      },
      {
        placement: this.tooltipPosition(),
        offset: 8,
        flip: true,
        shift: true,
        arrow: arrowElement,
      }
    );
  }

  /**
   * Cleanup all resources
   */
  private cleanup(): void {
    // Clear all timeouts
    if (this.showTimeout) {
      clearTimeout(this.showTimeout);
      this.showTimeout = undefined;
    }

    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = undefined;
    }

    if (this.touchTimeout) {
      clearTimeout(this.touchTimeout);
      this.touchTimeout = undefined;
    }

    // Destroy tooltip
    this.destroyTooltip();
  }
}
