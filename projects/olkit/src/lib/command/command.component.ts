import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { OlEmpty } from '../empty/empty.component';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { OlFocusTrapService } from '../shared/services/focus-trap.service';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';
import { stripDiacritics } from '../shared/text/strip-diacritics';

/** Một lệnh trong bảng. `keywords` để tìm được bằng từ khác với chữ hiển thị. */
export interface CommandItem {
  id: string;
  label: string;
  icon?: string;
  /** Chữ phụ bên phải: đường dẫn, phím tắt, phân loại. */
  hint?: string;
  keywords?: string[];
  disabled?: boolean;
}

export interface CommandGroup {
  label: string;
  items: CommandItem[];
}

/** Bỏ dấu tiếng Việt — nay ở `shared/text`, export lại để giữ API công khai. */
export { stripDiacritics };

/**
 * @deprecated Dùng `stripDiacritics`. Giữ lại vì hàm này ĐÃ publish trong
 * `@edmicro/olkit@1.1.1` (kiểm bằng `npm pack` rồi đọc `types/*.d.ts` — có
 * trong danh sách export), bỏ đi là breaking change cho consumer.
 */
export const boDau = stripDiacritics;

/**
 * Bảng lệnh ⌘K — gõ để tìm rồi nhảy thẳng tới nơi cần.
 *
 * Chưa có node Figma. Lý do viết: docs app đã có ô tìm kiếm kèm nhãn ⌘K trên
 * thanh đầu trang, nhưng chú thích trong mã ghi thẳng "Search bar mockup" —
 * `<input>` đó không có một binding nào (0 binding, trong khi cùng file có 24
 * chỗ khác thì có). Giao diện hứa một phím tắt không tồn tại.
 *
 * Lọc theo chữ ĐÃ BỎ DẤU cả hai phía, nên gõ "dang nhap" ra "Đăng nhập".
 *
 * Dựng lớp phủ riêng chứ không bọc `ol-modal`: bảng lệnh không có thanh tiêu
 * đề, không có chân, và phải dính sát đỉnh màn hình — bọc modal rồi tắt hết
 * phần thừa còn dài hơn tự dựng. Bẫy focus thì dùng lại `OlFocusTrapService`.
 */
@Component({
  selector: 'ol-command',
  standalone: true,
  imports: [OlIcon, OlEmpty],
  templateUrl: './command.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      'lucide:search': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="m21 21l-4.35-4.35"/></svg>',
      'lucide:check': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 6L9 17l-5-5"/></svg>',
    }),
  ],
})
export class OlCommand {
  private readonly focusTrap: OlFocusTrapService;
  private readonly overlayContainer: OlOverlayContainer;
  private readonly destroyRef: DestroyRef;

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  readonly isOpen = model<boolean>(false);

  /** Bắt ⌘K (macOS) và Ctrl+K. Tắt đi nếu nơi gọi tự quản phím tắt. */
  readonly hotkey = input<boolean>(true);

  readonly placeholder = input<string>('Tìm lệnh, trang, thiết lập…');
  readonly emptyText = input<string>('Không tìm thấy kết quả');
  readonly groups = input<CommandGroup[]>([]);

  readonly select = output<CommandItem>();
  readonly closed = output<void>();

  readonly query = signal('');
  readonly activeIndex = signal(0);

  /** Nhóm sau khi lọc; nhóm rỗng bị bỏ hẳn để không còn tiêu đề trơ trọi. */
  readonly filteredGroups = computed<CommandGroup[]>(() => {
    // KHÔNG đặt tên `query`: sẽ che mất signal `this.query()` cùng tên.
    const needle = stripDiacritics(this.query().trim());
    if (!needle) return this.groups();

    return this.groups()
      .map((g) => ({
        label: g.label,
        items: g.items.filter((it) =>
          [it.label, it.hint ?? '', ...(it.keywords ?? [])].some((t) =>
            stripDiacritics(t).includes(needle),
          ),
        ),
      }))
      .filter((g) => g.items.length > 0);
  });

  /** Danh sách phẳng để phím mũi tên đi xuyên nhóm. Bỏ mục đã khoá. */
  readonly flatItems = computed<CommandItem[]>(() =>
    this.filteredGroups()
      .map((g) => g.items).reduce((a, b) => a.concat(b), [])
      .filter((it) => !it.disabled),
  );

  readonly activeId = computed(() => this.flatItems()[this.activeIndex()]?.id ?? null);

