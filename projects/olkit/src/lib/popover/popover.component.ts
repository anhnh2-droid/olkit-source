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

  private cleanupAutoUpdate: (() => void) | null = null;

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
      const onPointerDown = (event: Event) => {
        const target = event.target as Node | null;
        if (target && !this.host.nativeElement.contains(target)) this.close();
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
  }
}
