import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';

/** Một mục trong menu thả xuống. */
export interface OlMenubarItem {
  id: string;
  label: string;
  /** Chữ phụ bên phải: phím tắt, ví dụ "⌘S". */
  shortcut?: string;
  disabled?: boolean;
  /** Kẻ ngăn NGAY TRƯỚC mục này. */
  separatorBefore?: boolean;
}

/** Một menu trên thanh: nhãn trên thanh + danh sách mục. */
export interface OlMenubarMenu {
  id: string;
  label: string;
  items: OlMenubarItem[];
  disabled?: boolean;
}

/**
 * Thanh menu kiểu ứng dụng để bàn — Tệp · Sửa · Xem.
 *
 * Chưa có node Figma — dựng theo design system, dùng lại cách trình bày của
 * `ol-dropdown-item`.
 *
 * ## Khác `ol-dropdown` ở ba điểm, và đó là lý do có component riêng
 *
 * 1. **Mở một menu rồi RÊ sang menu kế là mở luôn**, không phải bấm lại. Đây
 *    là hành vi người dùng đã quen từ phần mềm để bàn; thiếu nó thì thanh menu
 *    chỉ là mấy cái dropdown đặt cạnh nhau.
 * 2. **Mũi tên trái/phải đi giữa các menu**, lên/xuống đi trong menu đang mở.
 *    WAI-ARIA quy định `role="menubar"` phải làm vậy.
 * 3. **Một menu mở thì menu khác đóng** — không bao giờ có hai panel cùng lúc.
 *
 * ## Vì sao KHÔNG treo panel ra `<body>`
 *
 * Thanh menu thường nằm ngay dưới tiêu đề cửa sổ, không bị `overflow: hidden`
 * cắt như dropdown trong bảng. Giữ panel trong cây DOM thì Tab đi vào được tự
 * nhiên, không phải xử lý riêng như `ol-dropdown` đã phải làm.
 *
 * ## Lưu ý khi viết test
 *
 * Rê chuột giữa các menu cần bố cục thật để tính vị trí. jsdom không có, nên
 * spec khoá phần bàn phím và trạng thái mở/đóng; hành vi rê nghiệm thu trên
 * trình duyệt.
 */
