import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlButton } from '@edmicro/olkit/button';
import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlInput } from '@edmicro/olkit/input';
import {
  OlNavbar,
  OlNavbarItem,
  OlNavDropdown,
  type NavbarCollapseAt,
} from '@edmicro/olkit/navbar';
import { OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  lucide_chevron_down,
  lucide_earth,
  lucide_file_text,
  lucide_info,
  lucide_pen,
  lucide_search,
  lucide_sparkles,
  lucide_users,
} from '@edmicro/olkit-icons/lucide';
import {
  solar_alt_arrow_down_linear,
  solar_bell_linear,
  solar_hamburger_menu_linear,
  solar_logout_2_linear,
  solar_monitor_linear,
  solar_phone_linear,
  solar_user_circle_linear,
} from '@edmicro/olkit-icons/solar';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

/** Một mục menu thanh trên LMS — có `children` thì là menu thả xuống. */
interface LmsMenuItem {
  id: string;
  label: string;
  icon: string;
  children?: { id: string; label: string; icon: string }[];
}

interface LmsNotification {
  id: string;
  title: string;
  time: string;
  unread: boolean;
}

@Component({
  selector: 'app-navbar-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlNavbar,
    OlNavbarItem,
    OlNavDropdown,
    OlDropdownItem,
    OlAvatar,
    OlButton,
    OlIcon,
    OlSelect,
    OlSegmented,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './navbar-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      lucide_chevron_down,
      lucide_earth,
      lucide_file_text,
      lucide_info,
      lucide_pen,
      lucide_search,
      lucide_sparkles,
      lucide_users,
      solar_alt_arrow_down_linear,
      solar_bell_linear,
      solar_hamburger_menu_linear,
      solar_logout_2_linear,
      solar_monitor_linear,
      solar_phone_linear,
      solar_user_circle_linear,
    }),
  ],
})
export class NavbarDocComponent {
  // ── Mega-menu nhiều cột ──────────────────────────────────────────
  readonly megaMenuHtml = `<!-- columns=3: panel thành lưới ba cột từ breakpoint md.
     Dưới md LUÔN một cột — hai cột trên màn 390px là mỗi cột 150px. -->
<ol-nav-dropdown label="Khám phá" [columns]="3">
  <div>
    <p>Học tập</p>
    <a href="/bai-giang">Bài giảng</a>
    <a href="/luyen-de">Luyện đề</a>
  </div>
  <div>
    <p>Kiểm tra</p>
    <a href="/de-thi">Đề thi thử</a>
  </div>
  <div>
    <p>Cá nhân</p>
    <a href="/tien-trinh">Tiến trình</a>
  </div>
</ol-nav-dropdown>

<!-- fullWidth: panel trải hết chiều ngang navbar thay vì bám mép nút.
     Mega-menu bám mép nút thì nửa panel tràn ra ngoài màn khi nút nằm
     bên phải. -->
<ol-nav-dropdown label="Khám phá" [columns]="4" [fullWidth]="true"> … </ol-nav-dropdown>`;

  // ── Sự kiện mở/đóng menu di động ─────────────────────────────────
  readonly mobileMenuState = signal<string>('(chưa bấm)');
  readonly mobileToggleCount = signal<number>(0);

  /**
   * Giá trị bắn ra là trạng thái MỚI, không phải trạng thái cũ.
   *
   * `true` khi vừa mở, `false` khi vừa đóng. Đọc ngược là khoá cuộn nền đúng
   * lúc menu đóng và thả đúng lúc menu mở — lỗi nhìn thấy ngay nhưng dễ viết
   * sai vì tên sự kiện là "toggle".
   */
  onMobileToggle(isOpen: boolean): void {
    this.mobileMenuState.set(isOpen ? 'true — vừa MỞ' : 'false — vừa ĐÓNG');
    this.mobileToggleCount.update((n) => n + 1);
  }

  readonly mobileMenuHtml = `<ol-navbar brandName="Ôn Luyện" (onToggleMobileMenu)="onToggle($event)">
  <ol-navbar-item href="#" [active]="true">Trang chủ</ol-navbar-item>
  <ol-navbar-item href="#">Bài tập</ol-navbar-item>
</ol-navbar>`;

  readonly mobileMenuTs = `// Giá trị bắn ra là trạng thái MỚI: true khi vừa mở, false khi vừa đóng.
// Đọc ngược là khoá cuộn nền đúng lúc menu ĐÓNG — dễ viết sai vì tên sự
// kiện là "toggle".
onToggle(dangMo: boolean): void {
  document.body.style.overflow = dangMo ? 'hidden' : '';
}`;

  // ── Ví dụ 1: thanh trên LMS ─────────────────────────────────────────
  //
  // Menu khai MỘT lần, dùng chung cho thanh desktop và menu gập mobile — hai
  // bản chép tay là mời chúng lệch nhau (mục thêm ở desktop quên thêm mobile).

  readonly lmsMenu: LmsMenuItem[] = [
    { id: 'overview', label: 'Tổng quan', icon: 'solar:home-2-linear' },
    { id: 'attendance', label: 'Điểm danh', icon: 'solar:clipboard-check-linear' },
    { id: 'emulation', label: 'Sổ Thi Đua', icon: 'solar:cup-star-linear' },
    {
      id: 'classes',
      label: 'Lớp học',
      icon: 'solar:users-group-rounded-linear',
      children: [
        { id: 'class-10a1', label: 'Lớp 10A1 — Chủ nhiệm', icon: 'solar:medal-ribbon-star-linear' },
        { id: 'class-10a2', label: 'Lớp 10A2', icon: 'solar:users-group-rounded-linear' },
        { id: 'class-11b1', label: 'Lớp 11B1', icon: 'solar:users-group-rounded-linear' },
        { id: 'class-all', label: 'Tất cả lớp dạy', icon: 'solar:checklist-minimalistic-linear' },
      ],
    },
    {
      id: 'reports',
      label: 'Báo cáo',
      icon: 'solar:chart-2-linear',
      children: [
        { id: 'report-learning', label: 'Kết quả học tập', icon: 'solar:graph-up-linear' },
        { id: 'report-attendance', label: 'Chuyên cần', icon: 'solar:calendar-linear' },
        { id: 'report-emulation', label: 'Thi đua theo tuần', icon: 'solar:cup-star-linear' },
      ],
    },
  ];

