import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  model,
  signal,
  type Signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { OlSelect } from '@edmicro/olkit/select';

/**
 * Bố cục thanh phân trang (Figma `ol-pagination` #1149:81850).
 *
 * `with-dropdown` là BÍ DANH: ≡ `text-buttons` + `[withDropdown]="true"`. Ô
 * chọn cỡ trang nay là cờ riêng gắn được vào MỌI type; giữ giá trị này vì gói
 * đã publish. (Chú thích đặt ở đây, không chen giữa các giá trị: guard
 * `check:gia-tri-ma-mau` đọc union sẽ đứt ở khối chú thích.)
 */
export type PaginationType =
  | 'default'
  | 'arrows'
  | 'dropdown-buttons'
  | 'text-buttons'
  | 'two-buttons'
  | 'buttons-helper'
  | 'with-dropdown'
  | 'with-input'
  | 'simple-input'
  /**
   * `grouped` và `separated` trước chỉ có ở `PaginationVariant`. Thêm vào đây
   * để người dùng chuyển từ `variant` (đã `@deprecated`) sang `type` mà không
   * mất giá trị nào — nếu không, bỏ `variant` là bỏ luôn hai bố cục này.
   *
   * Chúng là BÍ DANH bố cục, không phải bố cục mới: `grouped` ≡ `default`,
   * `separated` ≡ `text-buttons`. Xem `effectiveType`.
   */
  | 'grouped'
  | 'separated';

export type PaginationAppearance = 'outline' | 'ghost';

/** @deprecated Dùng `PaginationType`. Nay hai kiểu đã trùng nhau hoàn toàn. */
export type PaginationVariant = PaginationType;

/** Số trang hợp lệ (nguyên, từ 1); giá trị rác trả `null`. */
function toPage(value: unknown): number | null {
  const page = Math.floor(Number(value));
  return Number.isFinite(page) && page >= 1 ? page : null;
}

@Component({
  selector: 'ol-pagination',
  standalone: true,
  imports: [CommonModule, FormsModule, OlIcon, OlSelect],
  templateUrl: './pagination.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
  providers: [
    provideOlIcons({
      'alt-arrow-left':
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <path d="M15 5L9 12L15 19" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/> </svg>',
      'alt-arrow-right':
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <path d="M9 5L15 12L9 19" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/> </svg>',
      'arrow-left':
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <path d="M20 12H4M10 18L4 12L10 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/> </svg>',
      'arrow-right':
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <path d="M4 12H20M14 18L20 12L14 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/> </svg>',
      'alt-arrow-down':
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <path d="M19 9L12 15L5 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/> </svg>',
    }),
  ],
})
export class OlPagination {
  readonly type = input<PaginationType>('default');

  /**
   * Vẻ ngoài: `outline` (mặc định, dãy nút liền viền) hoặc `ghost` (nút rời
   * không viền, trang đang xem nền xám) cho chân bảng quản trị. `ghost` chỉ áp
   * cho type `default`, `arrows` và ô chọn cỡ trang.
   */
  readonly appearance = input<PaginationAppearance>('outline');
  protected readonly ghost = computed(() => this.appearance() === 'ghost');
  protected readonly navClass = computed(() =>
    this.ghost()
      ? 'inline-flex items-center gap-1 select-none'
      : 'inline-flex -space-x-px rounded-md shadow-xs isolate select-none',
  );
  protected readonly ghostButton =
    'inline-flex h-[var(--ol-pagination-size,2.25rem)] min-w-[var(--ol-pagination-size,2.25rem)] shrink-0 cursor-pointer items-center justify-center rounded-base px-2 text-sm font-medium tabular-nums text-body transition-colors hover:bg-neutral-secondary-soft hover:text-heading focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:h-11 pointer-coarse:min-w-11';
  protected readonly ghostCurrent =
    'inline-flex h-[var(--ol-pagination-size,2.25rem)] min-w-[var(--ol-pagination-size,2.25rem)] shrink-0 cursor-pointer items-center justify-center rounded-base bg-[var(--ol-pagination-active-bg,var(--bg-brand))] px-2 text-sm font-semibold tabular-nums text-[var(--ol-pagination-active-color,#fff)] focus-visible:outline-2 focus-visible:outline-brand pointer-coarse:h-11 pointer-coarse:min-w-11';

