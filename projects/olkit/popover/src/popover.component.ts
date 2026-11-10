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
  untracked,
  viewChild,
} from '@angular/core';

import { OlPositioningService } from '@edmicro/olkit/core';
import { OlOverlayContainer } from '@edmicro/olkit/core';

export type PopoverPlacement = 'top' | 'bottom' | 'left' | 'right';
export type PopoverTrigger = 'click' | 'hover';

@Component({
  selector: 'ol-popover',
  standalone: true,
  templateUrl: './popover.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlPopover {
  private readonly positioning: OlPositioningService;
  private readonly destroyRef: DestroyRef;
  private readonly host: ElementRef<HTMLElement>;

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

  private readonly overlayContainer: OlOverlayContainer;
  private cleanupAutoUpdate: (() => void) | null = null;
  /** Hàm trả panel về chỗ cũ khi đóng. */
  private detachPanel: (() => void) | null = null;
  /**
   * Hàm gỡ lớp của popover khỏi ngăn xếp `OlOverlayContainer` — thứ
   * `register()` trả về. Giữ ở field (không chỉ trong effect) để `close()`
   * đưa được cho `closeAbove()`. `null` khi chưa mở, đã đóng, hoặc
   * `closeOnEscape` tắt (khi đó popover không vào ngăn xếp).
   */
  private releaseLayer: (() => void) | null = null;

  /**
   * Selector cho phần tử nhận được tiêu điểm.
   *
   * `tabindex="-1"` bị loại: đó là dấu hiệu tác giả cố ý đưa phần tử ra khỏi
   * đường Tab. `:disabled` cũng loại — trình duyệt không cho nó nhận tiêu điểm.
   */
  private static readonly FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  /**
   * Phần tử nhận tiêu điểm bên trong `root`, theo thứ tự nhìn thấy.
   *
   * Lọc phần ẩn bằng `[hidden]`/`[aria-hidden]` chứ KHÔNG `offsetParent`:
   * `offsetParent` là `null` với mọi phần tử trong `position: fixed` — mà panel
   * nổi hay dùng đúng kiểu định vị đó — nên danh sách sẽ rỗng và toàn bộ xử lý
   * Tab lặng lẽ không chạy.
   */
  private focusablesIn(root: HTMLElement): HTMLElement[] {
    return [...root.querySelectorAll<HTMLElement>(OlPopover.FOCUSABLE)].filter(
      (el) => !el.closest('[hidden], [aria-hidden="true"]'),
    );
  }

  /**
   * Phần tử nhận tiêu điểm đứng ngay sau `element` trong thứ tự Tab của trang.
   *
   * Loại chính panel ra: nó treo cuối `<body>` nên nếu tính cả thì "phần tử sau
   * nút trigger" lại rơi vào panel vừa đóng.
   */
  private nextFocusableAfter(element: HTMLElement, panel: HTMLElement): HTMLElement | null {
    const all = [...document.body.querySelectorAll<HTMLElement>(OlPopover.FOCUSABLE)].filter(
      (el) => !panel.contains(el) && !el.closest('[hidden], [aria-hidden="true"]'),
    );
    const index = all.indexOf(element);
    return index === -1 ? null : (all[index + 1] ?? null);
  }

  constructor() {


    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build


    this.positioning = inject(OlPositioningService);


    this.destroyRef = inject(DestroyRef);


    this.host = inject(ElementRef<HTMLElement>);


    this.overlayContainer = inject(OlOverlayContainer);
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

    /**
     * Cho Tab đi vào panel, và ra đúng chỗ khi hết.
     *
     * `appendTo="body"` treo panel ra cuối `<body>`, nên trong thứ tự DOM nó
     * nằm SAU toàn bộ nội dung trang. Bàn phím đi theo thứ tự DOM chứ không
     * theo vị trí nhìn thấy — không có xử lý riêng thì Tab từ nút trigger nhảy
     * sang phần tử kế tiếp của trang và panel mở ngay trước mắt không bao giờ
     * tới được. Cùng lỗi đã đo và sửa ở `ol-dropdown`.
     *
     * Popover thường chỉ chứa chữ, nên lỗi này chưa lộ ra ở trang tài liệu (đo
     * 2026-09-25: cả 24 mẫu đều 0 phần tử nhận tiêu điểm). Nhưng hễ ai đặt một
     * nút hay liên kết vào trong, nó hỏng ngay — và hỏng lặng lẽ.
     */
    effect((onCleanup) => {
      const open = this.isOpen();
      const panel = this.panelRef()?.nativeElement;
      const trigger = this.triggerRef()?.nativeElement;
      if (!open || !panel || !trigger) return;

      const onTriggerKeydown = (event: KeyboardEvent) => {
        if (event.key !== 'Tab' || event.shiftKey) return;
        const first = this.focusablesIn(panel)[0];
        if (!first) return;
        event.preventDefault();
        first.focus();
      };

      const onPanelKeydown = (event: KeyboardEvent) => {
        if (event.key !== 'Tab') return;
        const items = this.focusablesIn(panel);
        const index = items.indexOf(document.activeElement as HTMLElement);
        if (index === -1) return;

        // Rời mục cuối: đóng rồi đi tiếp NHƯ THỂ panel chưa mở. Không vòng về
        // đầu — bẫy vòng tròn chỉ đúng cho hộp thoại, không cho lớp nổi cạnh
        // một nút mà người dùng còn muốn đi tiếp.
        if (!event.shiftKey && index === items.length - 1) {
          event.preventDefault();
          this.close();
          (this.nextFocusableAfter(trigger, panel) ?? trigger).focus();
          return;
        }

        // Lùi khỏi mục đầu: về nút trigger, giữ panel mở.
        if (event.shiftKey && index === 0) {
          event.preventDefault();
          trigger.focus();
        }
      };

      trigger.addEventListener('keydown', onTriggerKeydown);
      panel.addEventListener('keydown', onPanelKeydown);
      onCleanup(() => {
        trigger.removeEventListener('keydown', onTriggerKeydown);
        panel.removeEventListener('keydown', onPanelKeydown);
      });
    });

    // Escape đóng popover
    /** Vào ngăn xếp Escape khi mở — chỉ lớp trên cùng đóng. */
    effect((onCleanup) => {
      if (!this.isOpen() || !this.closeOnEscape()) return;
      const release = this.overlayContainer.register(() => {
        this.close();
        this.triggerRef()?.nativeElement.focus();
      });
      this.releaseLayer = release;
      onCleanup(() => {
        // `isOpen` là `model()`: nơi dùng có thể đóng bằng `[(isOpen)]` mà
        // không qua `close()`. Khi đó cũng phải đóng lớp lồng bên trong — xem
        // chú thích ở `close()`. Chỉ khi popover THẬT SỰ đóng: dọn vì
        // `closeOnEscape` đổi trong lúc mở thì không đụng lớp con. Đi qua
        // `close()` thì `release` đã gỡ rồi, `closeAbove` không làm gì.
        if (!untracked(this.isOpen)) this.overlayContainer.closeAbove(release);
        release();
        // Chỉ xoá field nếu nó vẫn là handle CỦA LẦN CHẠY NÀY — `close()` có
        // thể đã gỡ và xoá trước.
        if (this.releaseLayer === release) this.releaseLayer = null;
      });
    });

    // Click ra ngoài đóng popover
    effect((onCleanup) => {
      if (!this.isOpen() || !this.closeOnOutsideClick()) return;
      /**
       * "Trong" hay "ngoài" phải tính theo cây LOGIC, không theo đường DOM —
       * giao cho `OlOverlayContainer.ownsEvent()`.
       *
       * `appendTo="body"` chuyển panel ra `.ol-overlay-container` nên panel
       * không còn là con của host; `.contains()` ra false và click vào chính
       * panel bị coi là click ra ngoài. Kiểm thêm panel của chính mình chỉ
       * chữa được MỘT tầng: `ol-select`, `ol-datepicker` đặt trong popover
       * (cả hai mặc định `appendTo="body"`) cũng treo panel của chúng ra body,
       * không nằm trong host lẫn panel popover. Bấm một lựa chọn hay một ô
       * ngày là popover đóng ngay ở cú `pointerdown` đầu tiên.
       *
       * Trình nghe chạy ở pha CAPTURE, nên `stopPropagation()` bên trong
       * select/datepicker không cứu được — nó chạy trước mọi trình nghe của
       * chúng. `ownsEvent()` lần ngược từ panel bị treo về nơi nó được lấy ra,
       * lồng bao nhiêu tầng cũng tới đúng host. Spec:
       * `popover-nested-overlay.spec.ts`.
       */
      const onPointerDown = (event: Event) => {
        const clickedInside = this.overlayContainer.ownsEvent(this.host.nativeElement, event);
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

    /**
     * Đóng các lớp nổi LỒNG bên trong TRƯỚC khi ẩn popover — xem
     * `OlOverlayContainer.closeAbove()`.
     *
     * Escape đi qua ngăn xếp nên luôn bóc lớp trên cùng trước (datepicker rồi
     * mới tới popover). Nhưng popover còn nhiều đường đóng TRỰC TIẾP: gọi
     * `close()` bằng mã, rời chuột với `trigger="hover"`, bấm lại nút trigger,
     * Tab ra khỏi mục cuối, bấm ra ngoài. Trước đây các đường ấy chỉ ẩn popover;
     * `ol-select` / `ol-datepicker` bên trong (mặc định `appendTo="body"`) đã
     * treo panel ra `.ol-overlay-container` nên vẫn ở lại, và nhảy lên góc
     * trên-trái vì phần tử neo của nó vừa bị gỡ khỏi DOM. Cùng lỗi đã đo trên
     * Chrome ở `ol-dropdown`.
     *
     * Mọi đường đóng kể trên đều đi qua hàm này nên chỉ cần sửa ở đây. Spec:
     * `popover-nested-overlay.spec.ts` (T22–T24).
     *
     * Không bị đóng hai lần: Escape chỉ gọi `close()` của popover khi popover
     * là lớp trên cùng — khi đó `closeAbove` không có gì để đóng.
     */
    this.overlayContainer.closeAbove(this.releaseLayer);
    // Gỡ lớp NGAY, không chờ effect dọn ở lượt change detection sau: trong
    // khoảng chờ đó lớp của popover đã đóng vẫn đứng trong ngăn xếp. Hàm gỡ
    // an toàn khi gọi nhiều lần nên effect gọi lại cũng không sao.
    this.releaseLayer?.();
    this.releaseLayer = null;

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