  /** Trang đang mở — id của mục cấp một HOẶC mục con. */
  readonly lmsPage = signal<string>('emulation');

  /** Mục cấp một đang sáng: chính nó, hoặc cha của mục con đang mở. */
  isLmsActive(item: LmsMenuItem): boolean {
    const page = this.lmsPage();
    return item.id === page || !!item.children?.some((c) => c.id === page);
  }

  readonly lmsPageLabel = computed(() => {
    for (const item of this.lmsMenu) {
      if (item.id === this.lmsPage()) return item.label;
      const child = item.children?.find((c) => c.id === this.lmsPage());
      if (child) return `${item.label} › ${child.label}`;
    }
    return '';
  });

  /** Menu gập (mobile): mở/đóng — đóng lại ngay khi chọn một trang. */
  readonly lmsMenuCollapsed = signal<boolean>(true);

  // ── Ví dụ 1b: mốc gập menu ──────────────────────────────────────────
  readonly collapsePoints: NavbarCollapseAt[] = ['md', 'lg', 'xl'];
  readonly collapseWidthOptions: SegmentedOption[] = [640, 900, 1100, 1300].map((w) => ({
    value: w,
    label: `${w}px`,
  }));
  readonly collapseWidth = signal<string | number | null>(900);
  readonly collapseMenu = [
    { label: 'Tổng quan', icon: 'solar:home-2-linear', active: true },
    { label: 'Điểm danh', icon: 'solar:clipboard-check-linear', active: false },
    { label: 'Sổ Thi Đua', icon: 'solar:cup-star-linear', active: false },
    { label: 'Lớp học', icon: 'solar:users-group-rounded-linear', active: false },
  ];
  readonly collapseAtCode = `<!-- Giữ menu trên thanh tới 768px; chật thì tự co full → medium → text → chỉ icon -->
<ol-navbar collapseAt="md" [compactItems]="true">
  <ol-navbar-item icon="solar:home-2-linear" [active]="true">Tổng quan</ol-navbar-item>
  <ol-navbar-item icon="solar:clipboard-check-linear">Điểm danh</ol-navbar-item>
  <ol-navbar-item icon="solar:cup-star-linear">Sổ Thi Đua</ol-navbar-item>
  <ol-navbar-item icon="solar:users-group-rounded-linear">Lớp học</ol-navbar-item>
  <div slot="actions"><ol-avatar text="HL" size="sm" /></div>
</ol-navbar>

<!-- Gập ở 1024px -->
<ol-navbar collapseAt="lg">…</ol-navbar>

<!-- Mặc định: gập ở 1248px -->
<ol-navbar>…</ol-navbar>`;
  readonly collapseAtTs = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar'
import { OlNavbar } from '@edmicro/olkit/navbar';

@Component({
  standalone: true,
  imports: [OlNavbar, OlNavbarItem, OlAvatar],
  templateUrl: './navbar-collapse.html',
})
export class NavbarCollapseComponent {}`;
  /** Nhóm đang bung trong menu gập. Mặc định bung nhóm chứa trang đang mở. */
  readonly lmsExpanded = signal<string | null>(null);

  goLms(id: string): void {
    this.lmsPage.set(id);
    this.lmsMenuCollapsed.set(true);
  }

  toggleLmsGroup(id: string): void {
    this.lmsExpanded.update((cur) => (cur === id ? null : id));
  }

  readonly schoolYears = ['2026-2027', '2025-2026', '2024-2025'];
  readonly schoolYearOptions: SelectOption[] = this.schoolYears.map((y) => ({
    label: y,
    value: y,
  }));
  readonly selectedSchoolYear = signal<string>('2026-2027');

  /**
   * Nút sáng/tối trong MẪU chỉ đổi icon — không bật `.dark` cho cả trang docs,
   * vì trang đã có nút riêng ở thanh trên và hai nút tranh nhau một trạng thái.
   * Ở ứng dụng thật, nối vào service giao diện của app.
   */
  readonly darkPreview = signal<boolean>(false);

  readonly lmsNotifications = signal<LmsNotification[]>([
    {
      id: 'n1',
      title: 'Lớp 10A1 còn 5 học sinh chưa điểm danh hôm nay',
      time: '5 phút trước',
      unread: true,
    },
    {
      id: 'n2',
      title: 'Tổ chuyên môn Toán gửi kế hoạch tuần 6',
      time: '1 giờ trước',
      unread: true,
    },
    {
      id: 'n3',
      title: 'Sổ thi đua tuần 5 đã được ban giám hiệu duyệt',
      time: 'Hôm qua',
      unread: true,
    },
    {
      id: 'n4',
      title: 'Nhắc lịch họp hội đồng sư phạm thứ Sáu',
      time: '2 ngày trước',
      unread: false,
    },
  ]);
  readonly lmsUnread = computed(() => this.lmsNotifications().filter((n) => n.unread).length);

  markLmsRead(id: string): void {
    this.lmsNotifications.update((list) =>
      list.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    );
  }

  markAllLmsRead(): void {
    this.lmsNotifications.update((list) => list.map((n) => ({ ...n, unread: false })));
  }

  /** Mục trong menu gập — gộp một chuỗi vì đang chọn đổi cả nền lẫn chữ. */
  mobileTabClass(active: boolean): string {
    const base =
      'flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm transition-colors';
    return active
      ? `${base} bg-brand-soft font-semibold text-fg-brand`
      : `${base} font-medium text-body hover:bg-neutral-secondary hover:text-heading`;
  }

  /** Ví dụ "Tìm kiếm toàn cục" — chuỗi `(onSearch)` bắn ra gần nhất. */
  readonly lastSearch = signal<string>('');

  readonly searchNavbarHtml = `<ol-navbar
  brandName="Ôn Luyện"
  [showSearch]="true"
  searchPlaceholder="Tìm bài học, đề thi…"
  (onSearch)="lastSearch.set($event)"
>
  <ol-navbar-item href="/" [active]="true">Trang chủ</ol-navbar-item>
  <ol-navbar-item href="/de-thi">Đề thi</ol-navbar-item>