  /**
   * @deprecated Dùng `type`. Giữ cho mã ngoài đang gọi — sẽ bỏ ở bản major sau.
   *
   * Hai input cho cùng MỘT trục là nguồn lỗi im lặng: người dùng truyền cả hai
   * rồi không biết cái nào thắng. `effectiveType` bên dưới xử lý tường minh
   * (`type` tường minh luôn thắng), nhưng bề mặt API vẫn nên còn một cái.
   *
   * `grouped`/`separated` chỉ có ở `variant` nên chúng đã được thêm vào
   * `PaginationType`: `grouped` ≡ `default`, `separated` ≡ `text-buttons`.
   *
   * KHÔNG xoá ngay: `@edmicro/olkit` đã publish lên npm công khai (1.1.1), bỏ
   * input công khai là breaking change cho consumer mà repo này không đo được.
   * Theo đúng nếp `@deprecated` đã có sẵn ở `onPageSizeChangeEvent` bên dưới.
   */
  readonly variant = input<PaginationVariant>('default');
  readonly total = input<number>(100);
  readonly pageSize = model<number>(10);
  readonly pageIndex = model<number>(1);

  /**
   * @deprecated Dùng `pageIndex`. Giữ cho mã ngoài đang gọi — bỏ ở major sau.
   *
   * Cùng lý do với `variant`: hai input một trục. Xem chú thích `trangHienTai`
   * bên dưới về cách gộp hai giá trị mà không xung đột.
   */
  readonly currentPage = model<number>(1);
  readonly totalPagesInput = input<number | null>(null, { alias: 'totalPages' });
  readonly pageSizeOptions = input<number[]>([10, 20, 50, 100]);
  protected readonly pageSizeSelectOptions = computed(() =>
    this.pageSizeOptions().map((value) => ({ value, label: `${value} mỗi trang` })),
  );
  readonly showText = input<boolean>(false);
  readonly paginationUnit = input<string>('');
  readonly text = input<string>('');
  readonly showInfo = input<boolean>(false);
  /**
   * Thêm ô chọn số dòng mỗi trang ("10 mỗi trang") vào BẤT KỲ type nào — cạnh
   * dãy số, cạnh hai nút, cạnh ô nhập trang… Trước đây nó chỉ có ở một type
   * riêng (`with-dropdown`), muốn nó cạnh `arrows` hay `two-buttons` là không
   * được. Danh sách lấy từ `pageSizeOptions`, đổi thì phát `(pageChange)` về 1.
   */
  readonly withDropdown = input<boolean>(false);
  /**
   * @deprecated Dùng `withDropdown`. Bí danh: bật là thêm ô chọn cỡ trang. Khi
   * không đặt `type`, nó vẫn chọn bố cục `with-dropdown` như trước.
   */
  readonly showSizeChanger = input<boolean>(false);
  readonly showQuickJumper = input<boolean>(false);

  readonly pageChange = output<number>();

  jumpPageValue = signal<number | null>(null);

  /**
   * Ba cờ `showInfo`/`showSizeChanger`/`showQuickJumper` là lối tắt sang bố cục
   * đã có sẵn trong template, ánh xạ theo Figma `ol-pagination` #1149:81850:
   * `Buttons & helper text` · `With dropdown` · `With input`.
   *
   * Trước đây chúng được khai ra mà không nhánh nào đọc — bật lên không có gì
   * xảy ra. `type` đặt tường minh vẫn thắng; cờ chỉ điền vào chỗ trống.
   */
  readonly effectiveType = computed<PaginationType>(() => {
    const t = this.type();
    // `grouped`/`separated` nay dùng được ở CẢ `type` — phải quy đổi ở đây,
    // nếu không chúng lọt xuống dưới và trả về chính chuỗi bí danh.
    if (t === 'grouped') return 'default';
    if (t === 'separated') return 'text-buttons';
    if (t && t !== 'default') return t;
    const v = this.variant();
    if (v === 'grouped') return 'default';
    if (v === 'separated') return 'text-buttons';
    if (v && v !== 'default') return v as PaginationType;

    // Xét sau `type`/`variant` nên không bao giờ đè lựa chọn tường minh.
    if (this.showQuickJumper()) return 'with-input';
    if (this.showSizeChanger()) return 'with-dropdown';
    if (this.showInfo()) return 'buttons-helper';
    return 'default';
  });

