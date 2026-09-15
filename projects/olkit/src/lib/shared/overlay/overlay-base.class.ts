import { Directive, effect, OnDestroy, signal, WritableSignal } from '@angular/core';

/**
 * Abstract base class cho các overlay components (Modal, Drawer, Popover)
 * Cung cấp functionality chung cho việc mở/đóng và xử lý interactions
 */
@Directive()
export abstract class OlOverlayBase implements OnDestroy {
  /**
   * Signal tracking trạng thái mở/đóng của overlay
   */
  public isOpen: WritableSignal<boolean> = signal(false);

  /**
   * Signal cho việc hiển thị backdrop
   */
  public backdrop: WritableSignal<boolean> = signal(true);

  /**
   * Signal cho phép đóng overlay khi nhấn Escape
   */
  public closeOnEscape: WritableSignal<boolean> = signal(true);

  /**
   * Signal cho phép đóng overlay khi click vào backdrop
   */
  public closeOnBackdrop: WritableSignal<boolean> = signal(true);

  /**
   * Signal tracking animation state
   */
  protected animating: WritableSignal<boolean> = signal(false);

  /** Handle của setTimeout animation — lưu lại để huỷ khi destroy, tránh
   *  callback chạy trên instance đã chết. */
  private animationTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    // Setup keyboard listener effect
    effect(() => {
      if (this.isOpen() && this.closeOnEscape()) {
        this.addEscapeListener();
      } else {
        this.removeEscapeListener();
      }
    });
  }

  /**
   * Mở overlay với optional animation
   */
  public open(): void {
    if (this.isOpen()) return;

    this.animating.set(true);
    this.isOpen.set(true);
    this.onOpen();

    // Reset animating state sau khi animation complete
    if (this.animationTimer !== null) clearTimeout(this.animationTimer);
    this.animationTimer = setTimeout(() => {
      this.animating.set(false);
      this.animationTimer = null;
    }, 300);
  }

  /**
   * Đóng overlay với optional animation
   */
  public close(): void {
    if (!this.isOpen()) return;

    this.animating.set(true);
    this.onClose();

    // Đợi animation complete trước khi set isOpen = false
    if (this.animationTimer !== null) clearTimeout(this.animationTimer);
    this.animationTimer = setTimeout(() => {
      this.isOpen.set(false);
      this.animating.set(false);
      this.animationTimer = null;
    }, 300);
  }

  /**
   * Toggle trạng thái overlay
   */
  public toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * Xử lý sự kiện click vào backdrop
   */
  public handleBackdropClick(event: MouseEvent): void {
    if (!this.closeOnBackdrop()) return;

    // Chỉ đóng nếu click trực tiếp vào backdrop, không phải children
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  /**
   * Xử lý sự kiện nhấn phím Escape
   */
  protected handleEscape = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.closeOnEscape() && this.isOpen()) {
      event.preventDefault();
      this.close();
    }
  };

  /**
   * Lifecycle hook được gọi khi overlay mở
   * Override trong subclass để customize behavior
   */
  protected onOpen(): void {
    // Override in subclass
  }

  /**
   * Lifecycle hook được gọi khi overlay đóng
   * Override trong subclass để customize behavior
   */
  protected onClose(): void {
    // Override in subclass
  }

  /**
   * Thêm event listener cho phím Escape
   */
  private addEscapeListener(): void {
    document.addEventListener('keydown', this.handleEscape);
  }

  /**
   * Xóa event listener cho phím Escape
   */
  private removeEscapeListener(): void {
    document.removeEventListener('keydown', this.handleEscape);
  }

  /**
   * Cleanup khi component bị destroy.
   * Gọi tự động qua ngOnDestroy — trước đây hàm này tồn tại nhưng không ai gọi,
   * nên component destroy lúc đang mở sẽ để lại listener keydown trên document.
   */
  protected cleanup(): void {
    this.removeEscapeListener();
    if (this.animationTimer !== null) {
      clearTimeout(this.animationTimer);
      this.animationTimer = null;
    }
  }

  ngOnDestroy(): void {
    this.cleanup();
  }
}
