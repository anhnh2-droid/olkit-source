import { Service, inject } from '@angular/core';
import { OlOverlayContainer } from './overlay-container.service';

/**
 * Focus Trap Service
 * Quản lý focus trapping cho overlay components (Modal, Drawer, etc.)
 * Tự động focus vào element đầu tiên và trap tab navigation
 */
@Service()
export class OlFocusTrapService {
  constructor() {
    // Cùng kiểu các component trong thư viện: gọi `inject()` trong constructor,
    // không ở khởi tạo field — tránh NG0203 trong production build.
    //
    // Import trực tiếp từ `./overlay-container.service`, không qua barrel
    // `./index`: barrel export cả file này, đi vòng qua đó là import vòng.
    // Chiều ngược lại không có — `overlay-container.service` không biết gì về
    // bẫy focus.
    this.overlay = inject(OlOverlayContainer);
  }

  /** Chỉ dùng `isWithin()` — hỏi quan hệ sở hữu với lớp nổi đã treo ra `<body>`. */
  private readonly overlay: OlOverlayContainer;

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
   *
   * ## Tiêu điểm đã RỜI bẫy thì kéo về
   *
   * Bản trước chỉ can thiệp khi tiêu điểm đang ở phần tử đầu (Shift+Tab) hoặc
   * cuối (Tab), còn lại để trình duyệt tự đi. Đủ nếu tiêu điểm luôn ở trong
   * bẫy — nhưng nó không luôn ở trong. Tái hiện trên Chrome với `ol-modal`:
   * chọn một ngày trong `ol-datepicker` (panel treo ra
   * `body > .ol-overlay-container`) — nút ngày đang giữ tiêu điểm bị gỡ khỏi
   * DOM khi lịch đóng/vẽ lại, tiêu điểm rơi về `<body>`. Nhấn Tab: trình duyệt
   * đi tiếp TỪ `<body>`, tức tới liên kết đầu trang
   * (`a "OL OlKitAngular 22"` ở header portal) — ra ngoài modal trong khi
   * modal vẫn mở và vẫn khai `aria-modal="true"`. Nút xoá của `ol-select`
   * cũng gây đúng lỗi này.
   *
   * Nên trước khi xét đầu/cuối: tiêu điểm KHÔNG thuộc bẫy thì chặn phím và đưa
   * về phần tử đầu (Tab) hoặc cuối (Shift+Tab) — giống cách trình duyệt đi vào
   * một vùng từ bên ngoài.
   *
   * ## "Thuộc bẫy" là thuộc về mặt LOGIC, không chỉ `contains()`
   *
   * Panel lịch của datepicker mở từ trong modal nằm ở
   * `body > .ol-overlay-container`, ngoài cây DOM của modal. Chỉ hỏi
   * `trapElement.contains()` thì Tab giữa các ô ngày cũng bị coi là "rời bẫy"
   * và giật về đầu modal — hỏng điều hướng bàn phím trong lịch. Vì vậy hỏi
   * thêm `OlOverlayContainer.isWithin()`, đi ngược theo cha logic qua các lần
   * `attach()`, lồng bao nhiêu tầng cũng lần về được.
   *
   * Hệ quả có chủ ý: phần tử nằm trong overlay container mà KHÔNG mở từ trong
   * bẫy (ví dụ một toast) thì bị coi là ngoài — Tab từ đó bị kéo về modal. Với
   * bẫy `aria-modal` đó là đúng: phần còn lại của trang đã hứa là không tương
   * tác được bằng bàn phím.
   *
   * `null`, `<body>` và `<html>` đều tính là ngoài. `<body>` là trường hợp
   * chính (phần tử đang focus bị gỡ); `<body>` lại là TỔ TIÊN của bẫy nên phải
   * loại riêng — `isWithin()` hỏi chiều ngược lại nên không bắt nhầm, nhưng
   * ghi rõ để không ai "tối ưu" bằng phép so sánh khác.
   *
   * ## Phím Tab đã có người xử lý (`defaultPrevented`) thì đứng ngoài
   *
   * Trình nghe này ở `document`, nên chạy SAU trình nghe của lớp nổi con. Lớp
   * con tự lo Tab — `ol-dropdown` Tab ở mục cuối menu thì đóng menu, tự đưa
   * focus tới phần tử ngay sau nút trigger rồi `preventDefault()`. Nếu phần
   * tử đó lại là phần tử CUỐI của bẫy (nút "Lưu" ở chân ngăn kéo), bẫy thấy
   * `activeElement === lastElement` và "vòng về đầu" lần nữa: một phím Tab đi
   * hai bước, focus nhảy lên nút ✕ ở đầu ngăn kéo. Đo bằng spec
   * `drawer-overlays.spec.ts` (a3): trước khi sửa focus về nút "Đóng".
   *
   * `preventDefault()` nghĩa là trình duyệt sẽ không dời focus, tức bước Tab
   * này đã xong — bẫy BỎ bước vòng đầu–cuối.
   *
   * Nhưng vẫn giữ lưới chặn "focus đã ra ngoài bẫy". `nextFocusableAfter()`
   * của `ol-dropdown`/`ol-popover` quét CẢ `document.body`: trigger là phần
   * tử cuối của ngăn kéo/modal mà trang còn phần tử focus được nằm sau
   * `<ol-drawer>` trong DOM, thì Tab ở mục cuối menu đưa focus RA NGOÀI bẫy.
   * Lớp con dời focus đồng bộ trong handler của nó, trước khi sự kiện nổi tới
   * `document`, nên lúc này `activeElement` đã là phần tử mới — ở ngoài thì
   * kéo về đầu (Tab) hoặc cuối (Shift+Tab). Spec: `focus-trap-child-tab.spec.ts`, `drawer-overlays.spec.ts` (a5),
   * `modal-dropdown-tab.spec.ts`.
   */
  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Tab' || !this.trapElement) return;
    if (event.defaultPrevented) {
      if (this.isLogicallyInside(document.activeElement)) return;
      this.updateFocusableElements();
      const target = event.shiftKey
        ? this.focusableElements[this.focusableElements.length - 1]
        : this.focusableElements[0];
      target?.focus();
      return;
    }

    this.updateFocusableElements();

    if (this.focusableElements.length === 0) {
      event.preventDefault();
      return;
    }

    const firstElement = this.focusableElements[0];
    const lastElement = this.focusableElements[this.focusableElements.length - 1];
    const activeElement = document.activeElement as HTMLElement;

    if (!this.isLogicallyInside(activeElement)) {
      event.preventDefault();
      (event.shiftKey ? lastElement : firstElement).focus();
      return;
    }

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
   * Tiêu điểm có thuộc bẫy không — kể cả khi nằm trong lớp nổi đã `attach()`
   * ra `<body>` từ bên trong bẫy. Xem chú thích `handleKeyDown`.
   */
  private isLogicallyInside(active: Element | null): boolean {
    const root = this.trapElement;
    if (!root || !active) return false;
    if (active === document.body || active === document.documentElement) return false;
    return root.contains(active) || this.overlay.isWithin(root, active);
  }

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
