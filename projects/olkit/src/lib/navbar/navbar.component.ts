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
import { OlIcon } from '../icon/icon.component';

/**
 * Mục menu xếp dọc trong ☰. Nơi gọi hay bọc mục trong một
 * `<div slot="navigation" class="flex items-center">` — wrapper đó cũng phải
 * xếp dọc, không thì mục vẫn nằm ngang và panel dropdown của mục thứ hai tràn
 * phải (đo /navbar ví dụ 6 trên màn 390px: panel 172→476px).
 */
/**
 * Panel ☰ NỔI dưới thanh, đè lên nội dung (báo 2026-09-28: "menu mobile phải
 * đè lên nội dung chứ không đẩy nội dung xuống"). Khi khối mục menu cũng đang
 * xếp dọc nổi (không có mobile-links), panel hạ xuống dưới nó theo
 * `--ol-nav-stack-h` — hai lớp nổi cùng neo `top-full` sẽ chồng lên nhau.
 * Giới hạn cao theo màn và tự cuộn: menu dài trên điện thoại không bị cắt.
 */
const OVERLAY =
  'absolute inset-x-0 top-[calc(100%+var(--ol-nav-stack-h,0px))] z-dropdown max-h-[calc(100dvh-5rem)] overflow-y-auto';

const STACKED = [
  // NỔI dưới thanh (absolute) — đè lên nội dung trang, không đẩy xuống.
  'flex flex-col items-stretch gap-1 absolute inset-x-0 top-full z-dropdown bg-neutral-primary border-t border-default px-4 py-3 shadow-xl',
  '@[78rem]:static @[78rem]:bg-transparent @[78rem]:shadow-none',
  '[&>[slot=navigation]]:flex-col [&>[slot=navigation]]:items-stretch',
  '@[78rem]:[&>[slot=navigation]]:flex-row @[78rem]:[&>[slot=navigation]]:items-center',
].join(' ');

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

  readonly isCollapsed = model<boolean>(true);

  readonly onSearch = output<string>();
  readonly onToggleMobileMenu = output<boolean>();

  searchQuery = '';

  private readonly elementRef = inject(ElementRef);
  private readonly mobilePanel = viewChild<ElementRef<HTMLElement>>('mobilePanel');
  private readonly navWrap = viewChild<ElementRef<HTMLElement>>('navWrap');
  private readonly destroyRef = inject(DestroyRef);

  /** Nơi gọi có khai `slot="mobile-links"` (hoặc `slot="mobile"`) riêng. */
  readonly hasMobileLinks = signal(false);
  /** Panel ☰ có gì để hiện — không thì đừng vẽ một dải trống có padding. */
  readonly hasPanelContent = signal(false);

  constructor() {
    afterNextRender(() => {
      this.detectMobileSlots();
      this.observeStackHeight();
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
  readonly navWrapClasses = computed(() => {
    const wide =
      '@[78rem]:flex @[78rem]:flex-row @[78rem]:items-center @[78rem]:p-0 @[78rem]:border-0 whitespace-nowrap min-w-0';
    const stacked = this.isStacked();
    return stacked ? `${wide} ${STACKED}` : `${wide} hidden gap-1`;
  });

  readonly mobilePanelClasses = computed(() => {
    const show = !this.isCollapsed() && this.hasPanelContent();
    return show
      ? `@[78rem]:hidden ${OVERLAY} border-t border-default bg-neutral-primary px-4 pt-4 pb-6 space-y-4 animate-in fade-in slide-in-from-top-2 duration-150 shadow-xl`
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
      '@container w-full bg-neutral-primary transition-colors duration-200 z-sticky',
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