  <!-- Dòng cuối menu gập (dưới 1280px) -->
  <div slot="mobile-footer" class="flex items-center justify-between pt-2 text-xs text-body-subtle">
    <span class="flex items-center gap-1"><ol-icon name="phone" size="xs" /> 1900 6162</span>
    <span class="flex items-center gap-1"><ol-icon name="inbox" size="xs" /> hotro@onluyen.vn</span>
  </div>
</ol-navbar>`;

  readonly searchNavbarTs = `import { Component, signal } from '@angular/core';
import { OlNavbar } from '@edmicro/olkit/navbar';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-search-navbar',
  standalone: true,
  imports: [OlNavbar, OlNavbarItem, OlIcon],
  templateUrl: './search-navbar.component.html',
})
export class SearchNavbarComponent {
  // (onSearch) bắn khi nhấn Enter trong ô tìm, giá trị là chuỗi đã gõ.
  readonly lastSearch = signal('');
}`;

  readonly isMobileExercisesExpanded = signal<boolean>(false);
  readonly isMobileBorderedCoursesExpanded = signal<boolean>(false);

  toggleMobileExercises(): void {
    this.isMobileExercisesExpanded.update((v) => !v);
  }

  toggleMobileBorderedCourses(): void {
    this.isMobileBorderedCoursesExpanded.update((v) => !v);
  }

  // 1. Standard Navbar Code
  readonly standardNavbarCode = `<!-- Bố cục đổi theo bề rộng THANH (container query), không theo màn hình -->
<ol-navbar [sticky]="true" [(isCollapsed)]="menuCollapsed">
  <div slot="brand" class="flex min-w-0 items-center gap-2.5">
    <div class="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand text-sm font-bold text-fg-white">ÔL</div>
    <div class="min-w-0 leading-tight">
      <span class="block truncate text-sm font-bold text-heading">Ôn Luyện</span>
      <span class="hidden truncate text-2xs text-body-subtle @lg:block">Trường THPT Ôn Luyện</span>
    </div>
  </div>

  <!-- Menu khai MỘT lần trong TS, dùng chung desktop và mobile -->
  <div slot="navigation" class="flex items-center gap-1">
    @for (item of menu; track item.id) {
      @if (item.children) {
        <ol-nav-dropdown [label]="item.label" [icon]="item.icon" [active]="isActive(item)">
          @for (child of item.children; track child.id) {
            <ol-dropdown-item [icon]="child.icon" [active]="page() === child.id" (click)="go(child.id)">
              {{ child.label }}
            </ol-dropdown-item>
          }
        </ol-nav-dropdown>
      } @else {
        <ol-navbar-item [label]="item.label" [icon]="item.icon" [active]="isActive(item)" (click)="go(item.id)" />
      }
    }
  </div>

  <div slot="actions" class="flex items-center gap-1 @lg:gap-2">
    <!-- Năm học / thông báo / sáng-tối: khung hẹp thì vào menu gập (hidden @lg:...) -->
    <ol-nav-dropdown [alignRight]="true" class="hidden @lg:block">
      <button slot="trigger" type="button" aria-haspopup="true" class="…">
        Năm học: <b>{{ year() }}</b> <ol-icon name="chevron-down" size="xs" />
      </button>
      @for (y of years; track y) {
        <ol-dropdown-item icon="solar:calendar-linear" [active]="y === year()" (click)="year.set(y)">
          Năm học {{ y }}
        </ol-dropdown-item>
      }
    </ol-nav-dropdown>

    <ol-nav-dropdown [alignRight]="true" class="hidden @lg:block">
      <button slot="trigger" type="button" aria-haspopup="true" [attr.aria-label]="'Thông báo, ' + unread() + ' chưa đọc'" class="…">
        <ol-icon name="solar_bell_linear" size="sm" />
      </button>
      <!-- danh sách thông báo, "Đánh dấu đã đọc hết", "Xem tất cả" -->
    </ol-nav-dropdown>

    <button type="button" class="hidden @lg:inline-flex …" [attr.aria-pressed]="dark()" (click)="toggleTheme()">
      <ol-icon [name]="dark() ? 'solar:sun-2-linear' : 'solar:moon-linear'" size="sm" />
    </button>

    <!-- Tài khoản: LUÔN trên thanh -->
    <ol-nav-dropdown [alignRight]="true">
      <button slot="trigger" type="button" aria-haspopup="true" aria-label="Tài khoản của tôi" class="…">
        <ol-icon name="solar_user_circle_linear" [size]="24" />
      </button>
      <ol-dropdown-item icon="solar:user-linear">Hồ sơ cá nhân</ol-dropdown-item>
      <ol-dropdown-item icon="solar:lock-password-linear">Đổi mật khẩu</ol-dropdown-item>
      <ol-dropdown-item icon="solar:settings-linear">Cài đặt tài khoản</ol-dropdown-item>
      <ol-dropdown-item icon="solar:question-circle-linear">Trợ giúp &amp; hướng dẫn</ol-dropdown-item>
      <div class="border-t border-default"></div>
      <ol-dropdown-item [danger]="true" icon="solar:logout-2-linear">Đăng xuất</ol-dropdown-item>
    </ol-nav-dropdown>
  </div>

  <!-- Menu gập: cùng mảng menu, nhóm có children bung/thu tại chỗ -->
  <nav slot="mobile-links" aria-label="Phân hệ" class="flex flex-col gap-1">
    @for (item of menu; track item.id) { … }
  </nav>
  <div slot="mobile-actions" class="@lg:hidden">
    <ol-select label="Năm học" size="sm" [options]="yearOptions" [value]="year()" (valueChange)="year.set($event)" />
  </div>
  <div slot="mobile-footer"> <!-- Đăng xuất --> </div>
</ol-navbar>`;

  readonly standardNavbarTs = `import { Component, computed, signal } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar'
import { OlSelect } from '@edmicro/olkit/select'
import { OlNavbar } from '@edmicro/olkit/navbar';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  children?: { id: string; label: string; icon: string }[];
}

