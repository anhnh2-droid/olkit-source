import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { computePosition, flip, offset, shift, size, type VirtualElement } from '@floating-ui/dom';
import { OlIcon } from '@edmicro/olkit-icons';
import { OlOverlayContainer } from '@edmicro/olkit/core';
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';

import type {
  DataTableMenuAnchor,
  DataTableMenuItem,
  DataTableMenuPoint,
  DataTableRowMenuCloseEvent,
  DataTableRowMenuCloseReason,
} from './data-table.types';

let nextMenuId = 0;

/** Chừa mép cửa sổ khi lật / dịch panel. */
const VIEWPORT_PADDING = 8;
/** Trần chiều cao tối thiểu: dưới mức này cuộn trong panel còn khó hơn để tràn. */
const MIN_MAX_HEIGHT = 120;

interface MenuItemView {
  item: DataTableMenuItem;
  index: number;
  className: string;
  /** Có vạch ngăn TRƯỚC mục (bỏ ở mục đầu: vạch trên cùng vô nghĩa). */
  separatorBefore: boolean;
}

function isPoint(anchor: DataTableMenuAnchor): anchor is DataTableMenuPoint {
  return typeof (anchor as HTMLElement).getBoundingClientRect !== 'function';
}

/**
 * Menu thao tác của một dòng — MỘT thể hiện dùng chung cho cả bảng.
 *
 * Component ĐIỀU KHIỂN TỪ NGOÀI: mở khi có `anchor` và `items` không rỗng,
 * không tự đóng. Escape, bấm ra ngoài, cuộn, đổi cỡ cửa sổ, Tab → phát
 * `closeRequest`; chọn mục → phát `itemSelect`. Nơi dùng gỡ `anchor` (về
 * `null`) để đóng và tự trả tiêu điểm — `ol-data-table` làm việc đó.
 *
 * Vì sao không mỗi dòng một `ol-dropdown`: 100 dòng là 100 panel, 100 effect
 * định vị và 100 listener `document:click` (`@HostListener` của dropdown) chạy
 * với MỖI cú bấm trên trang. Một panel, đổi neo theo dòng là đủ.
 *
 * Panel treo ra `.ol-overlay-container` (`OlOverlayContainer.attach`) để
 * không bị khung bảng `overflow` cắt, vào ngăn xếp Escape/bấm ngoài
 * (`register`) để chỉ lớp trên cùng đóng, định vị bằng `@floating-ui/dom`
 * (`flip` + `shift`): dòng cuối sát đáy cửa sổ thì menu lật lên.
 */
