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
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'ol-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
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
    const classes = [
      'w-full bg-white dark:bg-slate-900 transition-colors duration-200 z-40',
    ];
    if (this.sticky()) {
      classes.push('sticky top-0');
    }
    if (this.bordered()) {
      classes.push('border-b border-gray-200 dark:border-slate-800');
    }
    return classes.join(' ');
  });

  readonly containerClasses = computed(() => {
    return this.fluid()
      ? 'w-full px-4 sm:px-6'
      : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8';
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