@Component({
  selector: 'app-lms-navbar',
  standalone: true,
  imports: [OlAvatar, OlDropdownItem, OlIcon, OlNavbar, OlNavbarItem, OlNavDropdown, OlSelect],
  templateUrl: './lms-navbar.component.html',
})
export class LmsNavbarComponent {
  readonly menu: MenuItem[] = [
    { id: 'overview', label: 'Tổng quan', icon: 'solar:home-2-linear' },
    { id: 'attendance', label: 'Điểm danh', icon: 'solar:clipboard-check-linear' },
    { id: 'emulation', label: 'Sổ Thi Đua', icon: 'solar:cup-star-linear' },
    {
      id: 'classes', label: 'Lớp học', icon: 'solar:users-group-rounded-linear',
      children: [
        { id: 'class-10a1', label: 'Lớp 10A1 — Chủ nhiệm', icon: 'solar:medal-ribbon-star-linear' },
        { id: 'class-all', label: 'Tất cả lớp dạy', icon: 'solar:checklist-minimalistic-linear' },
      ],
    },
    {
      id: 'reports', label: 'Báo cáo', icon: 'solar:chart-2-linear',
      children: [
        { id: 'report-learning', label: 'Kết quả học tập', icon: 'solar:graph-up-linear' },
        { id: 'report-attendance', label: 'Chuyên cần', icon: 'solar:calendar-linear' },
      ],
    },
  ];

  readonly page = signal('emulation');
  readonly menuCollapsed = signal(true);

  /** Mục cấp một sáng khi chính nó, hoặc một mục con của nó, đang mở. */
  isActive(item: MenuItem): boolean {
    return item.id === this.page() || !!item.children?.some((c) => c.id === this.page());
  }

  /** Chọn trang thì đóng menu gập — ứng dụng thật gọi router.navigate ở đây. */
  go(id: string): void {
    this.page.set(id);
    this.menuCollapsed.set(true);
  }

  readonly years = ['2026-2027', '2025-2026', '2024-2025'];
  readonly yearOptions: SelectOption[] = this.years.map((y) => ({ label: y, value: y }));
  readonly year = signal('2026-2027');

  readonly dark = signal(false);
  toggleTheme(): void {
    this.dark.update((v) => !v);
    document.documentElement.classList.toggle('dark', this.dark());
  }
}`;

  // 2. Mobile Menu Default Code (Figma #1149:75489)
  readonly mobileMenuDefaultCode = `<!-- Mobile Menu Chuẩn Figma 3279:21067 - Variant 1 (Default) -->
<div class="w-full max-w-95 bg-neutral-primary rounded-lg border border-default p-4 shadow-xl space-y-4">
  <!-- 1. Avatar & User Profile -->
  <div class="flex items-center gap-3">
    <ol-avatar text="MA" size="base"></ol-avatar>
    <div>
      <div class="text-sm font-semibold text-heading">Nguyễn Minh Anh</div>
      <div class="text-xs text-body-subtle">giaovien@onluyen.vn</div>
    </div>
  </div>

  <!-- 2. Search Field -->
  <div class="relative w-full">
    <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-body-subtle">
      <ol-icon name="search" size="sm"></ol-icon>
    </div>
    <input
      type="text"
      placeholder="Tìm kiếm nhanh..."
      class="w-full pl-9 pr-3 py-2 text-sm bg-neutral-secondary text-heading rounded-md border border-default focus:outline-none focus:ring-2 focus:ring-brand-subtle"
    />
  </div>

  <!-- 3. Nav Links Card with Collapsible Exercises -->
  <div class="bg-neutral-secondary/60 rounded-md border border-default/60 p-3 space-y-2">
    <button type="button" class="w-full flex items-center justify-between pb-2 border-b border-default/80 text-sm font-medium text-body hover:text-fg-brand text-left cursor-pointer">
      <span>Nhà trường</span>
    </button>
    <button type="button" class="w-full flex items-center justify-between pb-2 border-b border-default/80 text-sm font-medium text-body hover:text-fg-brand text-left cursor-pointer">
      <span>Học liệu số</span>
    </button>
    <button type="button" class="w-full flex items-center justify-between pb-2 border-b border-default/80 text-sm font-medium text-body hover:text-fg-brand text-left cursor-pointer">
      <span>Tính năng</span>
    </button>

    <div>
      <button
        type="button"
        (click)="toggleMobileExercises()"
        class="w-full flex items-center justify-between pb-2 border-b border-default/80 text-sm font-medium text-body hover:text-fg-brand text-left cursor-pointer"
      >
        <span>Bài tập</span>
        <ol-icon
          name="chevron-down"
          size="xs"
          class="text-body-subtle transition-transform duration-200"
          [class.rotate-180]="isMobileExercisesExpanded()"
        ></ol-icon>
      </button>

      @if (isMobileExercisesExpanded()) {
        <div class="mt-1.5 ml-2 pl-3 border-l-2 border-brand/40 space-y-1.5 py-1">
          <button type="button" class="w-full flex items-center gap-2 py-1 text-xs font-medium text-body hover:text-fg-brand text-left cursor-pointer">
            <ol-icon name="pencil" size="xs" class="text-fg-brand"></ol-icon>
            <span>Bài tập trắc nghiệm</span>
          </button>
          <button type="button" class="w-full flex items-center gap-2 py-1 text-xs font-medium text-body hover:text-fg-brand text-left cursor-pointer">
            <ol-icon name="document-text" size="xs" class="text-fg-brand"></ol-icon>
            <span>Đề tự luyện theo chủ đề</span>
          </button>
        </div>
      }
    </div>

    <button type="button" class="w-full flex items-center justify-between pb-2 border-b border-default/80 text-sm font-medium text-body hover:text-fg-brand text-left cursor-pointer">
      <span>Giáo viên</span>
    </button>
    <button type="button" class="w-full flex items-center justify-between text-sm font-medium text-body hover:text-fg-brand text-left cursor-pointer">
      <span>Liên hệ</span>
    </button>
  </div>

  <!-- 4. Buttons Action Row -->
  <div class="flex items-center gap-3">
    <button type="button" class="flex-1 py-2 px-3 text-sm font-semibold rounded-md bg-neutral-secondary border border-default text-body hover:bg-neutral-tertiary transition">
      Đăng nhập
    </button>
    <button type="button" class="flex-1 py-2 px-3 text-sm font-semibold rounded-md bg-brand text-white hover:bg-brand transition shadow-xs">
      Nâng cấp PRO
    </button>
  </div>