  /** Bố cục vẽ ra: `with-dropdown` là bí danh nên quy về `text-buttons`. */
  readonly layoutType = computed<PaginationType>(() => {
    const t = this.effectiveType();
    return t === 'with-dropdown' ? 'text-buttons' : t;
  });

  /** Có vẽ ô chọn cỡ trang không — cờ riêng, độc lập với type. */
  readonly hasPageSizeDropdown = computed(
    () => this.withDropdown() || this.showSizeChanger() || this.effectiveType() === 'with-dropdown',
  );

  /**
   * Trang đang xem — gộp `pageIndex` và bí danh `currentPage`.
   *
   * Bản cũ viết `pageIndex() || currentPage() || 1`. Vì `pageIndex` mặc định
   * là **1** (giá trị thật, không phải 0), vế trái LUÔN đúng, nên
   * `currentPage` chỉ có tác dụng khi `pageIndex` bằng 0 — tức không bao giờ
   * trong cách dùng bình thường. Đo /pagination: đặt `[currentPage]="5"` mà
   * trang vẫn ở 1, bí danh công khai nhưng vô dụng.
   *
   * Lần đầu so với MẶC ĐỊNH: cái nào khác 1 thì đó là ý người dùng. Sau đó
   * theo cái VỪA ĐỔI. Nếu cứ so với 1 thì nơi dùng đặt `pageIndex` về 1 (đổi
   * bộ lọc) sẽ rơi sang `currentPage` còn giữ trang đã bấm: danh sách đã về
   * trang 1 mà chân trang vẫn "Trang 3".
   */
  readonly effectivePageIndex: Signal<number> = linkedSignal<
    { idx: number | null; cur: number | null },
    number
  >({
    source: () => ({ idx: toPage(this.pageIndex()), cur: toPage(this.currentPage()) }),
    computation: ({ idx, cur }, previous) => {
      if (previous) {
        if (idx !== null && idx !== previous.source.idx) return idx;
        if (cur !== null && cur !== previous.source.cur) return cur;
      }
      if (idx !== null && idx !== 1) return idx;
      if (cur !== null && cur !== 1 && !previous) return cur;
      return previous?.value ?? idx ?? cur ?? 1;
    },
  }).asReadonly();

  /**
   * Luôn trả số nguyên trong [1, 5000].
   *
   * Template dựng danh sách nút từ giá trị này, mà `Array(n)` NÉM
   * "Invalid array length" với `NaN`. Đo được hai lối ra `NaN`:
   * `total="abc"` và `total=undefined` (binding `undefined` đè mất giá trị
   * mặc định — BUG-009) đều cho `Math.ceil(NaN/10) = NaN`.
   *
   * Trần 5000 chặn `totalPages=999999` và `total=999999 pageSize=1` — cả hai
   * dựng gần một triệu nút và treo trang. Cùng lớp lỗi với `ol-rating` và
   * `ol-carousel`.
   */
  readonly calculatedTotalPages = computed(() => {
    const clamp = (n: number) => Math.min(Math.max(1, Math.floor(n)), 5000);

    const explicit = Number(this.totalPagesInput());
    if (Number.isFinite(explicit) && explicit > 0) return clamp(explicit);

    const tot = Number(this.total());
    const sz = Number(this.pageSize()) || 10;
    if (!Number.isFinite(tot) || !Number.isFinite(sz) || sz <= 0) return 1;
    return clamp(Math.ceil(tot / sz));
  });

  /**
   * Mảng cho `@for` của ô chọn trang — dựng ở đây thay vì `[].constructor()`.
   *
   * CHẶN TRẦN 200 mục. `calculatedTotalPages` đã chặn ở 5000, đủ để không treo
   * trang, nhưng 5000 `<option>` trong MỘT `<select>` thì không ai chọn nổi:
   * đo 2026-09-17 với `total=100000` ra đúng 5000 thẻ `<option>`.
   *
   * Khi vượt trần, ô chọn chỉ liệt kê cửa sổ quanh trang hiện tại — người dùng
   * vẫn nhảy xa được bằng Type `With input` (ô nhập số trang). Luôn kèm trang
   * hiện tại, nếu không `[ngModel]` không khớp option nào và ô chọn hiện rỗng.
   */
  readonly pageList = computed(() => {
    const total = this.calculatedTotalPages();
    const MAX_OPTIONS = 200;
    if (total <= MAX_OPTIONS) return Array.from({ length: total }, (_, i) => i + 1);

    const current = Math.min(this.effectivePageIndex(), total);
    const start = Math.min(Math.max(1, current - MAX_OPTIONS / 2), total - MAX_OPTIONS + 1);
    return Array.from({ length: MAX_OPTIONS }, (_, i) => start + i);
  });

