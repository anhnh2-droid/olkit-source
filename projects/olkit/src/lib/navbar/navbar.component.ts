import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  ElementRef,
  HostListener,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlIcon } from '@edmicro/olkit-icons';

/**
 * Panel ☰ NỔI dưới thanh, đè lên nội dung (báo 2026-09-28: "menu mobile phải
 * đè lên nội dung chứ không đẩy nội dung xuống"). Khi khối mục menu cũng đang
 * xếp dọc nổi (không có mobile-links), panel hạ xuống dưới nó theo
 * `--ol-nav-stack-h` — hai lớp nổi cùng neo `top-full` sẽ chồng lên nhau.
 * Giới hạn cao theo màn và tự cuộn: menu dài trên điện thoại không bị cắt.
 */
const OVERLAY =
  'absolute inset-x-0 top-[calc(100%+var(--ol-nav-stack-h,0px))] z-dropdown max-h-[calc(100dvh-5rem)] overflow-y-auto';

/**
 * Mục menu xếp dọc trong ☰, NỔI dưới thanh (absolute). Nơi gọi hay bọc mục
 * trong `<div slot="navigation" class="flex items-center">` — wrapper đó cũng
 * phải xếp dọc, không thì mục vẫn nằm ngang và panel dropdown của mục thứ hai
 * tràn phải (đo /navbar ví dụ 6 trên màn 390px: panel 172→476px).
 */
const STACKED =
  'flex flex-col items-stretch gap-1 absolute inset-x-0 top-full z-dropdown bg-neutral-primary border-t border-default px-4 py-3 shadow-xl [&>[slot=navigation]]:flex-col [&>[slot=navigation]]:items-stretch';

/**
 * Mốc gập menu vào ☰, theo bề rộng THANH. `xl` (78rem ≈ 1248px) là mặc định cũ.
 * `md` (48rem = 768px) / `lg` (64rem = 1024px) cho thanh muốn giữ menu lâu hơn —
 * thường kèm `compactItems`, vì menu đầy đủ chữ hiếm khi vừa 768px.
 */
export type NavbarCollapseAt = 'md' | 'lg' | 'xl';

/**
 * Class theo từng mốc — VIẾT SẴN nguyên văn: Tailwind chỉ sinh CSS cho chuỗi
 * xuất hiện trong mã, ghép `${bp}:flex` lúc chạy là ra class không có luật nào.
 */
const BREAKPOINT_CLASSES: Record<
  NavbarCollapseAt,
  { row: string; wide: string; stackReset: string; hide: string }
> = {
  md: {
    row: '@3xl:flex',
    wide: '@3xl:flex @3xl:flex-row @3xl:items-center @3xl:p-0 @3xl:border-0',
    stackReset:
      '@3xl:static @3xl:bg-transparent @3xl:shadow-none @3xl:[&>[slot=navigation]]:flex-row @3xl:[&>[slot=navigation]]:items-center',
    hide: '@3xl:hidden',
  },
  lg: {
    row: '@5xl:flex',
    wide: '@5xl:flex @5xl:flex-row @5xl:items-center @5xl:p-0 @5xl:border-0',
    stackReset:
      '@5xl:static @5xl:bg-transparent @5xl:shadow-none @5xl:[&>[slot=navigation]]:flex-row @5xl:[&>[slot=navigation]]:items-center',
    hide: '@5xl:hidden',
  },
  xl: {
    row: '@[78rem]:flex',
    wide: '@[78rem]:flex @[78rem]:flex-row @[78rem]:items-center @[78rem]:p-0 @[78rem]:border-0',
    stackReset:
      '@[78rem]:static @[78rem]:bg-transparent @[78rem]:shadow-none @[78rem]:[&>[slot=navigation]]:flex-row @[78rem]:[&>[slot=navigation]]:items-center',
    hide: '@[78rem]:hidden',
  },
};

