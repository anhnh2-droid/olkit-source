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

import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_menu, lucide_rocket } from '@edmicro/olkit-icons/lucide';
import {
  OlCommand,
  type CommandGroup,
  type CommandItem,
} from '@edmicro/olkit/command';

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
}

export interface ThemeOption {
  id: string;
  name: string;
  icon: string;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, OlIcon, OlCommand],
  templateUrl: './layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_menu, lucide_rocket })],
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
   * Nhóm lệnh dựng thẳng từ HAI danh sách sidebar — một nguồn dữ liệu, hai chỗ
   * hiển thị. Thêm trang docs mới là bảng lệnh tự có, không phải khai lại.
   */
  readonly commandOpen = signal(false);

  readonly commandGroups = computed<CommandGroup[]>(() =>
    (
      [
        ['Nền tảng', this.foundationList],
        ['Component', this.componentList],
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

  /**
   * Khung có đang ở bậc `md:` trở lên không (48rem = 768px — đúng mốc Tailwind).
   *
   * Cần riêng một signal vì sidebar ẩn bằng `-translate-x-full`: nó chỉ DỊCH
   * HÌNH ẢNH, không gỡ khỏi luồng tiêu điểm. Đo khung hẹp (2026-09-16): 62 liên
   * kết nằm ngoài mép trái vẫn `visibility: visible`, vẫn nhận `.focus()` thật
   * — người dùng bàn phím phải Tab qua 62 mục vô hình mới tới được nội dung.
   *
   * Không thể chỉ dựa vào `!sidebarOpen()`: ở bậc `md:` sidebar LUÔN hiện nhờ
   * `md:translate-x-0` dù cờ đó là `false`, nên khoá theo cờ sẽ chặn nhầm
   * sidebar trên desktop.
   */
  readonly desktop = signal<boolean>(true);

  /** Sidebar bị gỡ khỏi luồng tiêu điểm khi nó đang trượt ra ngoài màn. */
  readonly sidebarInert = computed(() => !this.desktop() && !this.sidebarOpen());
  readonly selectedTheme = signal<string>('default');

  // Mở sẵn cả sáu. Đóng hết thì sidebar chỉ còn 6 dòng tiêu đề và 1 mục Blocks —
  // người đọc không thấy được phân cấp, phải bấm từng nhóm mới biết có gì bên
  // trong. Đo DOM trước khi sửa: 6 nhóm nhưng chỉ **9 liên kết** hiện ra trên
  // tổng 60 mục.

  /**
   * Hai theme: Ôn Luyện (mặc định) và Tiểu học.
   *
   * Bốn theme phụ cũ (`minimal` · `enterprise` · `playful` · `mono`) đã gỡ
   * 2026-09-21 theo VIỆC-029 — Figma chỉ có Ôn Luyện, code có 5 theme nên
   * 661 dòng `tokens.css` không ứng với thiết kế nào.
   *
   * `tieu-hoc` hiện là KHUNG RỖNG: chọn nó thì giao diện y hệt Ôn Luyện.
   * Giá trị thật sẽ đổ sau, xem chú thích trong `tokens.css`.
   */
  readonly themes: ThemeOption[] = [
    { id: 'default', name: 'Ôn Luyện', icon: 'palette' },
    { id: 'tieu-hoc', name: 'Tiểu học (đang dựng)', icon: 'backpack' },
  ];

  /**
   * NỀN TẢNG — token và tài nguyên dùng chung, không phải component.
   *
   * `avatar` từng nằm ở đây nhưng nó LÀ component (có API, có variant), nên đã
   * chuyển xuống `componentList`.
   */
  readonly foundationList: ComponentMenuItem[] = [
    { id: 'bat-dau', name: 'Bắt đầu (Getting started)', path: '/bat-dau', icon: 'rocket' },
    { id: 'colors', name: 'Colors (Màu sắc)', path: '/colors', icon: 'palette' },
    { id: 'typography', name: 'Typography (Kiểu chữ)', path: '/typography', icon: 'book' },
    { id: 'spacing', name: 'Spacing (Khoảng cách)', path: '/spacing', icon: 'ruler' },
    { id: 'radius-shadow', name: 'Radius & Shadow', path: '/radius-shadow', icon: 'layers' },
    { id: 'grid', name: 'Grid (Lưới bố cục)', path: '/grid', icon: 'widget' },
    { id: 'icons', name: 'Icons (Biểu tượng)', path: '/icons', icon: 'star-shine' },
    { id: 'patterns', name: 'Patterns (Hoạ tiết)', path: '/patterns', icon: 'three-squares' },
    {
      id: 'illustrations',
      name: 'Illustrations (Minh hoạ)',
      path: '/illustrations',
      icon: 'photo',
    },
    { id: 'logo', name: 'Logo', path: '/logo', icon: 'onluyen-logo' },
  ];

  /**
   * COMPONENT — 50 mục, xếp A→Z theo TÊN TIẾNG VIỆT.
   *
   * Trước đây chia sáu nhóm gập (CƠ BẢN · BIỂU MẪU · ĐIỀU HƯỚNG · HIỂN THỊ ·
   * PHẢN HỒI), mỗi nhóm một mảng + một signal `*Expanded`. Người đọc phải nhớ
   * component nằm nhóm nào mới tìm được; xếp phẳng A→Z thì tra thẳng.
   *
   * Khoá sắp xếp phải thay `đ` -> `d` BẰNG TAY: `đ` không phải `d` cộng dấu
   * phụ nên `NFD` không tách được, để nguyên thì "Đánh giá sao" nhảy lên trước
   * "Autocomplete".
   */
  readonly componentList: ComponentMenuItem[] = [
    { id: 'accordion', name: 'Accordion (Xếp gọn)', path: '/accordion', icon: 'list' },
    { id: 'alerts', name: 'Alerts (Cảnh báo)', path: '/alerts', icon: 'danger-triangle' },
    {
      id: 'app-header',
      name: 'App Header (Thanh trên)',
      path: '/app-header',
      badge: 'New',
      icon: 'lucide:panel-top',
    },
    {
      id: 'autocomplete',
      name: 'Autocomplete (Gợi ý)',
      path: '/autocomplete',
      badge: 'New',
      icon: 'lucide:search',
    },
    { id: 'avatar', name: 'Avatar (Ảnh đại diện)', path: '/avatar', icon: 'user-circle' },
    { id: 'badge', name: 'Badges (Huy hiệu)', path: '/badge', icon: 'lucide:badge-check' },
    { id: 'table', name: 'Bảng (Tables)', path: '/table', icon: 'lucide:table' },
    {
      id: 'data-table',
      name: 'Bảng dữ liệu (Data table)',
      path: '/data-table',
      badge: 'New',
      icon: 'lucide:table',
    },
    {
      id: 'carousel',
      name: 'Băng chuyền (Carousel)',
      path: '/carousel',
      icon: 'lucide:gallery-horizontal',
    },
    { id: 'banner', name: 'Banner (Dải thông báo)', path: '/banner', icon: 'letter' },
    { id: 'chart', name: 'Biểu đồ (Charts)', path: '/chart', icon: 'lucide:chart-column' },
    {
      id: 'chat-bubble',
      name: 'Bong bóng chat (Chat bubble)',
      path: '/chat-bubble',
      icon: 'lucide:message-circle',
    },
    {
      id: 'bottom-nav',
      name: 'Bottom Nav (Thanh dưới)',
      path: '/bottom-nav',
      icon: 'lucide:smartphone',
    },
    {
      id: 'breadcrumb',
      name: 'Breadcrumbs (Đường dẫn)',
      path: '/breadcrumb',
      icon: 'lucide:chevrons-right',
    },
    {
      id: 'button-group',
      name: 'Button Group (Nhóm nút)',
      path: '/button-group',
      icon: 'lucide:group',
    },
    {
      id: 'buttons',
      name: 'Buttons (Nút)',
      path: '/buttons',
      icon: 'lucide:mouse-pointer-click',
    },
    { id: 'card', name: 'Cards (Thẻ)', path: '/card', icon: 'lucide:credit-card' },
    {
      id: 'cascade-select',
      name: 'Cascade Select (Chọn liên kết)',
      path: '/cascade-select',
      icon: 'lucide:list-tree',
    },
    { id: 'tree', name: 'Cây (Tree)', path: '/tree', icon: 'lucide:list-tree' },
    {
      id: 'checkbox-radio',
      name: 'Checkbox & Radio',
      path: '/checkbox-radio',
      icon: 'lucide:square-check-big',
    },
    {
      id: 'clipboard',
      name: 'Clipboard (Sao chép)',
      path: '/clipboard',
      icon: 'lucide:clipboard',
    },
    { id: 'collapse', name: 'Collapse (Gập mở)', path: '/collapse', icon: 'minimize' },
    { id: 'rating', name: 'Đánh giá sao (Rating)', path: '/rating', icon: 'lucide:star' },
    { id: 'list-group', name: 'Danh sách (List)', path: '/list-group', icon: 'lucide:list' },
    {
      id: 'datepicker',
      name: 'Datepicker (Chọn ngày)',
      path: '/datepicker',
      icon: 'lucide:calendar-days',
    },
    {
      id: 'timeline',
      name: 'Dòng thời gian (Timelines)',
      path: '/timeline',
      icon: 'lucide:git-commit-vertical',
    },
    { id: 'drawer', name: 'Drawer (Ngăn kéo)', path: '/drawer', icon: 'minimize' },
    {
      id: 'dropdown',
      name: 'Dropdowns (Menu thả)',
      path: '/dropdown',
      icon: 'lucide:chevron-down',
    },
    {
      id: 'file-upload',
      name: 'File Upload (Tải tệp lên)',
      path: '/file-upload',
      badge: 'New',
      icon: 'lucide:file-up',
    },
    {
      id: 'floating-label',
      name: 'Floating Label (Nhãn nổi)',
      path: '/floating-label',
      icon: 'lucide:text-cursor-input',
    },
    { id: 'footer', name: 'Footer (Chân trang)', path: '/footer', icon: 'lucide:panel-bottom' },
    { id: 'forms', name: 'Forms (Biểu mẫu)', path: '/forms', icon: 'lucide:clipboard-list' },
    {
      id: 'icon-shape',
      name: 'Icon Shape (Khung icon)',
      path: '/icon-shape',
      badge: 'New',
      icon: 'lucide:shapes',
    },
    { id: 'kbd', name: 'KBD (Phím tắt)', path: '/kbd', icon: 'lucide:keyboard' },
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
    {
      id: 'menubar',
      name: 'Menubar (Thanh menu)',
      path: '/menubar',
      badge: 'New',
      icon: 'lucide:square-menu',
    },
    { id: 'modal', name: 'Modal (Hộp thoại)', path: '/modal', icon: 'layers' },
    { id: 'tabs', name: 'Nav Tabs (Thẻ tab)', path: '/tabs', icon: 'lucide:app-window' },
    { id: 'navbar', name: 'Navbar (Thanh trên)', path: '/navbar', icon: 'lucide:panel-top' },
    {
      id: 'pagination',
      name: 'Pagination (Phân trang)',
      path: '/pagination',
      icon: 'lucide:ellipsis',
    },
    { id: 'popover', name: 'Popover (Bảng nổi)', path: '/popover', icon: 'widget' },
    {
      id: 'range-slider',
      name: 'Range Slider (Thanh trượt)',
      path: '/range-slider',
      icon: 'lucide:sliders-horizontal',
    },
    {
      id: 'resizable',
      name: 'Resizable (Khung chia kéo)',
      path: '/resizable',
      icon: 'lucide:columns-2',
    },
    {
      id: 'select',
      name: 'Select (Ô chọn)',
      path: '/select',
      badge: 'New',
      icon: 'lucide:square-chevron-down',
    },
    { id: 'sidebar', name: 'Sidebar (Thanh bên)', path: '/sidebar', icon: 'lucide:panel-left' },
    { id: 'skeleton', name: 'Skeleton (Khung chờ)', path: '/skeleton', icon: 'document' },
    {
      id: 'speed-dial',
      name: 'Speed Dial (Hành động nhanh)',
      path: '/speed-dial',
      icon: 'add-circle',
    },
    { id: 'spinner', name: 'Spinners (Vòng quay)', path: '/spinner', icon: 'refresh-circle' },
    { id: 'stepper', name: 'Stepper (Tiến trình)', path: '/stepper', icon: 'lucide:list-checks' },
    {
      id: 'progress',
      name: 'Thanh tiến trình (Progress bars)',
      path: '/progress',
      icon: 'lucide:loader',
    },
    { id: 'gallery', name: 'Thư viện ảnh (Gallery)', path: '/gallery', icon: 'lucide:image' },
    { id: 'utilities', name: 'Tiện ích (Utilities)', path: '/utilities', icon: 'lucide:wrench' },
    {
      id: 'timepicker',
      name: 'Timepicker (Chọn giờ)',
      path: '/timepicker',
      badge: 'New',
      icon: 'lucide:clock',
    },
    { id: 'toast', name: 'Toasts (Thông báo)', path: '/toast', icon: 'chat-round' },
    { id: 'toggle', name: 'Toggle (Công tắc)', path: '/toggle', icon: 'lucide:toggle-left' },
    { id: 'tooltip', name: 'Tooltips (Chú thích)', path: '/tooltip', icon: 'info-circle' },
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

    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(min-width: 48rem)');
      this.desktop.set(mq.matches);
      const onChange = (e: MediaQueryListEvent) => this.desktop.set(e.matches);
      mq.addEventListener('change', onChange);
      this.destroyRef.onDestroy(() => mq.removeEventListener('change', onChange));
    }

    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => {
        this.sidebarOpen.set(false);
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
      });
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
    { id: 'foundation', label: 'NỀN TẢNG', items: this.foundationList },
    { id: 'component', label: 'COMPONENT', items: this.componentList },
  ];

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