  readonly startRecord = computed(() => {
    const tot = this.total();
    if (tot === 0) return 0;
    return (this.effectivePageIndex() - 1) * this.pageSize() + 1;
  });

  readonly endRecord = computed(() => {
    const tot = this.total();
    return Math.min(this.effectivePageIndex() * this.pageSize(), tot);
  });

  readonly visiblePages = computed<(number | 'ellipsis')[]>(() => {
    const total = this.calculatedTotalPages();
    const current = this.effectivePageIndex();

    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages: (number | 'ellipsis')[] = [];

    if (current <= 4) {
      for (let i = 1; i <= 5; i++) pages.push(i);
      pages.push('ellipsis');
      pages.push(total);
    } else if (current >= total - 3) {
      pages.push(1);
      pages.push('ellipsis');
      for (let i = total - 4; i <= total; i++) pages.push(i);
    } else {
      pages.push(1);
      pages.push('ellipsis');
      pages.push(current - 1);
      pages.push(current);
      pages.push(current + 1);
      pages.push('ellipsis');
      pages.push(total);
    }

    return pages;
  });

  /**
   * Khoá `track` cho dãy nút số.
   *
   * `track $index` khiến Angular tái dùng CÙNG phần tử DOM cho một ý nghĩa
   * khác. Nội dung vẫn vẽ đúng nên nhìn không ra, nhưng FOCUS thì ở lại:
   * đo 2026-09-17 — người dùng tab tới nút "4", đổi sang trang 10, focus vẫn
   * nằm trên đúng phần tử đó mà nút giờ mang số **"10"**. Bấm Enter là nhảy
   * tới một trang khác hẳn trang mình đang nhìn.
   *
   * Không track thuần theo `page` được: `'ellipsis'` xuất hiện HAI lần trong
   * cùng một danh sách (`[1, …, 9, 10, 11, …, 20]`) nên khoá sẽ trùng. Ghép
   * thêm vị trí cho riêng nó là đủ phân biệt mà vẫn giữ khoá ổn định cho số.
   */
  trackPage(index: number, page: number | 'ellipsis'): string {
    return page === 'ellipsis' ? 'e' + index : 'p' + page;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.calculatedTotalPages() && page !== this.effectivePageIndex()) {
      this.pageIndex.set(page);
      this.currentPage.set(page);
      this.pageChange.emit(page);
    }
  }

  prev(): void {
    this.goToPage(this.effectivePageIndex() - 1);
  }

  next(): void {
    this.goToPage(this.effectivePageIndex() + 1);
  }

  /**
   * Đổi số dòng mỗi trang. Nhận thẳng SỐ vì template dùng `(ngModelChange)`,
   * không còn `(change)` với `event.target`.
   *
   * `goToPage(1)` KHÔNG phát được sự kiện khi đang ở trang 1 (nó bỏ qua nếu
   * trang không đổi), nên đặt `pageIndex` trực tiếp: đổi cỡ trang luôn phải
   * đưa về trang đầu, còn đang ở đâu thì đưa về không phải việc của người gọi.
   */
  onPageSizeChange(newSize: number): void {
    if (!Number.isFinite(newSize) || newSize <= 0) return;
    this.pageSize.set(newSize);
    this.pageIndex.set(1);
    this.currentPage.set(1);
    this.pageChange.emit(1);
  }

  /** @deprecated Dùng `onPageSizeChange(number)`. Giữ cho mã ngoài đang gọi. */
  onPageSizeSelect(event: Event): void {
    this.onPageSizeChange(Number((event.target as HTMLSelectElement).value));
  }

  handleJump(): void {
    const val = this.jumpPageValue();
    if (val !== null && val >= 1 && val <= this.calculatedTotalPages()) {
      this.goToPage(val);
      this.jumpPageValue.set(null);
    }
  }
}