@Component({
  selector: 'ol-menubar',
  standalone: true,
  templateUrl: './menubar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class OlMenubar {
  private readonly elementRef: ElementRef;
  private readonly destroyRef: DestroyRef;
  private readonly overlayContainer: OlOverlayContainer;

  readonly menus = input<OlMenubarMenu[]>([]);
  readonly ariaLabel = input<string>('Thanh menu ứng dụng');

  /** `id` của menu đang mở. Rỗng nghĩa là không menu nào mở. */
  private readonly openId = signal<string>('');
  readonly openMenuId = this.openId.asReadonly();

  readonly itemSelect = output<{ menu: OlMenubarMenu; item: OlMenubarItem }>();

  private releaseEscape: (() => void) | null = null;

  constructor() {


    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build


    this.elementRef = inject(ElementRef);


    this.destroyRef = inject(DestroyRef);


    this.overlayContainer = inject(OlOverlayContainer);
    this.destroyRef.onDestroy(() => this.closeAll());
  }

  protected toggle(menu: OlMenubarMenu): void {
    if (menu.disabled) return;
    this.openId() === menu.id ? this.closeAll() : this.open(menu.id);
  }

  /**
   * Rê sang menu khác khi ĐANG có menu mở thì mở luôn menu đó.
   *
   * Không mở khi chưa menu nào mở — nếu không, lướt chuột ngang thanh là bung
   * ra một panel người dùng không định mở.
   */
  protected onMenuHover(menu: OlMenubarMenu): void {
    if (!this.openId() || menu.disabled) return;
    this.open(menu.id);
  }

  private open(id: string): void {
    this.openId.set(id);
    // Vào ngăn xếp Escape — chỉ lớp trên cùng đóng, nên menubar trong modal
    // không kéo modal đóng theo.
    // Truyền cả `contains` để ngăn xếp tự lo việc bấm ra ngoài — không tự gắn
    // `document:click` nữa. Lớp nổi nào tự nghe thì một cú bấm nền đóng luôn
    // mọi lớp; ngăn xếp biết cú bấm thuộc lớp nào nên chỉ đóng đúng cái cần.
    this.releaseEscape ??= this.overlayContainer.register(
      () => this.closeAll(),
      (target) => (this.elementRef.nativeElement as HTMLElement).contains(target as Node | null),
    );
  }

  private closeAll(): void {
    this.openId.set('');
    this.releaseEscape?.();
    this.releaseEscape = null;
  }

  protected onItemClick(menu: OlMenubarMenu, item: OlMenubarItem): void {
    if (item.disabled) return;
    this.itemSelect.emit({ menu, item });
    this.closeAll();
  }

  /**
   * Mũi tên trái/phải đi giữa các menu — WAI-ARIA quy định cho `role="menubar"`.
   *
   * Vòng lại đầu khi tới cuối: thanh menu là một dải kín, không phải danh sách
   * có điểm dừng. Người dùng nhấn phải liên tục thì quay về menu đầu.
   *
   * Dùng `(keydown)` trần rồi tự lọc phím vì thẻ đã có `(click)` — hai listener
   * khác kiểu sự kiện trên cùng thẻ thì Angular suy `$event` theo cái đầu.
   */
  protected onTriggerKeydown(event: KeyboardEvent, index: number): void {
    const list = this.menus();
    let next: number | null = null;

    if (event.key === 'ArrowRight') next = this.nextEnabled(index, 1);
    else if (event.key === 'ArrowLeft') next = this.nextEnabled(index, -1);
    else if (event.key === 'Home') next = this.nextEnabled(-1, 1);
    else if (event.key === 'End') next = this.nextEnabled(list.length, -1);
    else if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.open(list[index].id);
      return;
    } else return;

    if (next === null) return;

    event.preventDefault();
    const host = this.elementRef.nativeElement as HTMLElement;
    const buttons = host.querySelectorAll<HTMLElement>('[role="menuitem"][aria-haspopup]');
    buttons[next]?.focus();

    // Đang mở menu nào thì chuyển menu luôn — giống rê chuột.
    if (this.openId()) this.open(list[next].id);
  }

  /**
   * Menu kế tiếp **còn dùng được** theo hướng `step`, vòng lại khi tới biên.
   *
   * Phải bỏ qua menu `disabled`: nút gốc có thuộc tính `disabled` nên
   * `.focus()` trên nó KHÔNG có tác dụng nào — tiêu điểm đứng nguyên chỗ cũ và
   * người dùng tưởng bàn phím hỏng. Spec bắt đúng lỗi này khi menu cuối bị vô
   * hiệu: nhấn End là tiêu điểm rơi về `<body>`.
   *
   * Trả `null` khi KHÔNG có menu nào dùng được — lúc đó không `preventDefault`,
   * để phím về lại hành vi mặc định của trình duyệt.
   *
   * Nhận `from` ngoài dải (-1 hoặc `length`) để Home/End dùng chung một phép:
   * Home là "từ trước mục đầu, đi sang phải", End là "từ sau mục cuối, đi sang
   * trái".
   */
  private nextEnabled(from: number, step: number): number | null {
    const list = this.menus();
    for (let k = 1; k <= list.length; k++) {
      const i = (((from + step * k) % list.length) + list.length) % list.length;
      if (!list[i].disabled) return i;
    }
    return null;
  }

  protected triggerClasses(menu: OlMenubarMenu): string {
    const active = this.openId() === menu.id;

    // Gom vào MỘT chuỗi: hai class nền cùng lúc thì trình duyệt chọn theo thứ
    // tự luật trong file CSS chứ không theo thứ tự viết.
    const state = menu.disabled
      ? 'text-body-subtle opacity-50 cursor-not-allowed'
      : active
        ? 'bg-neutral-secondary text-heading'
        : 'text-body hover:bg-neutral-secondary cursor-pointer';

    return `rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-subtle ${state}`;
  }

  protected itemClasses(item: OlMenubarItem): string {
    const state = item.disabled
      ? 'text-body-subtle opacity-50 cursor-not-allowed'
      : 'text-body hover:bg-neutral-secondary cursor-pointer';
    return `flex w-full items-center justify-between gap-6 rounded px-3 py-1.5 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-subtle ${state}`;
  }

  protected readonly hasMenus = computed(() => this.menus().length > 0);
}