@Component({
  selector: 'ol-data-table-row-menu',
  standalone: true,
  imports: [OlIcon, OlTooltipDirective],
  templateUrl: './data-table-row-menu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class OlDataTableRowMenu {
  private readonly overlayContainer: OlOverlayContainer;
  private readonly document: Document;

  /** Mục menu. Rỗng = không mở. */
  readonly items = input<DataTableMenuItem[]>([]);
  /** Phần tử neo (nút "⋯") hoặc điểm chuột. `null` = đóng. */
  readonly anchor = input<DataTableMenuAnchor | null>(null);
  /**
   * Phần tử đã mở menu (nút "⋯"). Bấm vào nó KHÔNG tính là bấm ngoài — nút
   * tự bật/tắt menu; tính là ngoài thì menu đóng rồi lại mở ngay.
   */
  readonly opener = input<HTMLElement | null>(null);
  /** Mở bằng bàn phím → đưa tiêu điểm vào mục đầu không bị khoá. */
  readonly autoFocus = input<boolean>(false);
  /**
   * Thiết bị cảm ứng: mục cao ≥ 44px (Apple HIG) thay vì 28px. Theo
   * `(pointer: coarse)`, KHÔNG theo bề ngang khối: cửa sổ hẹp vẫn dùng chuột.
   */
  readonly touch = input<boolean>(false);
  readonly ariaLabel = input<string>('Thao tác');

  /** Người dùng chọn một mục không bị khoá. Menu KHÔNG tự đóng. */
  readonly itemSelect = output<DataTableMenuItem>();
  /** Menu xin đóng (Escape, bấm ngoài, Tab, cuộn, đổi cỡ cửa sổ). */
  readonly closeRequest = output<DataTableRowMenuCloseEvent>();

  readonly menuId = `ol-data-table-row-menu-${nextMenuId++}`;

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  protected readonly open = computed(() => this.anchor() != null && this.items().length > 0);

  protected readonly itemViews = computed<MenuItemView[]>(() => {
    const touch = this.touch();
    return this.items().map((item, index) => ({
      item,
      index,
      separatorBefore: !!item.divider && index > 0,
      className: [
        // Hình học theo Dropdown Menu của ReUI/shadcn, giống `ol-dropdown-item`:
        // cao 28px, icon 16px cách chữ 6px, chữ 14px thường, dòng sát nhau.
        'flex w-full shrink-0 items-center gap-1.5 rounded px-2 py-1 text-left text-sm whitespace-nowrap',
        touch ? 'min-h-11' : '',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand',
        item.disabled
          ? // KHÔNG `pointer-events-none` như `ol-dropdown-item`: mục khoá
            // phải nhận rê chuột để hiện tooltip lý do.
            'cursor-not-allowed text-fg-disabled'
          : item.danger
            ? 'cursor-pointer text-fg-danger hover:bg-danger-soft focus:bg-danger-soft'
            : 'cursor-pointer text-heading hover:bg-menu-highlight focus:bg-menu-highlight',
      ]
        .filter(Boolean)
        .join(' '),
    }));
  });

  /** Panel đang treo ở overlay container: hàm trả về chỗ cũ. */
  private detachPanel: (() => void) | null = null;
  private attachedPanel: HTMLElement | null = null;
  /** Hàm rời ngăn xếp Escape / bấm ngoài. */
  private releaseLayer: (() => void) | null = null;
  private layerCloseReason: DataTableRowMenuCloseReason = 'escape';
  private releaseWindowListeners: (() => void) | null = null;
  /** Đánh số lần định vị: kết quả `computePosition` cũ về muộn thì bỏ. */
  private positionToken = 0;
  /** Neo đã đưa tiêu điểm vào panel — mỗi lần mở chỉ một lần. */
  private focusedFor: DataTableMenuAnchor | null = null;

  constructor() {
    this.overlayContainer = inject(OlOverlayContainer);
    this.document = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);

    effect(() => {
      const panel = this.panel()?.nativeElement;
      const anchor = this.anchor();
      // Đọc để định vị lại khi đổi mục (panel đổi cỡ).
      this.items();
      const autoFocus = this.autoFocus();
      untracked(() => {
        if (!panel || !anchor || !this.open()) {
          this.teardown();
          return;
        }
        this.setup(panel);
        // Đưa tiêu điểm SAU khi định vị: panel mới bị `visibility: hidden` tới
        // lúc có toạ độ, mà Chromium bỏ qua `focus()` lên phần tử ẩn — gọi
        // đồng bộ ở đây thì tiêu điểm kẹt lại ở nút "⋯" / dòng.
        this.position(panel, anchor, autoFocus && this.focusedFor !== anchor);
      });
    });

    destroyRef.onDestroy(() => this.teardown());
  }

  /** Gắn panel ra overlay, vào ngăn xếp, nghe cuộn/đổi cỡ — mỗi panel một lần. */
  private setup(panel: HTMLElement): void {
    if (this.attachedPanel !== panel) {
      this.teardown();
      this.attachedPanel = panel;
      // Gắn TRƯỚC khi đo: floating-ui đo theo vị trí thật trong DOM.
      this.detachPanel = this.overlayContainer.attach(panel);
    }

    // Ngăn xếp dùng CHUNG một hàm đóng cho Escape và bấm ngoài; hai vị từ
    // `escape` / `clickOutside` chạy ngay trước hàm đóng nên ghi lại lý do ở đó.
    this.releaseLayer ??= this.overlayContainer.register(
      () => this.requestClose(this.layerCloseReason),
      (target) => this.containsTarget(target),
      {
        escape: () => {
          this.layerCloseReason = 'escape';
          return true;
        },
        clickOutside: () => {
          this.layerCloseReason = 'outside';
          return true;
        },
      },
    );

    if (!this.releaseWindowListeners) {
      const view = this.document.defaultView;
      if (!view) return;
      // Neo cố định theo cửa sổ (điểm chuột, nút trong khung cuộn) nên cuộn ở
      // đâu cũng làm menu lệch chỗ: đóng. Trừ cuộn bên TRONG panel (danh sách
      // dài có thanh cuộn riêng). `capture` để bắt cả khung cuộn con — sự
      // kiện `scroll` không nổi bọt.
      const onScroll = (event: Event) => {
        const target = event.target;
        if (target instanceof Node && this.attachedPanel?.contains(target)) return;
        this.requestClose('scroll');
      };
      const onResize = () => this.requestClose('resize');
      // Chuột phải chỗ khác (ngoài panel): đóng; nếu đó là một dòng có menu
      // thì bảng mở lại ở chỗ mới ngay sau đó.
      const onContextMenu = (event: MouseEvent) => {
        if (this.containsTarget(event.target)) return;
        this.requestClose('outside');
      };
      view.addEventListener('scroll', onScroll, { capture: true, passive: true });
      view.addEventListener('resize', onResize);
      this.document.addEventListener('contextmenu', onContextMenu, true);
      this.releaseWindowListeners = () => {
        view.removeEventListener('scroll', onScroll, { capture: true });
        view.removeEventListener('resize', onResize);
        this.document.removeEventListener('contextmenu', onContextMenu, true);
      };
    }
  }

  private teardown(): void {
    this.positionToken++;
    this.focusedFor = null;
    this.releaseLayer?.();
    this.releaseLayer = null;
    this.releaseWindowListeners?.();
    this.releaseWindowListeners = null;
    // View đã gỡ panel khỏi DOM trước (huỷ component) thì đừng trả nó về:
    // gắn lại một nút chết vào host là rò rỉ.
    if (this.attachedPanel?.isConnected) this.detachPanel?.();
    else if (this.attachedPanel) this.overlayContainer.fadeOut(this.attachedPanel);
    this.detachPanel = null;
    this.attachedPanel = null;
  }

  private containsTarget(target: EventTarget | null): boolean {
    if (!(target instanceof Node)) return false;
    if (this.attachedPanel?.contains(target)) return true;
    const opener = this.opener();
    return !!opener && opener.contains(target);
  }

  private requestClose(reason: DataTableRowMenuCloseReason, shiftKey = false): void {
    if (!this.open()) return;
    this.closeRequest.emit({ reason, shiftKey });
  }

  private position(panel: HTMLElement, anchor: DataTableMenuAnchor, focusFirst: boolean): void {
    const token = ++this.positionToken;
    const reference: HTMLElement | VirtualElement = isPoint(anchor)
      ? {
          getBoundingClientRect: () => ({
            x: anchor.x,
            y: anchor.y,
            left: anchor.x,
            top: anchor.y,
            right: anchor.x,
            bottom: anchor.y,
            width: 0,
            height: 0,
          }),
        }
      : anchor;

    // Ẩn tới khi có toạ độ: không nháy ở góc trên-trái một khung hình.
    if (!panel.dataset['placement']) panel.style.visibility = 'hidden';

    // Phải `fixed` TRƯỚC khi đo: khung treo rộng 0px, để tĩnh thì panel bị ép về
    // `min-width` (đo 160px, thật 174px) và mép phải lồi ra ngoài nút "⋯".
    if (panel.style.position !== 'fixed')
      Object.assign(panel.style, { position: 'fixed', left: '0', top: '0' });

    void computePosition(reference, panel, {
      strategy: 'fixed',
      // Nút "⋯" ở mép phải dòng → căn mép phải; điểm chuột → mọc từ con trỏ.
      placement: isPoint(anchor) ? 'bottom-start' : 'bottom-end',
      middleware: [
        offset(4),
        flip({ padding: VIEWPORT_PADDING, fallbackStrategy: 'bestFit' }),
        shift({ padding: VIEWPORT_PADDING }),
        size({
          padding: VIEWPORT_PADDING,
          apply({ availableHeight }) {
            panel.style.maxHeight = `${Math.max(MIN_MAX_HEIGHT, Math.floor(availableHeight))}px`;
          },
        }),
      ],
    }).then(({ x, y, placement }) => {
      if (token !== this.positionToken) return;
      Object.assign(panel.style, {
        left: `${x}px`,
        top: `${y}px`,
        visibility: '',
      });
      panel.dataset['placement'] = placement;
      if (focusFirst && this.open() && this.anchor() === anchor) this.focusFirstFor(anchor);
    });
  }

  /**
   * Vào mục đầu không khoá. Chỉ ghi nhớ "đã focus cho neo này" khi tiêu điểm
   * THẬT SỰ tới mục — lần định vị sau (đổi mục) còn thử lại được.
   */
  private focusFirstFor(anchor: DataTableMenuAnchor): void {
    const element = this.itemElements()[this.firstEnabledIndex()];
    if (!element) return;
    element.focus({ preventScroll: true });
    if (this.document.activeElement === element) this.focusedFor = anchor;
  }

  // ---- Bàn phím ----

  private itemElements(): HTMLElement[] {
    const panel = this.panel()?.nativeElement;
    return panel ? [...panel.querySelectorAll<HTMLElement>('[role="menuitem"]')] : [];
  }

  private firstEnabledIndex(): number {
    const index = this.items().findIndex((item) => !item.disabled);
    return index === -1 ? 0 : index;
  }

  private focusItem(index: number): void {
    const element = this.itemElements()[index];
    // `preventScroll`: focus làm cuộn trang → sự kiện `scroll` → menu tự đóng.
    element?.focus({ preventScroll: true });
  }

  private currentIndex(): number {
    const active = this.document.activeElement;
    return this.itemElements().findIndex((el) => el === active);
  }

  /**
   * ↑/↓ vòng, Home/End, Enter/Space chọn, Tab xin đóng (nơi dùng trả tiêu
   * điểm rồi đi tiếp). Mục khoá VẪN nhận tiêu điểm — theo WAI-ARIA APG, để
   * người dùng bàn phím còn nghe được lý do khoá — nhưng không chọn được.
   */
  protected onKeydown(event: KeyboardEvent): void {
    const count = this.items().length;
    if (!count) return;
    const current = this.currentIndex();
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusItem(current === -1 ? 0 : (current + 1) % count);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusItem(current === -1 ? count - 1 : (current - 1 + count) % count);
        break;
      case 'Home':
        event.preventDefault();
        this.focusItem(0);
        break;
      case 'End':
        event.preventDefault();
        this.focusItem(count - 1);
        break;
      case 'Enter':
      case ' ':
        // Chặn mặc định: nút gốc cũng tự "click" với Enter/Space → chọn 2 lần.
        event.preventDefault();
        if (current !== -1) this.select(this.items()[current]);
        break;
      case 'Tab':
        event.preventDefault();
        this.requestClose('tab', event.shiftKey);
        break;
    }
  }

  protected onItemClick(item: DataTableMenuItem): void {
    this.select(item);
  }

  private select(item: DataTableMenuItem | undefined): void {
    if (!item || item.disabled) return;
    this.itemSelect.emit(item);
  }
}
