import { Service } from '@angular/core';

/**
 * Focus Trap Service
 * Quản lý focus trapping cho overlay components (Modal, Drawer, etc.)
 * Tự động focus vào element đầu tiên và trap tab navigation
 */
@Service()
export class OlFocusTrapService {
  private previousActiveElement: HTMLElement | null = null;
  private trapElement: HTMLElement | null = null;
  private focusableElements: HTMLElement[] = [];

  /**
   * ĐẾM overlay đang mở, không dùng cờ bật/tắt.
   *
   * Mở modal rồi mở `ol-command` từ trong nó: đóng cái sau KHÔNG được nhả khoá
   * khi cái trước còn mở. Cờ boolean sẽ nhả sớm và nền cuộn lại giữa lúc modal
   * vẫn hiện — cùng lớp lỗi với `OlProgressBarService`.
   */
  private openOverlayCount = 0;

  /** Giá trị `overflow`/`paddingRight` của `body` trước khi khoá, để trả lại. */
  private prevOverflow = '';
  private prevPaddingRight = '';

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

    if (autoFocus) this.initialFocusTarget()?.focus();

    // Add event listener cho tab key
    document.addEventListener('keydown', this.handleKeyDown);

    this.lockScroll();
  }

  /**
   * Chọn phần tử nhận focus khi overlay mở.
   *
   * Bản trước lấy phần tử focus được ĐẦU TIÊN theo thứ tự DOM. Header đứng
   * trước nội dung nên mở modal/drawer nào tiêu điểm cũng rơi vào nút ✕ —
   * người dùng phải Tab qua nút đóng mới tới ô nhập đầu tiên, và lỡ Enter là
   * đóng mất hộp thoại vừa mở (báo 2026-09-28).
   *
   * Thứ tự ưu tiên:
   * 1. phần tử nơi gọi đánh dấu `autofocus` / `data-autofocus` — trình duyệt
   *    chỉ tôn trọng `autofocus` lúc tải trang, không phải lúc chèn hộp thoại,
   *    nên service tự làm
   * 2. phần tử đầu tiên KHÔNG phải nút đóng (`[data-ol-dismiss]`) — thường là ô
   *    nhập đầu tiên trong nội dung; nội dung không có gì bấm được thì tới nút
   *    đầu tiên ở footer
   * 3. không còn gì khác mới về nút đóng, như cũ
   */
  private initialFocusTarget(): HTMLElement | null {
    const root = this.trapElement;
    if (!root) return null;

    const explicit = root.querySelector<HTMLElement>('[autofocus], [data-autofocus]');
    if (explicit && this.focusableElements.includes(explicit)) return explicit;

    return (
      this.focusableElements.find((el) => !el.closest('[data-ol-dismiss]')) ??
      this.focusableElements[0] ??
      null
    );
  }

  /**
   * Release focus trap và restore focus về element trước đó
   */
  public release(): void {
    // Nhả khoá TRƯỚC lệnh thoát sớm: cả ba component gọi `release()` kể cả khi
    // chưa trap (nhánh `else` của effect, và `onDestroy`). Đặt `unlockScroll()` sau
    // `if (!this.trapElement) return` thì bộ đếm không giảm và khoá cuộn không
    // bao giờ nhả — nền kẹt không cuộn được sau khi đóng overlay.
    this.unlockScroll();

    if (!this.trapElement) return;

    // Remove event listener
    document.removeEventListener('keydown', this.handleKeyDown);

    // Restore focus về element trước đó
    if (this.previousActiveElement && typeof this.previousActiveElement.focus === 'function') {
      this.previousActiveElement.focus();
    }

    // Cleanup
    this.trapElement = null;
    this.focusableElements = [];
    this.previousActiveElement = null;
  }

  /**
   * Khoá cuộn trang nền.
   *
   * `aria-modal="true"` là lời hứa với trợ năng rằng phần còn lại của trang
   * không tương tác được. Đo `/modal` trước khi sửa: overlay mở mà
   * `body.overflow` vẫn `visible`, lăn chuột làm nền trôi 1317 → 1717 trong
   * khi overlay đứng yên — người dùng mất ngữ cảnh (BUG-027).
   *
   * Khoá trên phần tử CUỘN THẬT (`document.scrollingElement`), KHÔNG mặc định
   * là `body`. Đo `/modal`: `scrollingElement` là `<html>` với
   * `scrollTop 1817`, còn `body.scrollTop` = 0 — đặt `overflow: hidden` trên
   * `body` thì nền vẫn cuộn y nguyên (đã thử: 1317 → 1717).
   *
   * Bù `padding-right` bằng đúng bề rộng thanh cuộn: đặt `overflow: hidden`
   * làm thanh cuộn dọc biến mất nên trang giật ngang vài px nếu không bù.
   *
   * KHÔNG dùng `position: fixed`: cách đó phải tự lưu và trả lại `scrollY`,
   * quên là trang nhảy về đầu khi đóng. `overflow: hidden` giữ nguyên vị trí.
   */
  private lockScroll(): void {
    if (typeof document === 'undefined') return;
    this.openOverlayCount++;
    if (this.openOverlayCount > 1) return; // đã khoá rồi

    const el = this.scrollingEl();
    this.prevOverflow = el.style.overflow;
    this.prevPaddingRight = el.style.paddingRight;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    el.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      const currentPad = parseFloat(getComputedStyle(el).paddingRight) || 0;
      el.style.paddingRight = `${currentPad + scrollbarWidth}px`;
    }
  }

  /**
   * Phần tử cuộn thật của trang. `document.scrollingElement` là `<html>` ở chế
   * độ chuẩn và `<body>` ở chế độ quirks — không đoán, hỏi trình duyệt.
   */
  private scrollingEl(): HTMLElement {
    return (document.scrollingElement as HTMLElement | null) ?? document.body;
  }

  /** Nhả khoá khi overlay CUỐI cùng đóng. */
  private unlockScroll(): void {
    if (typeof document === 'undefined') return;
    if (this.openOverlayCount === 0) return; // gọi thừa — không cho âm
    this.openOverlayCount--;
    if (this.openOverlayCount > 0) return;

    const el = this.scrollingEl();
    el.style.overflow = this.prevOverflow;
    el.style.paddingRight = this.prevPaddingRight;
  }

  /**
   * Update danh sách focusable elements trong trap element
   */
  private updateFocusableElements(): void {
    if (!this.trapElement) return;

    const elements = Array.from(
      this.trapElement.querySelectorAll(this.focusableSelector),
    ) as HTMLElement[];

    this.focusableElements = elements.filter(
      (el) =>
        this.isVisible(el) && !el.hasAttribute('disabled') && el.getAttribute('tabindex') !== '-1',
    );
  }

  /**
   * Phần tử có đang hiện không.
   *
   * KHÔNG dùng `offsetParent !== null`: nó trả `null` cho chính phần tử
   * `position: fixed` (nút nổi trong drawer/modal) dù phần tử hiện rõ, và luôn
   * `null` trong jsdom — nên mọi phần tử bị lọc mất, service không focus được
   * gì và spec không viết được.
   */
  private isVisible(el: HTMLElement): boolean {
    if (typeof el.checkVisibility === 'function') {
      return el.checkVisibility({ visibilityProperty: true });
    }
    // jsdom và trình duyệt cũ không có `checkVisibility`.
    for (let node: HTMLElement | null = el; node; node = node.parentElement) {
      if (getComputedStyle(node).display === 'none') return false;
    }
    return getComputedStyle(el).visibility !== 'hidden';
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
    const lastElement = this.focusableElements[this.focusableElements.length - 1];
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
    return this.focusableElements.length > 0 ? this.focusableElements[0] : null;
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
