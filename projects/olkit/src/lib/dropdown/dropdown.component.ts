import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { OlPositioningService } from '../shared/services/positioning.service';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';

export type DropdownPlacement =
  | 'bottom'
  | 'top'
  | 'left'
  | 'right'
  | 'bottom-start'
  | 'bottom-end'
  | 'top-start'
  | 'top-end'
  /** Mở sang bên, căn mép trên / dưới theo nút — vd. menu tài khoản ở đáy sidebar (`right-end`). */
  | 'right-start'
  | 'right-end'
  | 'left-start'
  | 'left-end';
/**
 * `context` là menu chuột phải. Nó KHÔNG neo vào nút trigger như hai kiểu kia
 * mà neo vào chỗ con trỏ — nên có thêm một mốc ẩn 0×0 di chuyển theo chuột.
 */
export type DropdownTrigger = 'click' | 'hover' | 'context';
export type DropdownAutoClose = boolean | 'inside' | 'outside';

let nextDropdownId = 0;
const HOVER_HIDE_DELAY_MS = 150;

@Component({
  selector: 'ol-dropdown',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './dropdown.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'relative inline-block text-left',
  },
  providers: [
    provideOlIcons({
      'chevron-down': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m6 9l6 6l6-6"/></svg>',
    }),
  ],
})
export class OlDropdown {
  private readonly elementRef: ElementRef;
  private readonly destroyRef: DestroyRef;
  private readonly positioning: OlPositioningService;

  private readonly uid = nextDropdownId++;
  readonly buttonId = `ol-dropdown-button-${this.uid}`;
  readonly menuId = `ol-dropdown-menu-${this.uid}`;

  private readonly triggerButtonRef = viewChild<ElementRef<HTMLButtonElement>>('triggerButton');
  private readonly menuRef = viewChild<ElementRef<HTMLElement>>('menu');
  private readonly cursorAnchorRef = viewChild<ElementRef<HTMLElement>>('cursorAnchor');

  private hideTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private readonly overlayContainer: OlOverlayContainer;
  private cleanupAutoUpdate: (() => void) | null = null;
  /** Hàm trả menu về chỗ cũ khi đóng. */
  private detachMenu: (() => void) | null = null;
  /** Hàm gỡ khỏi ngăn xếp Escape. `null` khi đang đóng. */
  private releaseEscape: (() => void) | null = null;
  /** Hàm gỡ listener Tab trên panel. `null` khi đang đóng. */
  private releaseMenuKeydown: (() => void) | null = null;

  readonly label = input<string | null>(null);
  readonly isOpen = model<boolean>(false);
  /**
   * Đẩy menu ra `<body>` thay vì để trong cây DOM của component.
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

  readonly placement = input<DropdownPlacement>('bottom-start');
  /**
   * Khoảng cách (px) từ nút tới panel. Mặc định 8. Tăng khi nút nằm thụt
   * trong một khung mà panel phải mọc RA NGOÀI khung — vd. thẻ tài khoản trong
   * `ol-app-nav` (đệm 20px) mở sang phải phải vượt qua mép sidebar.
   */
  readonly offset = input<number>(8);
  readonly trigger = input<DropdownTrigger>('click');
  readonly autoClose = input<DropdownAutoClose>(true);
  readonly disabled = input<boolean>(false);
  readonly triggerClass = input<string>('');
  readonly menuClass = input<string>('');

  readonly opened = output<void>();
  readonly closed = output<void>();

