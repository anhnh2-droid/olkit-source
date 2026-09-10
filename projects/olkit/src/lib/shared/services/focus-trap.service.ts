import { Injectable } from '@angular/core';

/**
 * Focus Trap Service
 * Quản lý focus trapping cho overlay components (Modal, Drawer, etc.)
 * Tự động focus vào element đầu tiên và trap tab navigation
 */
@Injectable({
  providedIn: 'root',
})
export class FocusTrapService {
  private previousActiveElement: HTMLElement | null = null;
  private trapElement: HTMLElement | null = null;
  private focusableElements: HTMLElement[] = [];

  /**
   * Selector cho các elements có thể focus được
   */
  private readonly focusableSelector = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
    '[contenteditable="true"]',
  ].join(', ');

  /**
   * Trap focus trong một element
   * @param element Element để trap focus
   * @param autoFocus Tự động focus vào element đầu tiên (default: true)
   */
  public trap(element: HTMLElement, autoFocus: boolean = true): void {
    if (!element) return;

    // Lưu element đang được focus hiện tại để restore sau
    this.previousActiveElement = document.activeElement as HTMLElement;

    this.trapElement = element;
    this.updateFocusableElements();

    if (autoFocus && this.focusableElements.length > 0) {
      // Focus vào element đầu tiên
      this.focusableElements[0].focus();
    }

    // Add event listener cho tab key
    document.addEventListener('keydown', this.handleKeyDown);
  }

  /**
   * Release focus trap và restore focus về element trước đó
   */
  public release(): void {
    if (!this.trapElement) return;

    // Remove event listener
    document.removeEventListener('keydown', this.handleKeyDown);

    // Restore focus về element trước đó
    if (
      this.previousActiveElement &&
      typeof this.previousActiveElement.focus === 'function'
    ) {
      this.previousActiveElement.focus();
    }

    // Cleanup
    this.trapElement = null;
    this.focusableElements = [];
    this.previousActiveElement = null;
  }

  /**
   * Update danh sách focusable elements trong trap element
   */
  private updateFocusableElements(): void {
    if (!this.trapElement) return;

    const elements = Array.from(
      this.trapElement.querySelectorAll(this.focusableSelector)
    ) as HTMLElement[];

    // Filter các elements thực sự visible và có thể interact
    this.focusableElements = elements.filter((el) => {
      return (
        el.offsetParent !== null &&
        !el.hasAttribute('disabled') &&
        el.getAttribute('tabindex') !== '-1'
      );
    });
  }

  /**
   * Handle keyboard navigation trong trap
   */
  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Tab' || !this.trapElement) return;

    this.updateFocusableElements();

    if (this.focusableElements.length === 0) {
      event.preventDefault();
      return;
    }

    const firstElement = this.focusableElements[0];
    const lastElement =
      this.focusableElements[this.focusableElements.length - 1];
    const activeElement = document.activeElement as HTMLElement;

    // Shift + Tab (backwards)
    if (event.shiftKey) {
      if (activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      }
    }
    // Tab (forwards)
    else {
      if (activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  };

  /**
   * Check xem một element có đang trong trap không
   */
  public isTrapped(element: HTMLElement): boolean {
    return this.trapElement?.contains(element) ?? false;
  }

  /**
   * Get element đầu tiên có thể focus trong trap
   */
  public getFirstFocusableElement(): HTMLElement | null {
    return this.focusableElements.length > 0
      ? this.focusableElements[0]
      : null;
  }

  /**
   * Get element cuối cùng có thể focus trong trap
   */
  public getLastFocusableElement(): HTMLElement | null {
    return this.focusableElements.length > 0
      ? this.focusableElements[this.focusableElements.length - 1]
      : null;
  }
}