</div>`;

  readonly mobileMenuDefaultTs = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-mobile-menu-default',
  standalone: true,
  imports: [OlAvatar, OlIcon],
  templateUrl: './mobile-menu-default.component.html'
})
export class MobileMenuDefaultComponent {}`;

  // 3. Mobile Menu Bordered Code (Figma #1149:75502)
  readonly mobileMenuBorderedCode = `<!-- Mobile Menu Chuẩn Figma 3279:21067 - Variant 2 (Bordered links + Footer) -->
<div class="w-full max-w-95 bg-neutral-primary rounded-lg border border-default p-4 shadow-xl space-y-4">
  <!-- 1. Header: Avatar + Action Buttons -->
  <div class="flex items-center justify-between pb-3 border-b border-default">
    <div class="flex items-center gap-2.5">
      <ol-avatar text="MA" size="sm"></ol-avatar>
      <div>
        <div class="text-xs font-bold text-heading leading-tight">Nguyễn Minh Anh</div>
        <div class="text-xs text-body-subtle">giaovien@onluyen.vn</div>
      </div>
    </div>
    <div class="flex items-center gap-1.5">
      <button type="button" class="px-2.5 py-1 text-xs font-medium rounded-lg bg-neutral-secondary border border-default text-body">
        Đăng nhập
      </button>
      <button type="button" class="px-2.5 py-1 text-xs font-semibold rounded-lg bg-brand text-white">
        Nâng cấp
      </button>
    </div>
  </div>

  <!-- 2. Search Field -->
  <div class="relative w-full">
    <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-body-subtle">
      <ol-icon name="search" size="sm"></ol-icon>
    </div>
    <input
      type="text"
      placeholder="Tìm kiếm..."
      class="w-full pl-9 pr-3 py-2 text-sm bg-neutral-secondary text-heading rounded-md border border-default focus:outline-none focus:ring-2 focus:ring-brand-subtle"
    />
  </div>

  <!-- 3. Bordered Nav Links List -->
  <div class="space-y-1.5">
    <button type="button" class="w-full flex items-center justify-between p-2 rounded-md hover:bg-neutral-secondary text-sm font-medium text-body text-left cursor-pointer transition">
      <div class="flex items-center gap-2.5">
        <ol-icon name="home" size="sm" class="text-fg-disabled"></ol-icon>
        <span>Trang chủ</span>
      </div>
      <ol-icon name="chevron-down" size="xs" class="text-fg-disabled"></ol-icon>
    </button>

    <div>
      <button
        type="button"
        (click)="toggleMobileBorderedCourses()"
        class="w-full flex items-center justify-between p-2 rounded-md hover:bg-neutral-secondary text-sm font-medium text-body text-left cursor-pointer transition"
      >
        <div class="flex items-center gap-2.5">
          <ol-icon name="book" size="sm" class="text-fg-disabled"></ol-icon>
          <span>Khóa học</span>
        </div>
        <ol-icon
          name="chevron-down"
          size="xs"
          class="text-body-subtle transition-transform duration-200"
          [class.rotate-180]="isMobileBorderedCoursesExpanded()"
        ></ol-icon>
      </button>

      @if (isMobileBorderedCoursesExpanded()) {
        <div class="ml-4 pl-3 border-l-2 border-brand/40 space-y-1 py-1">
          <button type="button" class="w-full flex items-center gap-2 p-1.5 rounded-lg text-xs font-medium text-body hover:text-fg-brand text-left cursor-pointer">
            <span>Toán học THPT</span>
          </button>
          <button type="button" class="w-full flex items-center gap-2 p-1.5 rounded-lg text-xs font-medium text-body hover:text-fg-brand text-left cursor-pointer">
            <span>Tiếng Anh giao tiếp</span>
          </button>
        </div>
      }
    </div>

    <!-- Active Item with bordered highlight -->
    <button type="button" class="w-full flex items-center justify-between p-2 rounded-md bg-brand-softer/70 border border-brand-subtle text-sm font-semibold text-fg-brand text-left cursor-pointer">
      <div class="flex items-center gap-2.5">
        <ol-icon name="pencil" size="sm" class="text-fg-brand"></ol-icon>
        <span>Ngân hàng đề thi</span>
      </div>
      <ol-icon name="chevron-down" size="xs" class="text-fg-brand"></ol-icon>
    </button>

    <button type="button" class="w-full flex items-center justify-between p-2 rounded-md hover:bg-neutral-secondary text-sm font-medium text-body text-left cursor-pointer transition">
      <div class="flex items-center gap-2.5">
        <ol-icon name="users" size="sm" class="text-fg-disabled"></ol-icon>
        <span>Nhà trường</span>
      </div>
      <ol-icon name="chevron-down" size="xs" class="text-fg-disabled"></ol-icon>
    </button>
  </div>

  <!-- 4. Contact Info Footer -->
  <div class="pt-3 border-t border-default flex items-center justify-between text-xs text-body-subtle">
    <div class="flex items-center gap-1.5">
      <ol-icon name="phone" size="xs" class="text-fg-disabled"></ol-icon>
      <span>+12 345 67890</span>
    </div>
    <div class="flex items-center gap-1.5">
      <ol-icon name="inbox" size="xs" class="text-fg-disabled"></ol-icon>
      <span>giaovien@onluyen.vn</span>
    </div>
  </div>
</div>`;

  readonly mobileMenuBorderedTs = `import { Component, signal } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-mobile-menu-bordered',
  standalone: true,
  imports: [OlAvatar, OlIcon],
  templateUrl: './mobile-menu-bordered.component.html'
})
export class MobileMenuBorderedComponent {
  readonly isMobileBorderedCoursesExpanded = signal<boolean>(false);

  toggleMobileBorderedCourses(): void {
    this.isMobileBorderedCoursesExpanded.update((v) => !v);
  }
}`;

  // 2. Tablet Navbar Code (Figma #1149:74503 / #1149:74514)
  readonly tabletNavbarCode = `<!-- Tablet Navbar (Width 768px - Figma Breakpoint=Tablet) -->
<div class="w-full max-w-3xl mx-auto bg-neutral-primary rounded-lg border border-default shadow-sm overflow-hidden">
  <div class="flex items-center justify-between h-16 px-3 sm:px-6 gap-2 sm:gap-3 min-w-0">
    <!-- Brand Logo -->
    <div class="flex items-center gap-2 shrink-0">
      <div class="w-8 h-8 rounded-lg bg-brand text-white flex items-center justify-center font-bold text-sm shadow-xs">ÔL</div>
      <span class="font-bold text-base text-heading">Ôn Luyện</span>
    </div>

    <!-- Tablet Navigation: 3 Compact Links (Desktop/Tablet >= 1024px) -->
    <div class="hidden lg:flex items-center gap-1 min-w-0">
      <button type="button" class="px-2.5 py-1.5 text-xs font-medium text-body hover:text-fg-brand rounded-lg cursor-pointer">Nhà trường</button>
      <button type="button" class="px-2.5 py-1.5 text-xs font-medium text-body hover:text-fg-brand rounded-lg cursor-pointer">Học liệu số</button>
      <div class="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-body hover:text-fg-brand rounded-lg cursor-pointer">
        <span>Tính năng</span>
        <ol-icon name="chevron-down" size="xs" class="text-fg-disabled"></ol-icon>
      </div>
    </div>

    <!-- Right Actions: Icons + Login Button + Nút 3 vạch -->
    <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
      <button type="button" class="hidden sm:inline-flex p-1.5 rounded-lg text-body-subtle hover:bg-neutral-tertiary">
        <ol-icon name="moon" size="sm"></ol-icon>
      </button>
      <button type="button" class="p-1.5 rounded-lg text-body-subtle hover:bg-neutral-tertiary">
        <ol-icon name="bell" size="sm"></ol-icon>
      </button>
      <ol-avatar text="MA" size="xs"></ol-avatar>
      <button type="button" class="hidden lg:inline-flex px-3 py-1.5 text-xs font-semibold rounded-lg bg-brand text-white hover:bg-brand">
        Đăng nhập
      </button>
      <button type="button" class="lg:hidden p-1.5 rounded-lg text-body-subtle hover:bg-neutral-tertiary">
        <ol-icon name="menu" size="base"></ol-icon>
      </button>
    </div>
  </div>
</div>`;

  readonly tabletNavbarTs = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-navbar-tablet',
  standalone: true,
  imports: [OlAvatar, OlIcon],
  templateUrl: './navbar-tablet.component.html'
})
export class NavbarTabletComponent {}`;

  // 3. Centered Logo Navbar Code (Figma #1149:74425)
  readonly centeredLogoNavbarCode = `<!-- Centered Logo Navbar (Figma Type=Centered logo) -->