  constructor() {


    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build


    this.elementRef = inject(ElementRef);


    this.destroyRef = inject(DestroyRef);


    this.positioning = inject(OlPositioningService);


    this.overlayContainer = inject(OlOverlayContainer);
    // Định vị thật bằng floating-ui thay vì class tĩnh top-full/left-0.
    // Class tĩnh khiến menu gần mép màn hình bị cắt; flip + shift sẽ tự lật
    // hoặc dịch menu vào trong viewport.
    effect(() => {
      const open = this.isOpen();
      const reference = this.anchorElement();
      const floating = this.menuRef()?.nativeElement;

      this.stopAutoUpdate();
      if (!open || !reference || !floating) {
        // Rời ngăn xếp Escape khi đóng.
        this.releaseEscape?.();
        this.releaseEscape = null;
        // Gỡ listener Tab. Phải ở ĐÂY chứ không trong `stopAutoUpdate()`: hàm
        // đó chạy đầu MỖI lần effect, kể cả những lần chỉ đổi vị trí — gỡ ở đó
        // thì listener bị tháo giữa chừng và không gắn lại kịp.
        this.releaseMenuKeydown?.();
        this.releaseMenuKeydown = null;
        return;
      }

      // Vào ngăn xếp Escape — chỉ lớp trên cùng đóng, nên dropdown mở trong
      // modal không còn kéo modal đóng theo.
      this.releaseEscape ??= this.overlayContainer.register(() => {
        this.hide();
        this.triggerElement()?.focus();
      });

      // Gắn ra body TRƯỚC khi định vị: floating-ui đo theo vị trí thật trong
      // DOM, đổi cha sau khi tính toạ độ là lệch chỗ.
      if (this.appendTo() === 'body' && !this.detachMenu) {
        this.detachMenu = this.overlayContainer.attach(floating);
      }

      // Nghe Tab bằng addEventListener chứ KHÔNG `(keydown)` trong template:
      // ruột panel tới qua `<ng-content>`, mà nội dung chiếu giữ ngữ cảnh DOM
      // của nơi KHAI BÁO nó, không phải của template này — nên sự kiện từ ruột
      // không bao giờ chạm listener khai trong `dropdown.component.html`. Đo
      // 2026-09-25: `defaultPrevented` vẫn false sau khi bong bóng xong.
      if (!this.releaseMenuKeydown) {
        const onKeydown = (event: KeyboardEvent) => this.onMenuKeydown(event);
        floating.addEventListener('keydown', onKeydown);
        this.releaseMenuKeydown = () => floating.removeEventListener('keydown', onKeydown);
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

    this.destroyRef.onDestroy(() => {
      this.clearHideTimeout();
      this.stopAutoUpdate();
    });
  }

  /**
   * Neo để đo vị trí: với menu chuột phải là mốc ẩn đặt tại con trỏ, còn lại là
   * nút trigger, không có nút thì chính host.
   *
   * Phải là HTMLElement thật vì `OlPositioningService.computeAndApply` nhận
   * HTMLElement chứ không nhận toạ độ. Dựng mốc ẩn ở đây gọn hơn và không đụng
   * vào service mà năm component khác đang dùng chung.
   */
  private anchorElement(): HTMLElement {
    if (this.trigger() === 'context') {
      const cursor = this.cursorAnchorRef()?.nativeElement;
      if (cursor) return cursor;
    }
    return this.triggerButtonRef()?.nativeElement ?? this.elementRef.nativeElement;
  }

  private stopAutoUpdate(): void {
    this.cleanupAutoUpdate?.();
    this.cleanupAutoUpdate = null;
    this.detachMenu?.();
    this.detachMenu = null;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen()) return;

    /**
     * Phải kiểm CẢ PANEL, không chỉ host — cùng lỗi với năm component kia,
     * xem chú thích đầy đủ ở `append-to-body-click-outside.spec.ts`.
     *
     * `appendTo="body"` chuyển panel ra `.ol-overlay-container` nên panel
     * không còn là con của host; `.contains()` ra false và click vào chính
     * panel bị coi là click ra ngoài.
     */
    const path = event.composedPath();
    const menuEl = this.menuRef()?.nativeElement;
    const clickedInside =
      path.includes(this.elementRef.nativeElement) || (!!menuEl && path.includes(menuEl));
    const ac = this.autoClose();

    if (!clickedInside) {
      if (ac === true || ac === 'outside') {
        this.hide();
      }
      return;
    }

    // Click bên trong: chỉ đóng khi bấm vào một mục của menu, không đóng khi
    // bấm vào trigger (toggle() đã xử lý) hay vùng trống của menu.
    // Trước đây nhánh này rỗng nên autoClose='inside' được khai nhưng vô tác dụng.
    if (ac === true || ac === 'inside') {
      const target = event.target as HTMLElement | null;
      const menuEl = this.menuRef()?.nativeElement;
      if (
        target &&
        menuEl?.contains(target) &&
        target.closest('ol-dropdown-item, [role="menuitem"]')
      ) {
        this.hide();
      }
    }
  }

  /** Toạ độ con trỏ lần bấm chuột phải gần nhất, đổ vào mốc ẩn. */
  readonly cursorX = signal(0);
  readonly cursorY = signal(0);

  onContextMenu(event: MouseEvent): void {
    if (this.trigger() !== 'context' || this.disabled()) return;

    // Chặn menu mặc định của trình duyệt, nếu không hai menu chồng lên nhau.
    event.preventDefault();

    this.cursorX.set(event.clientX);
    this.cursorY.set(event.clientY);

    // Đang mở sẵn mà bấm chỗ khác thì phải nhảy sang chỗ mới, không phải đóng.
    if (this.isOpen()) this.hide();
    this.show();
  }

  /**
   * Chuột trái không mở menu chuột phải. Trước đây template gọi thẳng
   * `toggle()`, nên nếu không chặn thì kiểu `context` sẽ mở bằng cả hai nút.
   */
  onTriggerClick(): void {
    if (this.trigger() === 'context') return;
    this.toggle();
  }

  onMouseEnter(): void {
    if (this.disabled()) return;
    if (this.trigger() === 'hover') {
      this.clearHideTimeout();
      this.show();
    }
  }

  onMouseLeave(): void {
    if (this.trigger() === 'hover') {
      this.clearHideTimeout();
      this.hideTimeoutId = setTimeout(() => {
        this.hideTimeoutId = null;
        this.hide();
      }, HOVER_HIDE_DELAY_MS);
    }
  }

  /**
   * Danh sách phần tử nhận được tiêu điểm, theo thứ tự nhìn thấy.
   *
   * `tabindex="-1"` bị loại: đó là dấu hiệu tác giả cố ý đưa phần tử ra khỏi
   * đường Tab. `:disabled` cũng loại — trình duyệt không cho nó nhận tiêu điểm.
   *
   * Lọc phần ẩn bằng `[hidden]`/`[aria-hidden]` chứ KHÔNG `offsetParent`:
   * `offsetParent` là `null` với mọi phần tử trong `position: fixed`, và luôn
   * `null` trong jsdom — dùng nó thì danh sách rỗng, hàm thoát sớm, và toàn bộ
   * xử lý Tab lặng lẽ không chạy. Đã mắc: spec đỏ 3 ca trong khi trình duyệt
   * thật vẫn đúng, vì hai môi trường cho `offsetParent` khác nhau.
   */
  private focusableItems(): HTMLElement[] {
    const menu = this.menuRef()?.nativeElement;
    if (!menu) return [];

    return [
      ...menu.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ].filter((el) => !el.closest('[hidden], [aria-hidden="true"]'));
  }

  /**
   * Nút mở panel, kể cả khi nơi dùng tự khai qua slot `[trigger]`.
   *
   * `triggerButtonRef` CHỈ có giá trị với nút mặc định của component — hai
   * nhánh `@if` trong template vẽ ra nó. Nơi dùng truyền nút riêng qua
   * `<ng-content select="[trigger]">` thì cả hai nhánh đều không chạy và ref
   * là `undefined`. Đo 2026-09-25: header onluyenv4 (streak, chuông) đều dùng
   * nút slot, nên mọi xử lý bám vào ref đó lặng lẽ không chạy — gồm cả việc
   * trả tiêu điểm về nút sau khi Escape, vốn có từ trước.
   *
   * Nên tìm nút thật trong cây DOM của host khi không có ref.
   */
  private triggerElement(): HTMLElement | null {
    const fromRef = this.triggerButtonRef()?.nativeElement;
    if (fromRef) return fromRef;

    const host = this.elementRef.nativeElement as HTMLElement;
    return host.querySelector<HTMLElement>(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    );
  }

  /**
   * Phần tử nhận tiêu điểm đứng ngay sau `element` trong thứ tự Tab của trang.
   *
   * Quét từ `<body>` và loại chính panel ra: panel treo cuối `<body>` nên nếu
   * tính cả nó thì "phần tử sau nút trigger" lại rơi vào panel vừa đóng.
   */
  private nextFocusableAfter(element: HTMLElement): HTMLElement | null {
    const menu = this.menuRef()?.nativeElement;
    const all = [
      ...document.body.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ].filter((el) => !menu?.contains(el) && !el.closest('[hidden], [aria-hidden="true"]'));

    const index = all.indexOf(element);
    return index === -1 ? null : (all[index + 1] ?? null);
  }

  /**
   * Tab từ nút trigger khi panel đang mở → nhảy VÀO mục đầu panel.
   *
   * Vì sao cần: `appendTo="body"` treo panel ra cuối `<body>`, nên trong thứ
   * tự DOM nó nằm SAU toàn bộ nội dung trang. Bàn phím đi theo thứ tự DOM chứ
   * không theo vị trí nhìn thấy, nên Tab từ nút trigger nhảy sang phần tử kế
   * tiếp trong header rồi xuống thân trang — panel mở ngay trước mắt mà không
   * bao giờ tới được. Đo 2026-09-25: 8 lượt Tab, không lượt nào vào panel.
   *
   * KHÔNG cuốn tiêu điểm lúc mở: người dùng chuột không cần, và nhảy tiêu điểm
   * khi họ chưa yêu cầu là cướp quyền điều khiển. Chỉ khi họ chủ động nhấn Tab
   * mới dẫn vào — đúng lúc họ đang tìm đường đi tiếp.
   *
   * Shift+Tab bỏ qua: người dùng đang muốn lùi RA, giữ họ lại là bẫy.
   */
  onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || event.shiftKey || !this.isOpen()) return;

    const first = this.focusableItems()[0];
    if (!first) return;

    event.preventDefault();
    first.focus();
  }

