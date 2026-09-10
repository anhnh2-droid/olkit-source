import { Directive, effect, signal, WritableSignal } from '@angular/core';

/**
 * Abstract base class cho các overlay components (Modal, Drawer, Popover)
 * Cung cấp functionality chung cho việc mở/đóng và xử lý interactions
 */
@Directive()
export abstract class OverlayBase {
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
    setTimeout(() => this.animating.set(false), 300);
  }

  /**
   * Đóng overlay với optional animation
   */
  public close(): void {
    if (!this.isOpen()) return;

    this.animating.set(true);
    this.onClose();

    // Đợi animation complete trước khi set isOpen = false
    setTimeout(() => {
      this.isOpen.set(false);
      this.animating.set(false);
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
   * Cleanup khi component bị destroy
   */
  protected cleanup(): void {
    this.removeEscapeListener();
  }
}