  constructor() {


    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build


    this.focusTrap = inject(OlFocusTrapService);


    this.overlayContainer = inject(OlOverlayContainer);


    this.destroyRef = inject(DestroyRef);
    /**
     * Đăng ký vào ngăn xếp Escape dùng chung — như 10 overlay còn lại.
     *
     * Trước đây `ol-command` tự bắt Escape trong `onKeydown` của panel, tức
     * nhận qua BUBBLING. Ngăn xếp nghe ở `document` với `capture: true` và gọi
     * `stopPropagation()`, nên khi có lớp khác đang mở thì sự kiện bị chặn
     * trước khi tới panel — bảng lệnh không đóng được. Lỗi này lộ ra dưới dạng
     * test "Escape đóng và phát closed" chập chờn: chạy riêng file thì xanh,
     * chạy cả bộ thì thỉnh thoảng đỏ tuỳ thứ tự worker của Vitest.
     */
    effect((onCleanup) => {
      if (!this.isOpen()) return;
      const release = this.overlayContainer.register(() => this.close());
      onCleanup(release);
    });

    effect(() => {
      const el = this.panel()?.nativeElement;
      if (this.isOpen() && el) {
        this.focusTrap.trap(el);
        queueMicrotask(() => this.searchInput()?.nativeElement.focus());
      } else {
        this.focusTrap.release();
      }
    });

    // Danh sách đổi thì con trỏ phải quay về đầu, nếu không nó trỏ ra ngoài mảng.
    effect(() => {
      this.filteredGroups();
      this.activeIndex.set(0);
    });

    /**
     * Cuộn mục đang chọn vào tầm nhìn.
     *
     * `aria-activedescendant` di chuyển con trỏ ẢO — trình duyệt KHÔNG tự cuộn
     * như khi `.focus()` thật. Đo bảng lệnh (2026-09-16): sau 20 lần ArrowDown
     * `scrollTop` vẫn đứng yên 0 trong khi mục đang chọn trôi từ 360px xuống
     * 1108px, còn khung chỉ cao 320px — người dùng bàn phím mất dấu con trỏ
     * ngay từ bước thứ NHẤT.
     *
     * `block: 'nearest'` để mục đã nằm trong tầm thì không giật.
     */
    effect(() => {
      const id = this.activeId();
      if (!this.isOpen() || !id) return;
      // `getElementById` chứ không phải `querySelector('#…')`: id lệnh do nơi
      // dùng đặt nên có thể chứa ký tự cần thoát, mà `CSS.escape` KHÔNG tồn
      // tại trong jsdom — test của người dùng sẽ nổ `Cannot read properties of
      // undefined`. `getElementById` nhận id thô, không qua bộ phân tích selector.
      queueMicrotask(() => {
        const el = document.getElementById('ol-command-' + id);
        // jsdom KHÔNG cài `scrollIntoView` (cùng họ thiếu hụt với `CSS.escape`).
        // Không chắn thì mỗi lần di chuyển con trỏ ném `TypeError` ra ngoài
        // effect — đo 2026-09-17: 23 unhandled error trong một lượt chạy test,
        // đủ để Vitest cảnh báo "có thể gây sai dương". Kiểm KIỂU HÀM chứ không
        // bọc `try` mù: `try` sẽ nuốt luôn lỗi thật trên trình duyệt.
        if (typeof el?.scrollIntoView === 'function') el.scrollIntoView({ block: 'nearest' });
      });
    });

    this.destroyRef.onDestroy(() => this.focusTrap.release());
  }

  @HostListener('document:keydown', ['$event'])
  onGlobalKeydown(event: KeyboardEvent): void {
    if (!this.hotkey()) return;
    if (event.key !== 'k' && event.key !== 'K') return;
    if (!event.metaKey && !event.ctrlKey) return;

    event.preventDefault();
    this.toggle();
  }

  open(): void {
    this.query.set('');
    this.activeIndex.set(0);
    this.isOpen.set(true);
  }

  close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.closed.emit();
  }

  toggle(): void {
    this.isOpen() ? this.close() : this.open();
  }

  onQueryInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  onKeydown(event: KeyboardEvent): void {
    const items = this.flatItems();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (items.length) this.activeIndex.set((this.activeIndex() + 1) % items.length);
        return;
      case 'ArrowUp':
        event.preventDefault();
        if (items.length)
          this.activeIndex.set((this.activeIndex() - 1 + items.length) % items.length);
        return;
      case 'Enter': {
        event.preventDefault();
        const item = items[this.activeIndex()];
        if (item) this.onSelect(item);
        return;
      }
    }
  }

  onSelect(item: CommandItem): void {
    if (item.disabled) return;
    this.select.emit(item);
    this.close();
  }

  /** Con trỏ nhảy theo chuột để bàn phím và chuột không đánh nhau. */
  onItemHover(item: CommandItem): void {
    const i = this.flatItems().findIndex((it) => it.id === item.id);
    if (i >= 0) this.activeIndex.set(i);
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.close();
  }
}