/**
 * Ba nấc hiển thị khi `compactItems` bật — thanh ĐO chỗ trống thật và chọn nấc
 * đầy đủ nhất còn vừa, ghi vào `data-density` trên gốc `<nav>`:
 *
 * - `full`    — đủ hết.
 * - `medium`  — vẫn ĐỦ CHỮ và icon menu; bỏ phần PHỤ của nơi gọi.
 * - `text`    — đủ chữ, bỏ icon đầu mục (−24px mỗi mục).
 * - `compact` — mục có icon chỉ còn icon (chữ `sr-only`, có `title`).
 *
 * Từ `medium` trở xuống gốc có thêm `data-condensed`: nơi gọi ẩn phần phụ
 * (dòng phụ dưới logo, nhãn "Năm học:"…) bằng MỘT class
 * `group-data-[condensed]/navbar:hidden`, không phải liệt kê từng nấc.
 *
 * Bản trước đổi sang icon ở mốc CỨNG 78rem: thanh 1180px chỉ thiếu 3px là vừa
 * đủ chữ mà vẫn thành icon, để trống một khoảng lớn giữa menu và nút (báo
 * 2026-09-28 kèm ảnh).
 */
export type NavbarDensity = 'full' | 'medium' | 'text' | 'compact';
const DENSITIES: NavbarDensity[] = ['full', 'medium', 'text', 'compact'];

/**
 * `ol-nav-icon` / `ol-nav-label` do `ol-navbar-item`, `ol-nav-dropdown` gắn.
 * Nhãn chỉ mang `ol-nav-label` khi mục có icon — mục chỉ có chữ không bao giờ
 * mất chữ. Icon chỉ bị ẩn khi NGAY SAU nó có nhãn không rỗng (`:has(~ …)`) —
 * mục chỉ có icon không bao giờ mất icon, và chữ viết bằng nội dung chiếu vào
 * (không qua input `label`) cũng được tính.
 *
 * `hidden!` (important) cho icon: `ol-icon` khai `:host { display: inline-flex }`
 * trong CSS component — CSS ngoài layer luôn thắng `@layer utilities` bất kể độ
 * ưu tiên selector, nên `hidden` thường im lặng không có tác dụng (đo
 * 2026-09-28: luật có sinh, selector khớp, icon vẫn `display: flex`).
 */
const COMPACT_LABELS =
  'group-data-[density=text]/navbar:[&_.ol-nav-icon:has(~.ol-nav-label:not(:empty))]:hidden! group-data-[density=compact]/navbar:[&_.ol-nav-label]:sr-only';

@Component({
  selector: 'ol-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule, OlIcon],
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  /**
   * `w-full` bắt buộc: gốc `<nav>` là `@container` (container-type:
   * inline-size), bề rộng nội tại bị khoá về 0. Đặt thanh trong khung
   * `flex justify-center` (sân chơi /navbar) là nó co về 0px, mọi thứ tràn ra
   * ngoài (đo 2026-09-28).
   */
  host: { class: 'block w-full min-w-0' },
})
export class OlNavbar {
  readonly brandLogo = input<string>('');
  readonly brandName = input<string>('Ôn Luyện');
  readonly sticky = input<boolean>(true);
  readonly bordered = input<boolean>(true);
  readonly fluid = input<boolean>(false);
  readonly showSearch = input<boolean>(false);
  readonly searchPlaceholder = input<string>('Tìm kiếm toàn cục (Ctrl + K)...');
  /** Thanh hẹp hơn mốc này thì mục menu gập vào ☰. Xem `NavbarCollapseAt`. */
  readonly collapseAt = input<NavbarCollapseAt>('xl');
  /**
   * Tự co theo chỗ trống thật (`full` → `medium` → `compact`, xem
   * `NavbarDensity`) thay vì gập menu. Thường đi kèm `collapseAt="md"`/`"lg"`.
   */
  readonly compactItems = input<boolean>(false);

  readonly isCollapsed = model<boolean>(true);

  readonly onSearch = output<string>();
  readonly onToggleMobileMenu = output<boolean>();

  searchQuery = '';

  private readonly elementRef: ElementRef;
  private readonly mobilePanel = viewChild<ElementRef<HTMLElement>>('mobilePanel');
  private readonly navWrap = viewChild<ElementRef<HTMLElement>>('navWrap');
  private readonly destroyRef: DestroyRef;

