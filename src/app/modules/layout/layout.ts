import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
  type WritableSignal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { IconComponent } from '../../../../projects/olkit/src/lib/icon/icon.component';
import {
  CommandComponent,
  type CommandGroup,
  type CommandItem,
} from '../../../../projects/olkit/src/lib/command/command.component';

export interface ComponentMenuItem {
  id: string;
  name: string;
  path: string;
  icon?: string;
  badge?: string;
}

/**
 * Một nhóm trong sidebar. Gộp danh sách mục và trạng thái gập-mở vào cùng một
 * chỗ, thay cho lối cũ: mỗi nhóm một mảng `*List`, một signal `*Expanded`, một
 * hàm `toggle*()` và một khối HTML copy-paste — thêm nhóm phải sửa bốn chỗ.
 */
export interface SidebarGroup {
  id: string;
  label: string;
  items: ComponentMenuItem[];
  expanded: WritableSignal<boolean>;
}

export interface ThemeOption {
  id: string;
  name: string;
  icon: string;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    IconComponent,
    CommandComponent,
  ],
  templateUrl: './layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutComponent {
  private readonly router = inject(Router);

  /**
   * Bảng lệnh ⌘K.
   *
   * Trước đây thanh đầu trang có một ô tìm kiếm kèm nhãn ⌘K, nhưng chú thích
   * trong mã ghi thẳng "Search bar mockup": ô đó KHÔNG có một binding nào và
   * phím ⌘K không làm gì. Giao diện hứa một thứ không tồn tại — cùng loại lỗi
   * với trang /icons từng hứa mã `olkit:*` mà registry không có.
   *
   * Nhóm lệnh dựng thẳng từ sáu danh sách sidebar, nên thêm trang docs mới là
   * bảng lệnh tự có, không phải khai lại lần nữa.
   */
  readonly commandOpen = signal(false);

  readonly commandGroups = computed<CommandGroup[]>(() =>
    (
      [
        ['Nền tảng', this.foundationList],
        ['Cơ bản', this.basicList],
        ['Biểu mẫu', this.formsList],
        ['Điều hướng', this.navigationList],
        ['Hiển thị', this.displayList],
        ['Phản hồi', this.feedbackList],
      ] as const
    ).map(([label, list]) => ({
      label,
      items: list.map((m) => ({
        id: m.id,
        label: m.name,
        icon: m.icon,
        hint: m.path,
      })),
    })),
  );

  onCommandSelect(item: CommandItem): void {
    if (item.hint) void this.router.navigateByUrl(item.hint);
  }
  private readonly destroyRef = inject(DestroyRef);

  readonly isDarkMode = signal<boolean>(false);
  readonly sidebarOpen = signal<boolean>(false);
  readonly selectedTheme = signal<string>('default');

  // Mở sẵn cả sáu. Đóng hết thì sidebar chỉ còn 6 dòng tiêu đề và 1 mục Blocks —
  // người đọc không thấy được phân cấp, phải bấm từng nhóm mới biết có gì bên
  // trong. Đo DOM trước khi sửa: 6 nhóm nhưng chỉ **9 liên kết** hiện ra trên
  // tổng 60 mục.
  readonly foundationExpanded = signal<boolean>(true);
  readonly basicExpanded = signal<boolean>(true);
  readonly formsExpanded = signal<boolean>(true);
  readonly navigationExpanded = signal<boolean>(true);
  readonly displayExpanded = signal<boolean>(true);
  readonly feedbackExpanded = signal<boolean>(true);

  readonly themes: ThemeOption[] = [
    { id: 'default', name: 'Default (Figma)', icon: 'palette' },
    { id: 'minimal', name: 'Minimal (0px radius)', icon: 'minimize' },
    { id: 'enterprise', name: 'Enterprise (Compact)', icon: 'case' },
    { id: 'playful', name: 'Playful (Rounded)', icon: 'star' },
    { id: 'mono', name: 'Mono (High Contrast)', icon: 'sun' },
  ];

  // NỀN TẢNG (Foundation)
  readonly foundationList: ComponentMenuItem[] = [
    { id: 'bat-dau', name: 'Bắt đầu (Getting started)', path: '/bat-dau', icon: 'rocket' },
    { id: 'colors', name: 'Colors (Màu sắc)', path: '/colors', icon: 'palette' },
    { id: 'typography', name: 'Typography (Kiểu chữ)', path: '/typography', icon: 'book' },
    { id: 'spacing', name: 'Spacing (Khoảng cách)', path: '/spacing', icon: 'ruler' },
    { id: 'radius-shadow', name: 'Radius & Shadow', path: '/radius-shadow', icon: 'layers' },
    { id: 'grid', name: 'Grid (Lưới bố cục)', path: '/grid', icon: 'widget' },
    { id: 'icons', name: 'Icons (Biểu tượng)', path: '/icons', icon: 'star-shine' },
    { id: 'avatar', name: 'Avatar (Ảnh đại diện)', path: '/avatar', icon: 'user-circle' },
    { id: 'patterns', name: 'Patterns (Hoạ tiết)', path: '/patterns', icon: 'three-squares' },
    {
      id: 'illustrations',
      name: 'Illustrations (Minh hoạ)',
      path: '/illustrations',
      icon: 'photo',
    },
    { id: 'logo', name: 'Logo', path: '/logo', icon: 'onluyen-logo' },
  ];

  // —————— CƠ BẢN —————— (Base Components)
  readonly basicList: ComponentMenuItem[] = [
    {
      id: 'buttons',
      name: 'Buttons (Nút)',
      path: '/buttons',
      icon: 'lucide:mouse-pointer-click',
    },
    {
      id: 'button-group',
      name: 'Button Group (Nhóm nút)',
      path: '/button-group',
      icon: 'lucide:group',
    },
    { id: 'badge', name: 'Badges (Huy hiệu)', path: '/badge', icon: 'lucide:badge-check' },
    {
      id: 'icon-shape',
      name: 'Icon Shape (Khung icon)',
      path: '/icon-shape',
      badge: 'New',
      icon: 'lucide:shapes',
    },
    { id: 'kbd', name: 'KBD (Phím tắt)', path: '/kbd', icon: 'lucide:keyboard' },
    { id: 'card', name: 'Cards (Thẻ)', path: '/card', icon: 'lucide:credit-card' },
    {
      id: 'clipboard',
      name: 'Clipboard (Sao chép)',
      path: '/clipboard',
      icon: 'lucide:clipboard',
    },
    { id: 'footer', name: 'Footer (Chân trang)', path: '/footer', icon: 'lucide:panel-bottom' },
  ];

  // —————— BIỂU MẪU —————— (Forms)
  readonly formsList: ComponentMenuItem[] = [
    { id: 'forms', name: 'Forms (Biểu mẫu)', path: '/forms', icon: 'lucide:clipboard-list' },
    {
      id: 'floating-label',
      name: 'Floating Label (Nhãn nổi)',
      path: '/floating-label',
      icon: 'lucide:text-cursor-input',
    },
    {
      id: 'checkbox-radio',
      name: 'Checkbox & Radio',
      path: '/checkbox-radio',
      icon: 'lucide:square-check-big',
    },
    { id: 'toggle', name: 'Toggle (Công tắc)', path: '/toggle', icon: 'lucide:toggle-left' },
    {
      id: 'range-slider',
      name: 'Range Slider (Thanh trượt)',
      path: '/range-slider',
      icon: 'lucide:sliders-horizontal',
    },
    {
      id: 'datepicker',
      name: 'Datepicker (Chọn ngày)',
      path: '/datepicker',
      icon: 'lucide:calendar-days',
    },
    {
      id: 'timepicker',
      name: 'Timepicker (Chọn giờ)',
      path: '/timepicker',
      badge: 'New',
      icon: 'lucide:clock',
    },
    {
      id: 'autocomplete',
      name: 'Autocomplete (Gợi ý)',
      path: '/autocomplete',
      badge: 'New',
      icon: 'lucide:search',
    },
  ];

  // —————— ĐIỀU HƯỚNG —————— (Navigation)
  readonly navigationList: ComponentMenuItem[] = [
    { id: 'navbar', name: 'Navbar (Thanh trên)', path: '/navbar', icon: 'lucide:panel-top' },
    { id: 'sidebar', name: 'Sidebar (Thanh bên)', path: '/sidebar', icon: 'lucide:panel-left' },
    {
      id: 'bottom-nav',
      name: 'Bottom Nav (Thanh dưới)',
      path: '/bottom-nav',
      icon: 'lucide:smartphone',
    },
    { id: 'tabs', name: 'Nav Tabs (Thẻ tab)', path: '/tabs', icon: 'lucide:app-window' },
    {
      id: 'breadcrumb',
      name: 'Breadcrumbs (Đường dẫn)',
      path: '/breadcrumb',
      icon: 'lucide:chevrons-right',
    },
    {
      id: 'pagination',
      name: 'Pagination (Phân trang)',
      path: '/pagination',
      icon: 'lucide:ellipsis',
    },
    { id: 'stepper', name: 'Stepper (Tiến trình)', path: '/stepper', icon: 'lucide:list-checks' },
    {
      id: 'dropdown',
      name: 'Dropdowns (Menu thả)',
      path: '/dropdown',
      icon: 'lucide:chevron-down',
    },
  ];

  // —————— HIỂN THỊ —————— (Display)
  readonly displayList: ComponentMenuItem[] = [
    { id: 'table', name: 'Bảng (Tables)', path: '/table', icon: 'lucide:table' },
    { id: 'list-group', name: 'Danh sách (List)', path: '/list-group', icon: 'lucide:list' },
    { id: 'tree', name: 'Cây (Tree)', path: '/tree', icon: 'lucide:list-tree' },
    { id: 'chart', name: 'Biểu đồ (Charts)', path: '/chart', icon: 'lucide:chart-column' },
    {
      id: 'progress',
      name: 'Thanh tiến trình (Progress bars)',
      path: '/progress',
      icon: 'lucide:loader',
    },
    {
      id: 'timeline',
      name: 'Dòng thời gian (Timelines)',
      path: '/timeline',
      icon: 'lucide:git-commit-vertical',
    },
    { id: 'gallery', name: 'Thư viện ảnh (Gallery)', path: '/gallery', icon: 'lucide:image' },
    {
      id: 'carousel',
      name: 'Băng chuyền (Carousel)',
      path: '/carousel',
      icon: 'lucide:gallery-horizontal',
    },
    {
      id: 'jumbotron',
      name: 'Khối giới thiệu (Jumbotron)',
      path: '/jumbotron',
      icon: 'lucide:megaphone',
    },
    {
      id: 'device-mockup',
      name: 'Khung thiết bị (Device mockups)',
      path: '/device-mockup',
      icon: 'lucide:monitor',
    },
    { id: 'rating', name: 'Đánh giá sao (Rating)', path: '/rating', icon: 'lucide:star' },
    {
      id: 'chat-bubble',
      name: 'Bong bóng chat (Chat bubble)',
      path: '/chat-bubble',
      icon: 'lucide:message-circle',
    },
    { id: 'utilities', name: 'Tiện ích (Utilities)', path: '/utilities', icon: 'lucide:wrench' },
  ];

  // —————— PHẢN HỒI —————— (Feedback - Dưới cùng theo chuẩn Figma)
  readonly feedbackList: ComponentMenuItem[] = [
    { id: 'alerts', name: 'Alerts (Cảnh báo)', path: '/alerts', icon: 'danger-triangle' },
    { id: 'toast', name: 'Toasts (Thông báo)', path: '/toast', icon: 'chat-round' },
    { id: 'banner', name: 'Banner (Dải thông báo)', path: '/banner', icon: 'letter' },
    { id: 'modal', name: 'Modal (Hộp thoại)', path: '/modal', icon: 'layers' },
    { id: 'drawer', name: 'Drawer (Ngăn kéo)', path: '/drawer', icon: 'minimize' },
    { id: 'popover', name: 'Popover (Bảng nổi)', path: '/popover', icon: 'widget' },
    { id: 'tooltip', name: 'Tooltips (Chú thích)', path: '/tooltip', icon: 'info-circle' },
    { id: 'spinner', name: 'Spinners (Vòng quay)', path: '/spinner', icon: 'refresh-circle' },
    { id: 'skeleton', name: 'Skeleton (Khung chờ)', path: '/skeleton', icon: 'document' },
    { id: 'accordion', name: 'Accordion (Xếp gọn)', path: '/accordion', icon: 'list' },
    { id: 'collapse', name: 'Collapse (Gập mở)', path: '/collapse', icon: 'minimize' },
    {
      id: 'speed-dial',
      name: 'Speed Dial (Hành động nhanh)',
      path: '/speed-dial',
      icon: 'add-circle',
    },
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
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => {
        this.updateActiveSection(event.urlAfterRedirects || event.url);
        this.sidebarOpen.set(false);
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
      });
  }

  private updateActiveSection(url: string): void {
    const cleanUrl = url.split('?')[0].split('#')[0];

    const isFoundation =
      this.foundationList.some((item) => cleanUrl.startsWith(item.path)) ||
      cleanUrl === '/' ||
      cleanUrl === '/dashboard';
    const isBasic = this.basicList.some((item) => cleanUrl.startsWith(item.path));
    const isForms = this.formsList.some((item) => cleanUrl.startsWith(item.path));
    const isNavigation = this.navigationList.some((item) => cleanUrl.startsWith(item.path));
    const isDisplay = this.displayList.some((item) => cleanUrl.startsWith(item.path));
    const isFeedback = this.feedbackList.some((item) => cleanUrl.startsWith(item.path));

    // CHỈ MỞ, không đóng. Bản cũ dùng `.set(isX)` nên mỗi lần điều hướng là
    // **đóng năm nhóm còn lại** — đó mới là lý do sidebar trông không có phân
    // cấp, chứ không phải thiếu nhóm. Đo DOM: 6 nhóm mà chỉ 9/60 mục hiện ra.
    // Nay nhóm của trang đang xem tự mở, các nhóm khác giữ nguyên ý người dùng.
    if (isFoundation) this.foundationExpanded.set(true);
    if (isBasic) this.basicExpanded.set(true);
    if (isForms) this.formsExpanded.set(true);
    if (isNavigation) this.navigationExpanded.set(true);
    if (isDisplay) this.displayExpanded.set(true);
    if (isFeedback) this.feedbackExpanded.set(true);
  }

  /**
   * Mục cấp cao, nằm trên mọi nhóm và luôn hiện.
   *
   * Blocks tách khỏi nhóm CƠ BẢN vì nó khác loại: năm nhóm kia liệt kê từng
   * component, Blocks là các màn hình ghép sẵn từ nhiều component. reui cũng
   * tách hẳn thành trang riêng `/blocks`.
   */
  readonly topLevel: ComponentMenuItem[] = [
    { id: 'blocks', name: 'Blocks (Mảng giao diện)', path: '/blocks', icon: 'lucide:layout-grid' },
  ];

  /**
   * Sáu nhóm mô tả bằng MỘT mảng dữ liệu, thay cho lối cũ: mỗi nhóm một mảng
   * `*List`, một signal `*Expanded`, một hàm `toggle*()` và một khối HTML
   * copy-paste 58 dòng. Thêm một nhóm trước đây phải sửa bốn chỗ.
   *
   * `commandGroups` đã chứng minh sáu nhóm mô tả được bằng dữ liệu; đây chỉ là
   * áp cùng cách cho sidebar.
   */
  readonly sidebarGroups: SidebarGroup[] = [
    {
      id: 'foundation',
      label: 'NỀN TẢNG',
      items: this.foundationList,
      expanded: this.foundationExpanded,
    },
    { id: 'basic', label: 'CƠ BẢN', items: this.basicList, expanded: this.basicExpanded },
    { id: 'forms', label: 'BIỂU MẪU', items: this.formsList, expanded: this.formsExpanded },
    {
      id: 'navigation',
      label: 'ĐIỀU HƯỚNG',
      items: this.navigationList,
      expanded: this.navigationExpanded,
    },
    { id: 'display', label: 'HIỂN THỊ', items: this.displayList, expanded: this.displayExpanded },
    {
      id: 'feedback',
      label: 'PHẢN HỒI',
      items: this.feedbackList,
      expanded: this.feedbackExpanded,
    },
  ];

  toggleGroup(nhom: SidebarGroup): void {
    nhom.expanded.update((v) => !v);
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

  toggleFeedback(): void {
    this.feedbackExpanded.update((v) => !v);
  }

  toggleNavigation(): void {
    this.navigationExpanded.update((v) => !v);
  }

  toggleDisplay(): void {
    this.displayExpanded.update((v) => !v);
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
