import {
  Directive,
  ElementRef,
  Renderer2,
  OnInit,
  OnDestroy,
  input,
  inject,
  ApplicationRef,
  createComponent,
  ComponentRef,
  EnvironmentInjector,
  effect,
} from '@angular/core';
import { OlTooltip, type OlTooltipPosition, type OlTooltipTheme } from './tooltip.component';
import { OlTooltipGroup, type TooltipGroupMember } from './tooltip-group';
import { OlOverlayContainer, OlPositioningService } from '@edmicro/olkit/core';

/** Khớp `.tooltip-leave` ở `tooltip.component.ts`. */
const LEAVE_MS = 100;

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
export class OlTooltipDirective implements OnInit, OnDestroy, TooltipGroupMember {
  private readonly elementRef: ElementRef<HTMLElement>;
  private readonly renderer: Renderer2;
  private readonly appRef: ApplicationRef;
  private readonly injector: EnvironmentInjector;
  private readonly positioningService: OlPositioningService;
  private readonly overlayContainer: OlOverlayContainer;
  private readonly group = inject(OlTooltipGroup);

  /** Tooltip content */
  readonly olTooltip = input.required<string>();

  /** Tooltip position */
  readonly tooltipPosition = input<OlTooltipPosition>('top');

  /** Tooltip theme */
  readonly tooltipTheme = input<OlTooltipTheme>('subtle');

  /** Chờ trước khi hiện (ms). Bỏ qua khi vừa rời một tooltip khác. */
  readonly tooltipDelay = input<number>(150);

  /** Disable tooltip */
  readonly tooltipDisabled = input<boolean>(false);

  /** Show arrow */
  readonly tooltipArrow = input<boolean>(true);

  private initialized = false;
  private showTimeout?: ReturnType<typeof setTimeout>;
  /** Có giá trị = đang mờ dần để gỡ. */
  private leaveTimeout?: ReturnType<typeof setTimeout>;
  private touchTimeout?: ReturnType<typeof setTimeout>;
  /** Hẹn hiện tooltip khi NHẤN GIỮ — huỷ nếu nhấc tay sớm (chạm nhanh). */
  private longPressTimeout?: ReturnType<typeof setTimeout>;
  /** Mốc chạm gần nhất — bỏ qua mouseenter/focus trình duyệt tự sinh sau cú chạm. */
  private lastTouchAt = 0;
  private tooltipComponent?: ComponentRef<OlTooltip>;
  private tooltipElement?: HTMLElement;
  private cleanupAutoUpdate?: () => void;
  private tooltipId = `ol-tooltip-${Math.random().toString(36).substr(2, 9)}`;

  private mouseEnterListener?: () => void;
  private mouseLeaveListener?: () => void;
  private clickListener?: () => void;
  private focusListener?: () => void;
  private blurListener?: () => void;
  private touchStartListener?: () => void;
  private touchEndListener?: () => void;
  private touchCancelListeners: (() => void)[] = [];

  constructor() {
    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build

    this.elementRef = inject(ElementRef<HTMLElement>);

    this.renderer = inject(Renderer2);

    this.appRef = inject(ApplicationRef);

    this.injector = inject(EnvironmentInjector);

    this.positioningService = inject(OlPositioningService);
    this.overlayContainer = inject(OlOverlayContainer);
    // Setup event listeners
    this.setupListeners();

    // React to disabled state changes
    effect(() => {
      if (this.tooltipDisabled()) {
        this.hide(true); // immediate hide
      }
    });
  }