<div class="w-full bg-neutral-primary rounded-md border border-default shadow-sm px-3 sm:px-4 lg:px-6">
  <div class="flex items-center justify-between h-16 gap-2 sm:gap-4 min-w-0">
    <!-- Left: Nav Links (Desktop >= 1280px / xl) -->
    <div class="hidden xl:flex items-center gap-2 flex-1 min-w-0">
      <button type="button" class="px-3 py-2 text-sm font-medium text-body hover:text-fg-brand rounded-lg cursor-pointer">Trang chủ</button>
      <div class="flex items-center gap-1 px-3 py-2 text-sm font-medium text-body hover:text-fg-brand rounded-lg cursor-pointer">
        <span>Khóa học</span>
        <ol-icon name="chevron-down" size="xs" class="text-fg-disabled"></ol-icon>
      </div>
      <button type="button" class="px-3 py-2 text-sm font-medium text-body hover:text-fg-brand rounded-lg cursor-pointer">Giáo viên</button>
      <button type="button" class="px-3 py-2 text-sm font-medium text-body hover:text-fg-brand rounded-lg cursor-pointer">Liên hệ</button>
    </div>

    <!-- Center (Desktop) or Left (Tablet/Mobile): Brand Logo -->
    <div class="flex items-center gap-2 xl:justify-center shrink-0">
      <div class="w-9 h-9 rounded-md bg-brand text-white flex items-center justify-center font-bold text-sm shadow-xs">ÔL</div>
      <span class="font-bold text-base sm:text-lg text-heading">Ôn Luyện</span>
    </div>

    <!-- Right: CTA Actions (Desktop + Tablet + Mobile) -->
    <div class="flex items-center gap-1.5 sm:gap-2.5 justify-end xl:flex-1 shrink-0">
      <button type="button" class="hidden 2xl:flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-body hover:text-fg-brand cursor-pointer">
        <ol-icon name="phone" size="xs" class="text-fg-brand"></ol-icon>
        <span>Tư vấn</span>
      </button>
      <button type="button" class="hidden sm:inline-flex px-3.5 py-2 text-sm font-semibold rounded-md bg-neutral-secondary border border-default text-body hover:bg-neutral-tertiary">
        Đăng nhập
      </button>
      <button type="button" class="px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md bg-brand text-white hover:bg-brand shadow-xs">
        Nâng cấp PRO
      </button>
      <button type="button" aria-label="Mở menu" class="xl:hidden p-2 rounded-md text-body-subtle hover:text-heading hover:bg-neutral-tertiary">
        <ol-icon name="menu" size="base"></ol-icon>
      </button>
    </div>
  </div>
