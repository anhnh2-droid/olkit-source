import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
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
const STACKED = [
  'flex flex-col items-stretch gap-1 col-span-full row-start-2 border-t border-default py-3',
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

  /** Nơi gọi có khai `slot="mobile-links"` (hoặc `slot="mobile"`) riêng. */
  readonly hasMobileLinks = signal(false);
  /** Panel ☰ có gì để hiện — không thì đừng vẽ một dải trống có padding. */
  readonly hasPanelContent = signal(false);

  constructor() {
    afterNextRender(() => this.detectMobileSlots());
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
    const stacked = !this.isCollapsed() && !this.hasMobileLinks();
    return stacked ? `${wide} ${STACKED}` : `${wide} hidden gap-1`;
  });

  readonly mobilePanelClasses = computed(() => {
    const show = !this.isCollapsed() && this.hasPanelContent();
    return show
      ? '@[78rem]:hidden border-t border-default bg-neutral-primary px-4 pt-4 pb-6 space-y-4 animate-in fade-in slide-in-from-top-2 duration-150 shadow-xl'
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