  ngOnInit(): void {
    this.initialized = true;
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
    this.mouseEnterListener = this.renderer.listen(element, 'mouseenter', () => {
      if (!this.tooltipDisabled() && !this.fromRecentTouch()) {
        this.scheduleShow();
      }
    });

    this.mouseLeaveListener = this.renderer.listen(element, 'mouseleave', () => {
      this.clearPendingShow();
      if (this.tooltipComponent && !this.leaveTimeout) this.group.left();
      this.hide();
    });

    // Đã bấm thì nhãn gợi ý hết việc; để lại là nó đè lên menu vừa mở.
    this.clickListener = this.renderer.listen(element, 'click', () => {
      this.clearPendingShow();
      this.hide(true);
    });

    // Focus events (keyboard accessibility)
    this.focusListener = this.renderer.listen(element, 'focus', () => {
      if (!this.tooltipDisabled() && !this.fromRecentTouch()) {
        this.show(); // Show immediately on focus
      }
    });

    this.blurListener = this.renderer.listen(element, 'blur', () => {
      this.hide(true); // Hide immediately on blur
    });

    // Touch: chạm NHANH là bấm — không hiện tooltip, KHÔNG preventDefault.
    // Bản trước gọi `preventDefault()` ở touchstart: trình duyệt huỷ luôn cú
    // `click` sinh từ cú chạm, nên MỌI `ol-button` chỉ-icon (tự gắn tooltip
    // từ `ariaLabel`) không bấm được trên điện thoại (đo 2026-10-06: bộ chọn
    // Giao diện trong khay menu onluyenv4). Tooltip chỉ hiện khi NHẤN GIỮ
    // 500ms, tự ẩn sau 2s.
    this.touchStartListener = this.renderer.listen(
      element,
      'touchstart',
      () => {
        this.lastTouchAt = Date.now();
        if (this.tooltipDisabled()) return;
        this.clearLongPress();
        this.longPressTimeout = setTimeout(() => {
          this.longPressTimeout = undefined;
          this.show();
          this.touchTimeout = setTimeout(() => this.hide(), 2000);
        }, 500);
      },
      { passive: true },
    );

    const endTouch = () => {
      this.lastTouchAt = Date.now();
      this.clearLongPress();
    };
    this.touchEndListener = this.renderer.listen(element, 'touchend', endTouch);
    this.touchCancelListeners = [
      this.renderer.listen(element, 'touchcancel', endTouch),
      this.renderer.listen(element, 'touchmove', endTouch, { passive: true }),
    ];
  }

  /** Sự kiện chuột/focus này có phải do cú chạm vừa rồi sinh ra không (≤ 800ms). */
  private fromRecentTouch(): boolean {
    return Date.now() - this.lastTouchAt < 800;
  }

  private clearLongPress(): void {
    if (this.longPressTimeout) {
      clearTimeout(this.longPressTimeout);
      this.longPressTimeout = undefined;
    }
  }

  /**
   * Remove event listeners
   */
  private removeListeners(): void {
    this.mouseEnterListener?.();
    this.mouseLeaveListener?.();
    this.clickListener?.();
    this.focusListener?.();
    this.blurListener?.();
    this.touchStartListener?.();
    this.touchEndListener?.();
    this.touchCancelListeners.forEach((off) => off());
  }

  private clearPendingShow(): void {
    if (this.showTimeout) clearTimeout(this.showTimeout);
    this.showTimeout = undefined;
  }

  private scheduleShow(): void {
    if (!this.initialized) return;
    this.clearPendingShow();
    if (this.tooltipComponent) {
      this.cancelLeave();
      return;
    }
    const delay = this.group.isWarm(this) ? 0 : this.tooltipDelay();
    if (delay > 0) this.showTimeout = setTimeout(() => this.show(), delay);
    else this.show();
  }

  /** Quay lại khi tooltip đang mờ dần: giữ nó, không gỡ rồi dựng lại. */
  private cancelLeave(): void {
    if (!this.leaveTimeout) return;
    clearTimeout(this.leaveTimeout);
    this.leaveTimeout = undefined;
    this.tooltipElement?.classList.remove('tooltip-leave');
  }

  /** Tooltip khác vừa hiện. */
  closeNow(): void {
    this.clearPendingShow();
    this.destroyTooltip();
  }

