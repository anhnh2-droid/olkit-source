import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { IconComponent } from '../../../../projects/olkit/src/lib/icon/icon.component';

export interface ComponentMenuItem {
  id: string;
  name: string;
  path: string;
  icon?: string;
  badge?: string;
}

export interface ThemeOption {
  id: string;
  name: string;
  icon: string;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, IconComponent],
  templateUrl: './layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly isDarkMode = signal<boolean>(false);
  readonly sidebarOpen = signal<boolean>(false);
  readonly selectedTheme = signal<string>('default');

  readonly foundationExpanded = signal<boolean>(true);
  readonly basicExpanded = signal<boolean>(true);
  readonly formsExpanded = signal<boolean>(true);
  readonly componentsExpanded = signal<boolean>(true);

  readonly themes: ThemeOption[] = [
    { id: 'default', name: 'Default (Figma)', icon: 'palette' },
    { id: 'minimal', name: 'Minimal (0px radius)', icon: 'minimize' },
    { id: 'enterprise', name: 'Enterprise (Compact)', icon: 'case' },
    { id: 'playful', name: 'Playful (Rounded)', icon: 'star' },
    { id: 'mono', name: 'Mono (High Contrast)', icon: 'sun' },
  ];

  // NỀN TẢNG (Foundation)
  readonly foundationList: ComponentMenuItem[] = [
    { id: 'colors', name: 'Màu sắc', path: '/colors', icon: 'palette' },
    { id: 'typography', name: 'Kiểu chữ', path: '/typography', icon: 'book' },
    { id: 'spacing', name: 'Khoảng cách', path: '/spacing', icon: 'ruler' },
    { id: 'radius-shadow', name: 'Bo góc & Đổ bóng', path: '/radius-shadow', icon: 'layers' },
    { id: 'grid', name: 'Lưới bố cục', path: '/grid', icon: 'widget' },
    { id: 'icons', name: 'Biểu tượng (Icons)', path: '/icons', icon: 'star-shine' },
    { id: 'avatar', name: 'Ảnh đại diện', path: '/avatar', icon: 'user-circle' },
    { id: 'patterns', name: 'Hoạ tiết', path: '/patterns', icon: 'three-squares' },
    { id: 'illustrations', name: 'Minh hoạ', path: '/illustrations', icon: 'photo' },
    { id: 'logo', name: 'Logo', path: '/logo', icon: 'onluyen-logo' },
  ];

  // —————— CƠ BẢN —————— (Base Components)
  readonly basicList: ComponentMenuItem[] = [
    { id: 'buttons', name: '↳ Nút (Buttons)', path: '/buttons' },
    { id: 'button-group', name: '↳ Nhóm nút (Button group)', path: '/button-group' },
    { id: 'badge', name: '↳ Nhãn (Badges)', path: '/badge' },
    { id: 'icon-shape', name: '↳ Khung biểu tượng (Icon shape)', path: '/icon-shape', badge: 'New' },
    { id: 'kbd', name: '↳ Phím tắt (KBD)', path: '/kbd' },
    { id: 'card', name: '↳ Thẻ (Cards)', path: '/card' },
  ];

  // —————— BIỂU MẪU —————— (Forms)
  readonly formsList: ComponentMenuItem[] = [
    { id: 'forms', name: '↳ Biểu mẫu (Forms)', path: '/forms' },
    { id: 'floating-label', name: '↳ Ô nhập nhãn nổi (Floating label)', path: '/floating-label' },
    { id: 'checkbox-radio', name: '↳ Ô đánh dấu & lựa chọn (Checkbox & radio)', path: '/checkbox-radio' },
    { id: 'toggle', name: '↳ Công tắc (Toggle)', path: '/toggle' },
    { id: 'range-slider', name: '↳ Thanh trượt (Range slider)', path: '/range-slider' },
    { id: 'datepicker', name: '↳ Chọn ngày (Datepicker)', path: '/datepicker' },
    { id: 'timepicker', name: '↳ Chọn giờ (Timepicker)', path: '/timepicker', badge: 'New' },
    { id: 'autocomplete', name: '↳ Ô nhập gợi ý (Autocomplete)', path: '/autocomplete', badge: 'New' },
  ];

  // —————— THÀNH PHẦN KHÁC —————— (Other Components)
  readonly otherComponentsList: ComponentMenuItem[] = [
    { id: 'accordion', name: '↳ Accordion', path: '/accordion' },
    { id: 'alerts', name: '↳ Alerts', path: '/alerts', badge: '3284' },
    { id: 'dropdown', name: '↳ Dropdown', path: '/dropdown' },
    { id: 'modal', name: '↳ Modal', path: '/modal' },
    { id: 'navbar', name: '↳ Navbar', path: '/navbar' },
    { id: 'pagination', name: '↳ Pagination', path: '/pagination' },
    { id: 'progress', name: '↳ Progress', path: '/progress' },
    { id: 'rating', name: '↳ Rating', path: '/rating' },
    { id: 'skeleton', name: '↳ Skeleton', path: '/skeleton' },
    { id: 'spinner', name: '↳ Spinner', path: '/spinner' },
    { id: 'tabs', name: '↳ Tabs', path: '/tabs' },
    { id: 'toast', name: '↳ Toast', path: '/toast' },
    { id: 'tooltip', name: '↳ Tooltip', path: '/tooltip' },
  ];

  constructor() {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('olkit-theme') || 'default';
      this.setTheme(savedTheme, false);

      const savedDark = localStorage.getItem('olkit-dark') === 'true';
      this.isDarkMode.set(savedDark);
      if (savedDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }

    // Auto expand the group containing the active route
    this.updateActiveSection(this.router.url);

    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((event) => {
        this.updateActiveSection(event.urlAfterRedirects || event.url);
      });
  }

  private updateActiveSection(url: string): void {
    const cleanUrl = url.split('?')[0].split('#')[0];
    if (this.foundationList.some((item) => cleanUrl.startsWith(item.path))) {
      this.foundationExpanded.set(true);
    }
    if (this.basicList.some((item) => cleanUrl.startsWith(item.path))) {
      this.basicExpanded.set(true);
    }
    if (this.formsList.some((item) => cleanUrl.startsWith(item.path))) {
      this.formsExpanded.set(true);
    }
    if (this.otherComponentsList.some((item) => cleanUrl.startsWith(item.path))) {
      this.componentsExpanded.set(true);
    }
  }

  toggleFoundation(): void {
    this.foundationExpanded.update((v) => !v);
  }

  toggleBasic(): void {
    this.basicExpanded.update((v) => !v);
  }

  toggleForms(): void {
    this.formsExpanded.update((v) => !v);
  }

  toggleComponents(): void {
    this.componentsExpanded.update((v) => !v);
  }

  onThemeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    if (target) {
      this.setTheme(target.value);
    }
  }

  setTheme(themeId: string, save = true): void {
    this.selectedTheme.set(themeId);
    if (typeof document !== 'undefined') {
      if (themeId === 'default') {
        document.documentElement.removeAttribute('data-theme');
      } else {
        document.documentElement.setAttribute('data-theme', themeId);
      }
    }
    if (save && typeof localStorage !== 'undefined') {
      localStorage.setItem('olkit-theme', themeId);
    }
  }

  toggleDarkMode(): void {
    this.isDarkMode.update((v) => !v);
    const isDark = this.isDarkMode();
    if (typeof document !== 'undefined') {
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('olkit-dark', String(isDark));
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen.update((v) => !v);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }
}