</div>`;

  readonly centeredLogoNavbarTs = `import { Component } from '@angular/core';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-navbar-centered-logo',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './navbar-centered-logo.component.html'
})
export class NavbarCenteredLogoComponent {}`;

  // 4. Mega Menu Học Liệu Code
  readonly megaMenuNavbarCode = `<ol-navbar [sticky]="false" [bordered]="true">
  <div slot="brand" class="flex items-center gap-2 shrink-0 whitespace-nowrap">
    <div class="w-8 h-8 rounded-lg bg-brand text-white flex items-center justify-center font-bold text-sm shrink-0">ÔL</div>
    <span class="font-bold text-lg text-heading whitespace-nowrap">Ôn Luyện Hub</span>
  </div>

  <div slot="navigation" class="flex items-center gap-2 shrink-0 whitespace-nowrap">
    <ol-navbar-item [active]="true">Trang chủ</ol-navbar-item>

    <!-- Mega Menu Dropdown với Card chi tiết -->
    <ol-nav-dropdown label="Khám phá học liệu" icon="book-open">
      <div class="p-2 w-80 space-y-1">
        <button type="button" class="w-full flex items-start gap-3 p-2.5 rounded-md hover:bg-neutral-secondary transition-colors text-left cursor-pointer">
          <div class="w-8 h-8 rounded-lg bg-brand-softer text-fg-brand flex items-center justify-center shrink-0">
            <ol-icon name="square-academic-cap" size="sm"></ol-icon>
          </div>
          <div>
            <div class="text-xs font-bold text-heading">Luyện thi THPT Quốc Gia</div>
            <p class="text-xs text-body-subtle mt-0.5">8 môn thi tốt nghiệp, bám sát đề minh họa 2026</p>
          </div>
        </button>

        <button type="button" class="w-full flex items-start gap-3 p-2.5 rounded-md hover:bg-neutral-secondary transition-colors text-left cursor-pointer">
          <div class="w-8 h-8 rounded-lg bg-success-soft text-fg-success flex items-center justify-center shrink-0">
            <ol-icon name="globe" size="sm"></ol-icon>
          </div>
          <div>
            <div class="text-xs font-bold text-heading">IELTS & Tiếng Anh Quốc Tế</div>
            <p class="text-xs text-body-subtle mt-0.5">Lộ trình tinh gọn 0 đến 7.5+ kèm chấm thi AI</p>
          </div>
        </button>

        <button type="button" class="w-full flex items-start gap-3 p-2.5 rounded-md hover:bg-neutral-secondary transition-colors text-left cursor-pointer">
          <div class="w-8 h-8 rounded-lg bg-purple-50 text-fg-purple flex items-center justify-center shrink-0">
            <ol-icon name="sparkles" size="sm"></ol-icon>
          </div>
          <div>
            <div class="text-xs font-bold text-heading">Đánh giá Năng lực ĐHQG & ĐHBK</div>
            <p class="text-xs text-body-subtle mt-0.5">Bộ câu hỏi tư duy logic và giải quyết vấn đề</p>
          </div>
        </button>
      </div>
    </ol-nav-dropdown>

    <ol-navbar-item>Ngân hàng đề thi</ol-navbar-item>
    <ol-navbar-item>Bảng vàng thành tích</ol-navbar-item>
  </div>

  <div slot="actions" class="flex items-center gap-2 shrink-0 whitespace-nowrap">
    <ol-button color="secondary" size="xs">Đăng nhập</ol-button>
    <ol-button color="brand" size="xs">Học thử ngay</ol-button>
  </div>
</ol-navbar>`;

  readonly megaMenuNavbarTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlNavbar } from '@edmicro/olkit/navbar';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-navbar-mega-menu',
  standalone: true,
  imports: [
    OlNavbar,
    OlNavbarItem,
    OlNavDropdown,
    OlButton,
    OlIcon
  ],
  templateUrl: './navbar-mega-menu.component.html'
})
export class NavbarMegaMenuComponent {}`;

  // 5. Floating Transparent Code
  readonly floatingNavbarCode = `<div class="relative p-6 rounded-3xl bg-linear-to-tr from-brand-900 via-brand-700 to-indigo-800 min-h-70">
  <!-- Floating Glass Navbar -->
  <ol-navbar [fluid]="true" [sticky]="false" [bordered]="false" class="rounded-md backdrop-blur-md bg-white/90 dark:bg-white/90 shadow-xl">
    <div slot="brand" class="flex items-center gap-2">
      <div class="w-8 h-8 rounded-lg bg-brand text-white flex items-center justify-center font-bold text-sm">ÔL</div>
      <span class="font-bold text-base text-heading">Ôn Luyện Pro</span>
    </div>

    <div slot="navigation" class="flex items-center gap-1">
      <ol-navbar-item href="#home" [active]="true">Trang chủ</ol-navbar-item>
      <ol-navbar-item href="#features">Tính năng nổi bật</ol-navbar-item>
      <ol-navbar-item href="#pricing">Bảng giá gói học</ol-navbar-item>
      <ol-navbar-item href="#reviews">Đánh giá học sinh</ol-navbar-item>
    </div>

    <div slot="actions" class="flex items-center gap-2">
      <ol-button color="brand" size="xs">Đăng ký ngay</ol-button>
    </div>
  </ol-navbar>

  <div class="py-10 text-center text-white">
    <h3 class="text-xl font-extrabold mb-1">Học Tập Chủ Động - Bứt Phá Điểm Số 2026</h3>
    <p class="text-xs text-brand-100">Hơn 500,000 học sinh và 1,200 trường học trên toàn quốc tin dùng</p>
  </div>
</div>`;

  readonly floatingNavbarTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlNavbar } from '@edmicro/olkit/navbar';
import { solar_alt_arrow_down_linear, solar_bell_linear, solar_hamburger_menu_linear, solar_logout_2_linear, solar_monitor_linear, solar_phone_linear, solar_user_circle_linear } from '@edmicro/olkit-icons/solar';
import { lucide_chevron_down, lucide_earth, lucide_file_text, lucide_info, lucide_pen, lucide_search, lucide_sparkles, lucide_users } from '@edmicro/olkit-icons/lucide';
import { solar_alt-arrow-down-linear, solar_bell-linear, solar_calendar-linear, solar_clipboard-check-linear, solar_home-2-linear, solar_lock-password-linear, solar_logout-2-linear, solar_question-circle-linear, solar_settings-linear, solar_user-circle-linear, solar_user-linear } from '@edmicro/olkit-icons/solar';