  /**
   * Show tooltip
   */
  private show(): void {
    if (!this.initialized || this.tooltipDisabled()) return;
    if (this.tooltipComponent) {
      this.cancelLeave();
      return;
    }

    const content = this.olTooltip();
    if (!content || content.trim() === '') {
      return;
    }

    const instant = this.group.isWarm(this);
    this.group.open(this);

    // Create tooltip component
    this.tooltipComponent = createComponent(OlTooltip, {
      environmentInjector: this.injector,
    });

    // Set inputs
    this.tooltipComponent.setInput('content', content);
    this.tooltipComponent.setInput('theme', this.tooltipTheme());
    this.tooltipComponent.setInput('tooltipId', this.tooltipId);
    this.tooltipComponent.setInput('arrow', this.tooltipArrow());
    this.tooltipComponent.setInput('instant', instant);

    // Attach to application
    this.appRef.attachView(this.tooltipComponent.hostView);

    // Render ngay để template có mặt trong DOM trước khi ta đọc phần tử con
    // (mũi tên). Ở chế độ zoneless, attachView không tự chạy change detection,
    // nên nếu bỏ dòng này thì querySelector('[class*="rotate-45"]') phía dưới
    // luôn trả null và mũi tên không bao giờ được định vị.
    this.tooltipComponent.changeDetectorRef.detectChanges();

    // Get tooltip element
    this.tooltipElement = this.tooltipComponent.location.nativeElement
      .firstElementChild as HTMLElement;

    // Vào `.ol-overlay-container` chứ không thẳng `<body>`: panel select,
    // modal… nằm trong container đó (z-index 1000 trở lên), còn `z-tooltip`
    // chỉ là 90 — tooltip trên phần tử BÊN TRONG một lớp nổi bị vẽ dưới lớp
    // ấy, không thấy được. Cấp `nextZIndex()` để nó luôn trên lớp mở trước.
    //
    // Không dùng `attach()`: nó ghi lại cha cũ (ở đây là host
    // `ol-tooltip-internal` chưa gắn vào trang) và hoàn tác bằng cách trả về
    // đó — tooltip phải bị gỡ hẳn, việc `destroyTooltip()` vẫn làm.
    //
    // `width: max-content`: container rộng 0px, phần tử `absolute` co theo
    // khối chứa đó nên chữ bị bẻ dòng ở từng từ. `max-w-xs` vẫn là trần.
    // `pointer-events: none`: chuột đi ngang qua tooltip mà nó hứng chuột thì
    // phần tử bên dưới nhận mouseleave/mouseenter liên tục, tooltip nhấp nháy.
    Object.assign(this.tooltipElement.style, {
      width: 'max-content',
      pointerEvents: 'none',
      zIndex: String(this.overlayContainer.nextZIndex()),
    });
    this.overlayContainer.getContainer().appendChild(this.tooltipElement);

    // Set ARIA attribute on host element
    this.renderer.setAttribute(this.elementRef.nativeElement, 'aria-describedby', this.tooltipId);

    // Position tooltip
    this.positionTooltip();
  }

  /**
   * Hide tooltip
   */
  private hide(immediate: boolean = false): void {
    if (!this.tooltipComponent) return;
    if (immediate) {
      this.destroyTooltip();
      return;
    }
    if (this.leaveTimeout) return;
    this.tooltipElement?.classList.add('tooltip-leave');
    this.leaveTimeout = setTimeout(() => this.destroyTooltip(), LEAVE_MS);
  }

  /**
   * Destroy tooltip component
   */
  private destroyTooltip(): void {
    if (!this.tooltipComponent) {
      return;
    }
    if (this.leaveTimeout) clearTimeout(this.leaveTimeout);
    this.leaveTimeout = undefined;
    this.group.closed(this);

    // Cleanup auto update
    if (this.cleanupAutoUpdate) {
      this.cleanupAutoUpdate();
      this.cleanupAutoUpdate = undefined;
    }

    // Remove ARIA attribute
    this.renderer.removeAttribute(this.elementRef.nativeElement, 'aria-describedby');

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

    // Initial positioning. Strategy `absolute` của service vẫn đúng trong
    // container `fixed` ở 0,0: Floating UI tính theo offsetParent (chính
    // container) nên ra toạ độ viewport, và `autoUpdate` tính lại khi cuộn —
    // giống `trackOverlayPosition` cho panel.
    const coordinates = await this.positioningService.computeAndApply(
      referenceElement,
      floatingElement,
      {
        placement: this.tooltipPosition(),
        offset: 8,
        flip: true,
        shift: true,
        arrow: arrowElement,
      },
    );

    // Đã tắt trong lúc chờ: gắn autoUpdate lúc này thì không ai gỡ.
    if (this.tooltipElement !== floatingElement) return;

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
            newCoordinates.placement,
          );
        }
      },
      {
        placement: this.tooltipPosition(),
        offset: 8,
        flip: true,
        shift: true,
        arrow: arrowElement,
      },
    );
  }

  /**
   * Cleanup all resources
   */
  private cleanup(): void {
    // Clear all timeouts
    this.clearPendingShow();

    if (this.touchTimeout) {
      clearTimeout(this.touchTimeout);
      this.touchTimeout = undefined;
    }
    this.clearLongPress();

    // Destroy tooltip
    this.destroyTooltip();
  }
}