  /** Nơi gọi có khai `slot="mobile-links"` (hoặc `slot="mobile"`) riêng. */
  readonly hasMobileLinks = signal(false);
  /** Panel ☰ có gì để hiện — không thì đừng vẽ một dải trống có padding. */
  readonly hasPanelContent = signal(false);

  constructor() {


    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build


    this.elementRef = inject(ElementRef);


    this.destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.detectMobileSlots();
      this.observeStackHeight();
      this.observeDensity();
    });
  }

  /** Chiều cao khối mục xếp dọc (0 khi không xếp dọc) → `--ol-nav-stack-h`. */
  private observeStackHeight(): void {
    const wrap = this.navWrap()?.nativeElement;
    const root = this.elementRef.nativeElement as HTMLElement;
    if (!wrap || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      const h = getComputedStyle(wrap).position === 'absolute' ? wrap.offsetHeight : 0;
      root.style.setProperty('--ol-nav-stack-h', `${h}px`);
    };
    const observer = new ResizeObserver(update);
    observer.observe(wrap);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  private observeDensity(): void {
    const root = this.elementRef.nativeElement as HTMLElement;
    const row = this.navWrap()?.nativeElement.parentElement;
    if (!row || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => this.updateDensity());
    // Quan sát cả từng khối trong hàng: đổi năm học, đổi mục đang chọn (chữ
    // đậm hơn) làm nội dung rộng ra mà khung không đổi.
    observer.observe(root);
    for (const child of Array.from(row.children)) observer.observe(child);
    this.destroyRef.onDestroy(() => observer.disconnect());
    this.updateDensity();
  }

  /**
   * Thử từ nấc đầy đủ nhất xuống, dừng ở nấc đầu tiên vừa hàng. Đặt thuộc tính
   * rồi đọc kích thước NGAY (ép trình duyệt tính lại) nên không nháy khung nào
   * — trạng thái cuối được gán trước khi vẽ.
   *
   * Đo bằng `scrollWidth`: logo có `min-w-0 truncate`, bị ép co thì
   * `offsetWidth` nhỏ đi và phép đo báo "vừa" sai.
   */
  updateDensity(): void {
    const nav = (this.elementRef.nativeElement as HTMLElement).querySelector('nav');
    const wrap = this.navWrap()?.nativeElement;
    const row = wrap?.parentElement;
    if (!nav || !wrap || !row) return;
    const inline = getComputedStyle(wrap).display !== 'none' && !this.isStacked();
    const apply = (density: NavbarDensity) => {
      nav.dataset['density'] = density;
      nav.toggleAttribute('data-condensed', density !== 'full');
    };
    if (!this.compactItems() || !inline) return apply('full');
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    const fits = () => {
      const kids = Array.from(row.children).filter(
        (el) => getComputedStyle(el).display !== 'none',
      ) as HTMLElement[];
      const need = kids.reduce((sum, el) => sum + Math.max(el.offsetWidth, el.scrollWidth), 0);
      return need + gap * (kids.length - 1) <= row.clientWidth + 0.5;
    };
    for (const density of DENSITIES) {
      apply(density);
      if (fits()) return;
    }
  }

  private isStacked(): boolean {
    return !this.isCollapsed() && !this.hasMobileLinks();
  }

  /**
   * Đo lại mỗi lần mở ☰, không chỉ lúc đầu: nội dung chiếu vào có thể nằm
   * trong @if của nơi gọi và xuất hiện muộn.
   */
  private detectMobileSlots(): void {
    const panel = this.mobilePanel()?.nativeElement;
    if (!panel) return;
    this.hasMobileLinks.set(!!panel.querySelector('[slot=mobile], [slot=mobile-links]'));
    this.hasPanelContent.set(panel.childElementCount > 0);
  }

  /**
   * Khối mục menu. Khung ≥ 78rem: nằm ngang cạnh logo.
   *
   * Khung hẹp mà ☰ đang mở và KHÔNG có menu di động riêng: xuống dòng
   * (`col-span-full row-start-2`) và xếp dọc — chính các mục desktop thành menu
   * di động. Bản trước chỉ ẩn chúng, nên 5/7 thanh trên /navbar và /blocks bấm
   * ☰ ra bảng trống (đo iPhone 13 giả lập, 2026-09-28).
   */
  protected readonly bp = computed(() => BREAKPOINT_CLASSES[this.collapseAt()]);

  /** Hàng trên: lưới ở khung hẹp (logo | nút), flex từ mốc gập trở lên. */
  readonly rowClasses = computed(
    () =>
      `grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 @[40rem]:gap-x-4 min-h-16 min-w-0 w-full ${this.bp().row}`,
  );

  readonly toggleClasses = computed(
    () =>
      `${this.bp().hide} p-2 rounded-md text-body-subtle hover:text-heading hover:bg-neutral-secondary-medium focus:outline-none focus:ring-2 focus:ring-brand-subtle cursor-pointer`,
  );

  readonly navWrapClasses = computed(() => {
    const { wide, stackReset } = this.bp();
    const base = `${wide} whitespace-nowrap min-w-0`;
    // Xếp dọc trong ☰ thì luôn hiện chữ — không áp COMPACT_LABELS.
    if (this.isStacked()) return `${base} ${STACKED} ${stackReset}`;
    const compact = this.compactItems() ? ` ${COMPACT_LABELS}` : '';
    return `${base} hidden gap-1${compact}`;
  });

  readonly mobilePanelClasses = computed(() => {
    const show = !this.isCollapsed() && this.hasPanelContent();
    return show
      ? `${this.bp().hide} ${OVERLAY} border-t border-default bg-neutral-primary px-4 pt-4 pb-6 space-y-4 animate-in fade-in slide-in-from-top-2 duration-150 shadow-xl`
      : 'hidden';
  });

  readonly navbarClasses = computed(() => {
    /**
     * `@container`: bố cục đổi theo bề rộng CHÍNH THANH, không theo màn hình.
     *
     * Thanh hay nằm trong khung hẹp hơn màn (cạnh sidebar, trong khung xem trước
     * của docs). Bản trước dùng `xl:` theo MÀN HÌNH: đo /navbar 2026-09-28, màn
     * 1440px khung chỉ 982px mà vẫn vẽ bố cục desktop — năm mục menu + năm học
     * + ba nút cần ~1075px, chật và tràn.
     *
     * Ngưỡng giữ đúng số rem của breakpoint cũ (sm 40rem, md 48rem, lg 64rem),
     * riêng xl là 78rem chứ không 80rem: thanh full màn ở 1280px trừ thanh cuộn
     * còn ~1265px — đặt 80rem là màn 1280px mất bố cục desktop vốn đang có.
     */
    const classes = [
      // `group/navbar`: nội dung slot đọc `data-density` bằng
      // `group-data-[density=…]/navbar:…` để ẩn phần phụ khi chật.
      '@container group/navbar w-full bg-neutral-primary transition-colors duration-200 z-sticky',
    ];
    if (this.sticky()) {
      classes.push('sticky top-0');
    }
    if (this.bordered()) {
      classes.push('border-b border-default');
    }
    // Neo cho menu ☰ nổi (absolute). `sticky` đã là phần tử định vị.
    if (!this.sticky()) {
      classes.push('relative');
    }
    return classes.join(' ');
  });

  readonly containerClasses = computed(() => {
    return this.fluid()
      ? 'w-full px-4 @[40rem]:px-6'
      : 'max-w-7xl mx-auto px-4 @[40rem]:px-6 @5xl:px-8';
  });

  toggleMobileMenu(): void {
    this.detectMobileSlots();
    this.isCollapsed.update((v) => !v);
    this.onToggleMobileMenu.emit(!this.isCollapsed());
    // Xếp dọc / thôi xếp dọc đổi cách đo — chờ Angular vẽ xong rồi đo lại.
    requestAnimationFrame(() => this.updateDensity());
  }

  handleSearchSubmit(): void {
    if (this.searchQuery.trim()) {
      this.onSearch.emit(this.searchQuery.trim());
    }
  }

  handleSearchInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.searchQuery = val;
    this.onSearch.emit(val);
  }

  @HostListener('document:keydown', ['$event'])
  handleGlobalKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && this.showSearch()) {
      event.preventDefault();
      const searchInput = this.elementRef.nativeElement.querySelector('input[type="text"]');
      if (searchInput) {
        searchInput.focus();
      }
    }
  }
}
