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
  readonly navigationExpanded = signal<boolean>(true);
  readonly displayExpanded = signal<boolean>(true);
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
    { id: 'colors', name: 'Colors (Màu sắc)', path: '/colors', icon: 'palette' },
    { id: 'typography', name: 'Typography (Kiểu chữ)', path: '/typography', icon: 'book' },
    { id: 'spacing', name: 'Spacing (Khoảng cách)', path: '/spacing', icon: 'ruler' },
    { id: 'radius-shadow', name: 'Radius & Shadow', path: '/radius-shadow', icon: 'layers' },
    { id: 'grid', name: 'Grid (Lưới bố cục)', path: '/grid', icon: 'widget' },
    { id: 'icons', name: 'Icons (Biểu tượng)', path: '/icons', icon: 'star-shine' },
    { id: 'avatar', name: 'Avatar (Ảnh đại diện)', path: '/avatar', icon: 'user-circle' },
    { id: 'patterns', name: 'Patterns (Hoạ tiết)', path: '/patterns', icon: 'three-squares' },
    { id: 'illustrations', name: 'Illustrations (Minh hoạ)', path: '/illustrations', icon: 'photo' },
    { id: 'logo', name: 'Logo', path: '/logo', icon: 'onluyen-logo' },
  ];

  // —————— CƠ BẢN —————— (Base Components)
  readonly basicList: ComponentMenuItem[] = [
    { id: 'buttons', name: '↳ Buttons (Nút)', path: '/buttons' },
    { id: 'button-group', name: '↳ Button Group (Nhóm nút)', path: '/button-group' },
    { id: 'badge', name: '↳ Badges (Huy hiệu)', path: '/badge' },
    { id: 'icon-shape', name: '↳ Icon Shape (Khung icon)', path: '/icon-shape', badge: 'New' },
    { id: 'kbd', name: '↳ KBD (Phím tắt)', path: '/kbd' },
    { id: 'card', name: '↳ Cards (Thẻ)', path: '/card' },
  ];

  // —————— BIỂU MẪU —————— (Forms)
  readonly formsList: ComponentMenuItem[] = [
    { id: 'forms', name: '↳ Forms (Biểu mẫu)', path: '/forms' },
    { id: 'floating-label', name: '↳ Floating Label (Nhãn nổi)', path: '/floating-label' },
    { id: 'checkbox-radio', name: '↳ Checkbox & Radio', path: '/checkbox-radio' },
    { id: 'toggle', name: '↳ Toggle (Công tắc)', path: '/toggle' },
    { id: 'range-slider', name: '↳ Range Slider (Thanh trượt)', path: '/range-slider' },
    { id: 'datepicker', name: '↳ Datepicker (Chọn ngày)', path: '/datepicker' },
    { id: 'timepicker', name: '↳ Timepicker (Chọn giờ)', path: '/timepicker', badge: 'New' },
    { id: 'autocomplete', name: '↳ Autocomplete (Gợi ý)', path: '/autocomplete', badge: 'New' },
  ];

  // —————— ĐIỀU HƯỚNG —————— (Navigation)
  readonly navigationList: ComponentMenuItem[] = [
    { id: 'navbar', name: '↳ Navbar (Thanh trên)', path: '/navbar', badge: '3279' },
    { id: 'sidebar', name: '↳ Sidebar (Thanh bên)', path: '/sidebar', badge: '3279' },
    { id: 'bottom-nav', name: '↳ Bottom Nav (Thanh dưới)', path: '/bottom-nav', badge: '208' },
    { id: 'tabs', name: '↳ Nav Tabs (Thẻ tab)', path: '/tabs', badge: '3283' },
    { id: 'breadcrumb', name: '↳ Breadcrumbs (Đường dẫn)', path: '/breadcrumb', badge: '3284' },
    { id: 'pagination', name: '↳ Pagination (Phân trang)', path: '/pagination', badge: '3284' },
    { id: 'stepper', name: '↳ Stepper (Tiến trình)', path: '/stepper', badge: '110' },
    { id: 'dropdown', name: '↳ Dropdowns (Menu thả)', path: '/dropdown', badge: '3282' },
  ];

  // —————— HIỂN THỊ —————— (Display)
  readonly displayList: ComponentMenuItem[] = [
    { id: 'table', name: '↳ Bảng (Tables)', path: '/table', badge: '3284' },
    { id: 'list-group', name: '↳ Danh sách (List)', path: '/list-group' },
    { id: 'tree', name: '↳ Cây (Tree)', path: '/tree' },
    { id: 'chart', name: '↳ Biểu đồ (Charts)', path: '/chart', badge: '3304' },
    { id: 'progress', name: '↳ Thanh tiến trình (Progress bars)', path: '/progress' },
    { id: 'timeline', name: '↳ Dòng thời gian (Timelines)', path: '/timeline' },
    { id: 'gallery', name: '↳ Thư viện ảnh (Gallery)', path: '/gallery' },
    { id: 'carousel', name: '↳ Băng chuyền (Carousel)', path: '/carousel' },
    { id: 'jumbotron', name: '↳ Khối giới thiệu (Jumbotron)', path: '/jumbotron' },
    { id: 'device-mockup', name: '↳ Khung thiết bị (Device mockups)', path: '/device-mockup' },
    { id: 'rating', name: '↳ Đánh giá sao (Rating)', path: '/rating' },
    { id: 'chat-bubble', name: '↳ Bong bóng chat (Chat bubble)', path: '/chat-bubble' },
  ];

  // —————— THÀNH PHẦN KHÁC —————— (Other Components)
  readonly otherComponentsList: ComponentMenuItem[] = [
    { id: 'accordion', name: '↳ Accordion', path: '/accordion' },
    { id: 'alerts', name: '↳ Alerts (Cảnh báo)', path: '/alerts', badge: '3284' },
    { id: 'modal', name: '↳ Modal (Hộp thoại)', path: '/modal' },
    { id: 'skeleton', name: '↳ Skeleton', path: '/skeleton' },
    { id: 'spinner', name: '↳ Spinner', path: '/spinner' },
    { id: 'toast', name: '↳ Toast (Thông báo)', path: '/toast' },
    { id: 'tooltip', name: '↳ Tooltip (Chú thích)', path: '/tooltip' },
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
    if (this.navigationList.some((item) => cleanUrl.startsWith(item.path))) {
      this.navigationExpanded.set(true);
    }
    if (this.displayList.some((item) => cleanUrl.startsWith(item.path))) {
      this.displayExpanded.set(true);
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

  toggleNavigation(): void {
    this.navigationExpanded.update((v) => !v);
  }

  toggleDisplay(): void {
    this.displayExpanded.update((v) => !v);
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

