import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';

import { OlPositioningService } from '../shared/services/positioning.service';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';

export type PopoverPlacement = 'top' | 'bottom' | 'left' | 'right';
export type PopoverTrigger = 'click' | 'hover';

@Component({
  selector: 'ol-popover',
  standalone: true,
  templateUrl: './popover.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlPopover {
  private readonly positioning = inject(OlPositioningService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject(ElementRef<HTMLElement>);

  private hoverTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerEl');
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panel');

  /**
   * Bậc thẻ tiêu đề (h1–h6). Mặc định 3 — giữ nguyên bậc đang chạy.
   *
   * Khoá cứng một bậc thì nơi gọi không sửa được: đặt component này sau
   * `<h2>` của trang là nhảy bậc, và nhiều instance trên một trang sinh ra
   * nhiều thẻ cùng bậc.
   */
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(3);
  readonly title = input<string>('');
  /**
   * Đẩy panel ra `<body>` thay vì để trong cây DOM của component.
   *
   * **Mặc định `'body'`** (từ bản này). Trước đây mặc định `null` — panel nằm
   * trong cây DOM của component, nên hễ đặt vào modal / drawer / bảng có
   * `overflow: hidden` là bị cắt, và người dùng phải tự biết mà bật. Đo
   * /modal: khung modal có `z-index` + `backdrop-filter` nên TẠO STACKING
   * CONTEXT — z-index của lớp nổi không thoát ra được — và `overflow: hidden`
   * CẮT luôn phần tràn. Hai lỗi chồng nhau, z-index một mình không chữa nổi
   * cái thứ hai. Xem chú thích đầy đủ trong `OlOverlayContainer`.
   *
   * Đặt `null` để quay về hành vi cũ: cần khi CSS của nơi dùng nhắm vào panel
   * qua cây DOM (`.form-cua-toi ol-select .panel`) — selector kiểu đó chết khi
   * panel treo ra ngoài. Cùng tên và cùng ý nghĩa với `appendTo` của ng-select
   * và PrimeNG.
   */
  readonly appendTo = input<'body' | null>('body');

  readonly placement = input<PopoverPlacement>('bottom');
  readonly trigger = input<PopoverTrigger>('click');
  readonly offset = input<number>(8);
  readonly closeOnOutsideClick = input<boolean>(true);
  readonly closeOnEscape = input<boolean>(true);
  readonly isOpen = model<boolean>(false);

  /**
   * Độ trễ mở/đóng khi `trigger="hover"`, tính bằng mili giây. Mặc định 0 để
   * giữ nguyên nết cũ; đặt 200/150 là được một hover-card đúng nghĩa.
   */
  readonly openDelay = input<number>(0);
  readonly closeDelay = input<number>(0);

  readonly opened = output<void>();
  readonly closed = output<void>();

  private readonly overlayContainer = inject(OlOverlayContainer);
  private cleanupAutoUpdate: (() => void) | null = null;
  /** Hàm trả panel về chỗ cũ khi đóng. */
  private detachPanel: (() => void) | null = null;

  constructor() {
    // Định vị thật bằng floating-ui: có flip + shift nên không bị cắt ở mép
    // viewport. Trước đây placement được khai nhưng KHÔNG dùng — panel luôn
    // hardcode "mt-2", tức luôn mở xuống dưới bất kể input.
    effect(() => {
      const open = this.isOpen();
      const reference = this.triggerRef()?.nativeElement;
      const floating = this.panelRef()?.nativeElement;

      this.stopAutoUpdate();
      if (!open || !reference || !floating) return;

      /**
       * Đẩy panel ra `<body>` khi `appendTo === 'body'`.
       *
       * Cần khi popover nằm trong modal / drawer / bảng có `overflow: hidden`:
       * khung modal có `z-index` + `backdrop-filter` nên TẠO STACKING CONTEXT
       * (z-index của panel không thoát ra được), và `overflow: hidden` CẮT luôn
       * phần tràn. Hai lỗi chồng nhau — xem chú thích đầy đủ trong
       * `OlOverlayContainer`.
       *
       * Gắn TRƯỚC khi định vị: floating-ui đo theo vị trí thật trong DOM, đổi
       * cha sau khi tính toạ độ là lệch chỗ.
       */
      if (this.appendTo() === 'body' && !this.detachPanel) {
        this.detachPanel = this.overlayContainer.attach(floating);
      }

      const options = {
        placement: this.placement(),
        offset: this.offset(),
        flip: true,
        shift: true,
      };

      void this.positioning.computeAndApply(reference, floating, options);

      // Giữ đúng vị trí khi cuộn trang hoặc đổi kích thước cửa sổ.
      this.cleanupAutoUpdate = this.positioning.autoUpdate(
        reference,
        floating,
        (coordinates) => this.positioning.applyPosition(floating, coordinates),
        options,
      );
    });

    // Escape đóng popover
    effect((onCleanup) => {
      if (!this.isOpen() || !this.closeOnEscape()) return;
      const onKeydown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          this.close();
          this.triggerRef()?.nativeElement.focus();
        }
      };
      document.addEventListener('keydown', onKeydown);
      onCleanup(() => document.removeEventListener('keydown', onKeydown));
    });

    // Click ra ngoài đóng popover
    effect((onCleanup) => {
      if (!this.isOpen() || !this.closeOnOutsideClick()) return;
      /**
       * Phải kiểm CẢ PANEL, không chỉ host — cùng lỗi với năm component kia,
       * xem chú thích đầy đủ ở `append-to-body-click-outside.spec.ts`.
       *
       * `appendTo="body"` chuyển panel ra `.ol-overlay-container` nên panel
       * không còn là con của host; `.contains()` ra false và click vào chính
       * panel bị coi là click ra ngoài.
       */
      const onPointerDown = (event: Event) => {
        const path = event.composedPath();
        const panelEl = this.panelRef()?.nativeElement;
        const clickedInside =
          path.includes(this.host.nativeElement) || (!!panelEl && path.includes(panelEl));
        if (!clickedInside) this.close();
      };
      document.addEventListener('pointerdown', onPointerDown, true);
      onCleanup(() => document.removeEventListener('pointerdown', onPointerDown, true));
    });

    this.destroyRef.onDestroy(() => {
      this.stopAutoUpdate();
      this.clearHoverTimer();
    });
  }

  toggle(): void {
    this.isOpen() ? this.close() : this.open();
  }

  open(): void {
    if (this.isOpen()) return;
    this.isOpen.set(true);
    this.opened.emit();
  }

  close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.closed.emit();
  }

  /**
   * Hover có độ trễ. Không có nó thì bảng nổi bật tắt liên tục khi con trỏ đi
   * ngang qua, và không kịp rê từ nút sang nội dung — đó là khoảng cách duy
   * nhất giữa `ol-popover trigger="hover"` và cái mà reui gọi là `hover-card`.
   *
   * Dùng CHUNG một hẹn giờ cho cả mở lẫn đóng: quay lại thì huỷ lệnh đóng đang
   * chờ, rời đi thì huỷ lệnh mở đang chờ. Hai hẹn giờ riêng sẽ chạy đua nhau.
   */
  onTriggerEnter(): void {
    if (this.trigger() !== 'hover') return;
    this.scheduleHover(() => this.open(), this.openDelay());
  }

  onTriggerLeave(): void {
    if (this.trigger() !== 'hover') return;
    this.scheduleHover(() => this.close(), this.closeDelay());
  }

  private scheduleHover(hanhDong: () => void, delay: number): void {
    this.clearHoverTimer();
    if (delay <= 0) {
      hanhDong();
      return;
    }
    this.hoverTimer = setTimeout(() => {
      this.hoverTimer = null;
      hanhDong();
    }, delay);
  }

  private clearHoverTimer(): void {
    if (this.hoverTimer === null) return;
    clearTimeout(this.hoverTimer);
    this.hoverTimer = null;
  }

  onTriggerClick(): void {
    if (this.trigger() === 'click') this.toggle();
  }

  private stopAutoUpdate(): void {
    this.cleanupAutoUpdate?.();
    this.cleanupAutoUpdate = null;
    this.detachPanel?.();
    this.detachPanel = null;
  }
}