@Component({
  selector: 'app-navbar-floating',
  standalone: true,
  imports: [OlNavbar, OlNavbarItem, OlButton],
  templateUrl: './navbar-floating.component.html'
})
export class NavbarFloatingComponent {}`;

  readonly navbarApiProperties: DocApiProperty[] = [
    {
      name: 'brandLogo',
      type: 'input<string>',
      default: "''",
      description: 'Đường dẫn ảnh logo thương hiệu.',
    },
    {
      name: 'brandName',
      type: 'input<string>',
      default: "'Ôn Luyện'",
      description: 'Tên thương hiệu hiển thị cạnh logo.',
    },
    {
      name: 'sticky',
      type: 'input<boolean>',
      default: 'true',
      description: 'Cố định thanh navbar khi cuộn trang (sticky top-0).',
    },
    {
      name: 'bordered',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiển thị viền phân cách dưới.',
    },
    {
      name: 'fluid',
      type: 'input<boolean>',
      default: 'false',
      description: 'Tràn rộng 100% màn hình hay bọc trong container giới hạn.',
    },
    {
      name: 'showSearch',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật thanh tìm kiếm nhanh toàn cục kèm phím tắt Ctrl+K.',
    },
    {
      name: 'isCollapsed',
      type: 'model<boolean>',
      default: 'true',
      description: 'Trạng thái thu gọn/mở rộng menu trên di động.',
    },
    {
      name: 'collapseAt',
      type: "'md' | 'lg' | 'xl'",
      default: "'xl'",
      description:
        'Mốc gập mục menu vào ☰, theo bề rộng THANH: md = 768px, lg = 1024px, xl = 1248px.',
    },
    {
      name: 'compactItems',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Thanh ĐO chỗ trống thật và tự co 4 nấc thay vì gập menu: full → medium (gốc có data-condensed — nơi gọi ẩn phần phụ bằng group-data-[condensed]/navbar:hidden) → text (bỏ icon đầu mục) → compact (chỉ icon; chữ vẫn đọc được bằng bộ đọc màn hình, rê chuột thấy tên). Nấc hiện tại ở data-density của thẻ nav. Dùng kèm collapseAt="md" hoặc "lg".',
    },
    {
      name: 'searchPlaceholder',
      type: 'string',
      default: "'Tìm kiếm toàn cục (Ctrl + K)...'",
      description: 'Chữ gợi ý trong ô tìm kiếm, chỉ hiện khi showSearch bật.',
    },
  ];

  readonly navbarEvents: DocApiEvent[] = [
    {
      name: 'onSearch',
      type: 'output<string>',
      description: 'Bắn ra từ khóa tìm kiếm khi người dùng gõ hoặc nhấn Enter.',
    },
    {
      name: 'onToggleMobileMenu',
      type: 'output<boolean>',
      description: 'Bắn ra trạng thái mở/đóng menu di động.',
    },
  ];

  readonly navbarItemApiProperties: DocApiProperty[] = [
    {
      name: 'routerLink',
      type: 'input<string | any[]>',
      default: 'null',
      description: 'Đường dẫn liên kết Angular router.',
    },
    {
      name: 'href',
      type: 'input<string>',
      default: 'null',
      description: 'Đường dẫn URL tiêu chuẩn.',
    },
    {
      name: 'icon',
      type: 'input<string>',
      default: 'null',
      description: 'Tên icon hiển thị trước nhãn.',
    },
    {
      name: 'active',
      type: 'input<boolean>',
      default: 'false',
      description: 'Trạng thái kích hoạt của mục.',
    },
    {
      name: 'routerLinkActive',
      type: 'input<string>',
      default: "'active'",
      description: 'Lớp CSS gắn khi route đang khớp — truyền thẳng cho RouterLinkActive.',
    },
    {
      name: 'routerLinkActiveOptions',
      type: 'input<{ exact: boolean }>',
      default: '{ exact: false }',
      description: 'Điều kiện khớp route; đặt exact: true để chỉ khớp đúng đường dẫn đầy đủ.',
    },
    {
      name: 'label',
      type: 'input<string | null>',
      default: 'null',
      description: 'Nhãn chữ của mục. Bỏ trống thì mục lấy nội dung chiếu từ ng-content.',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vô hiệu hoá tương tác và làm mờ mục.',
    },
  ];

  readonly navDropdownApiProperties: DocApiProperty[] = [
    {
      name: 'columns',
      type: 'input<1 | 2 | 3 | 4>',
      default: '1',
      description:
        'Số cột của panel. 1 là menu thường; từ 2 là mega-menu. Dưới breakpoint md LUÔN về một cột — hai cột trên màn 390px là mỗi cột 150px, chữ vỡ dòng giữa từ.',
    },
    {
      name: 'fullWidth',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Panel trải hết chiều ngang thay vì bám mép nút. Mega-menu nhiều cột mà bám mép nút thì nửa panel tràn ra ngoài màn khi nút nằm bên phải.',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn của mục thả xuống trên thanh điều hướng.',
    },
    {
      name: 'icon',
      type: 'input<string | null>',
      default: 'null',
      description: 'Tên icon hiển thị trước nhãn.',
    },
    {
      name: 'alignRight',
      type: 'input<boolean>',
      default: 'false',
      description: 'Neo bảng thả xuống về mép phải — dùng cho mục nằm sát cạnh phải navbar.',
    },
  ];

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'brandName', type: 'text', value: 'Ôn Luyện', default: 'Ôn Luyện' },
    {
      name: 'sticky',
      type: 'boolean',
      value: false,
      default: true,
      hint: 'Tắt để xem gọn trong khung',
    },
    { name: 'bordered', type: 'boolean', value: true, default: true },
    { name: 'fluid', type: 'boolean', value: false, default: false },
    { name: 'showSearch', type: 'boolean', value: true, default: false },
    {
      name: 'searchPlaceholder',
      type: 'text',
      value: 'Tìm bài tập…',
      default: 'Tìm kiếm toàn cục (Ctrl + K)...',
    },
    { name: 'brandLogo', type: 'icon', value: '', default: '' },
    { name: 'isCollapsed', type: 'boolean', value: true, default: true },
    {
      name: 'collapseAt',
      type: 'select',
      options: ['md', 'lg', 'xl'],
      value: 'xl',
      default: 'xl',
    },
    { name: 'compactItems', type: 'boolean', value: false, default: false },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: hai danh sách lệch nhau thì
   * khoá thiếu ra `undefined`, và binding `$any(...)` trong template đẩy
   * `undefined` ĐÈ MẤT giá trị mặc định của input — Angular chỉ dùng default
   * khi input KHÔNG được bind. Xem BUG-009.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );
}