  /**
   * Tab BÊN TRONG panel — giữ đường đi liền mạch với chỗ panel đang hiện.
   *
   * Panel nằm cuối `<body>` nên nếu để trình duyệt tự xử, Tab ở mục cuối sẽ
   * rơi xuống phần tử sau panel trong DOM (thường là hết trang), còn Shift+Tab
   * ở mục đầu nhảy ngược lên thân trang — cả hai đều bỏ qua nút trigger, tức
   * người dùng mất mốc quay về.
   *
   * KHÔNG bẫy vòng tròn như hộp thoại: chuẩn WAI-ARIA cho menu quy định Tab
   * phải THOÁT được ra trang. Nên:
   *
   * - Tab ở mục CUỐI → đóng panel, trả tiêu điểm về nút trigger rồi để trình
   *   duyệt đi tiếp bình thường (phần tử sau nút trong header)
   * - Shift+Tab ở mục ĐẦU → về thẳng nút trigger, panel vẫn mở để người dùng
   *   còn thấy mình vừa rời khỏi đâu
   *
   * Giữa các mục thì không can thiệp — panel là một khối liền trong DOM nên
   * trình duyệt tự đi đúng.
   */
  onMenuKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || !this.isOpen()) return;

    const items = this.focusableItems();
    if (!items.length) return;

    const current = document.activeElement as HTMLElement | null;
    const index = current ? items.indexOf(current) : -1;
    if (index === -1) return;

    const trigger = this.triggerElement();

    if (!event.shiftKey && index === items.length - 1) {
      // Rời khỏi mục cuối: đóng panel rồi đi tiếp NHƯ THỂ panel chưa từng mở,
      // tức sang phần tử ngay sau nút trigger.
      //
      // Phải tự tìm và focus, không thể chỉ `trigger.focus()` rồi thả cho
      // trình duyệt: sự kiện Tab đang phát từ phần tử TRONG PANEL, nên trình
      // duyệt tính bước kế tiếp từ panel — mà panel nằm cuối `<body>` nên bước
      // đó rơi xuống tận thân trang. Đo được: nhảy thẳng vào menu trái, bỏ qua
      // hai nút còn lại trong header.
      if (!trigger) return;
      event.preventDefault();
      this.hide();

      const next = this.nextFocusableAfter(trigger);
      (next ?? trigger).focus();
      return;
    }

    if (event.shiftKey && index === 0) {
      // Lùi khỏi mục đầu: về nút trigger. Chặn ở đây vì nếu không, trình duyệt
      // lùi tiếp vào thân trang — bỏ qua chính nút vừa mở panel.
      if (!trigger) return;
      event.preventDefault();
      trigger.focus();
    }
  }

  show(): void {
    if (this.disabled()) return;
    if (!this.isOpen()) {
      this.isOpen.set(true);
      this.opened.emit();
    }
  }

  hide(): void {
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.closed.emit();
    }
  }

  toggle(): void {
    if (this.disabled()) return;
    if (this.isOpen()) {
      this.hide();
    } else {
      this.show();
    }
  }

  private clearHideTimeout(): void {
    if (this.hideTimeoutId !== null) {
      clearTimeout(this.hideTimeoutId);
      this.hideTimeoutId = null;
    }
  }
}
