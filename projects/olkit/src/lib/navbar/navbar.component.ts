import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlIcon } from '../icon/icon.component';

@Component({
  selector: 'ol-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule, OlIcon],
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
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
