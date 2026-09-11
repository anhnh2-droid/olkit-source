import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import {
  NavbarComponent,
  NavbarItemComponent,
  NavDropdownComponent,
  DropdownItemComponent,
  AvatarComponent,
  BadgeComponent,
  ButtonComponent,
  IconComponent,
} from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-navbar-doc',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    NavbarItemComponent,
    NavDropdownComponent,
    DropdownItemComponent,
    AvatarComponent,
    BadgeComponent,
    ButtonComponent,
    IconComponent,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
  ],
  templateUrl: './navbar-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarDocComponent {
  readonly lastSearchResult = signal<string>('');
  readonly isMobileCoursesExpanded = signal<boolean>(false);
  readonly isMobileExercisesExpanded = signal<boolean>(false);
  readonly isMobileBorderedCoursesExpanded = signal<boolean>(false);

  handleSearch(query: string): void {
    this.lastSearchResult.set(query);
  }

  toggleMobileCourses(): void {
    this.isMobileCoursesExpanded.update((v) => !v);
  }

  toggleMobileExercises(): void {
    this.isMobileExercisesExpanded.update((v) => !v);
  }

  toggleMobileBorderedCourses(): void {
    this.isMobileBorderedCoursesExpanded.update((v) => !v);
  }

  // 1. Standard Navbar Code
  readonly standardNavbarCode = `<ol-navbar [showSearch]="true" [bordered]="true" (onSearch)="handleSearch($event)">
  <!-- 1. Logo Brand Slot -->
  <div slot="brand" class="flex items-center gap-2.5">
    <div class="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">ÔL</div>
    <div>
      <span class="font-bold text-base text-gray-900 dark:text-white leading-none block">Ôn Luyện</span>
      <span class="text-2xs text-gray-400 font-medium">Hệ Thống Luyện Thi AI</span>
    </div>
  </div>

  <!-- 2. Navigation Links Slot -->
  <div slot="navigation" class="flex items-center gap-1">
    <ol-navbar-item [active]="true" label="Trang chủ" icon="home"></ol-navbar-item>

    <ol-nav-dropdown label="Khóa học" icon="book-open">
      <ol-dropdown-item icon="square-academic-cap">Luyện thi THPT Quốc Gia</ol-dropdown-item>
      <ol-dropdown-item icon="globe">Luyện thi IELTS & TOEIC</ol-dropdown-item>
      <ol-dropdown-item icon="bookmark">Chương trình THCS & Vào 10</ol-dropdown-item>
    </ol-nav-dropdown>

    <ol-navbar-item label="Ngân hàng đề"></ol-navbar-item>

    <ol-navbar-item>
      <span>Nhà trường</span>
      <ol-badge theme="brand" size="xs" shape="pill">Mới</ol-badge>
    </ol-navbar-item>
  </div>

  <!-- 3. Actions Slot (Notification + User Dropdown) -->
  <div slot="actions" class="flex items-center gap-3">
    <button type="button" class="relative p-2 text-gray-500 hover:text-gray-900 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800">
      <ol-icon name="bell" size="sm"></ol-icon>
      <span class="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-2xs font-bold text-white">3</span>
    </button>

    <ol-nav-dropdown [alignRight]="true">
      <div slot="trigger" class="flex items-center gap-2 cursor-pointer p-1 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800">
        <ol-avatar text="HL" size="sm" color="brand"></ol-avatar>
        <div class="hidden sm:block text-left">
          <div class="text-xs font-bold text-gray-900 dark:text-white">Hoàng Long</div>
          <div class="text-2xs text-gray-400">Giáo viên Toán</div>
        </div>
        <ol-icon name="chevron-down" size="xs" class="text-gray-400"></ol-icon>
      </div>

      <div class="px-4 py-2.5 border-b border-gray-100 dark:border-slate-800">
        <div class="text-xs font-semibold text-gray-900 dark:text-white">Hoàng Long</div>
        <div class="text-xs text-gray-400">long.nh@onluyen.vn</div>
      </div>
      <ol-dropdown-item icon="user">Hồ sơ cá nhân</ol-dropdown-item>
      <ol-dropdown-item icon="cog">Cài đặt tài khoản</ol-dropdown-item>
      <ol-dropdown-item icon="credit-card">Gói cước Pro</ol-dropdown-item>
      <div class="border-t border-gray-100 dark:border-slate-800 my-1"></div>
      <ol-dropdown-item [danger]="true" icon="logout">Đăng xuất</ol-dropdown-item>
    </ol-nav-dropdown>
  </div>

  <!-- 4. Mobile Drawer Content -->
  <div slot="mobile-user" class="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-slate-800">
    <ol-avatar text="HL" size="md" color="brand"></ol-avatar>
    <div>
      <div class="text-sm font-semibold text-gray-900 dark:text-white">Hoàng Long</div>
      <div class="text-xs text-gray-400">long.nh@onluyen.vn (Giáo viên)</div>
    </div>
  </div>

  <div slot="mobile-links" class="bg-gray-50 dark:bg-slate-800/60 rounded-xl border border-gray-100 dark:border-slate-700/60 p-3 space-y-2">
    <button type="button" class="w-full flex items-center justify-between pb-2 border-b border-gray-200/80 dark:border-slate-700/50 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 text-left cursor-pointer">
      <span>Trang chủ</span>
    </button>

    <!-- Collapsible Course Item -->
    <div>
      <button
        type="button"
        (click)="toggleMobileCourses()"
        class="w-full flex items-center justify-between pb-2 border-b border-gray-200/80 dark:border-slate-700/50 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 text-left cursor-pointer"
      >
        <span>Khóa học trực tuyến</span>
        <ol-icon
          name="chevron-down"
          size="xs"
          class="text-gray-400 transition-transform duration-200"
          [class.rotate-180]="isMobileCoursesExpanded()"
        ></ol-icon>
      </button>

      @if (isMobileCoursesExpanded()) {
        <div class="mt-1.5 ml-2 pl-3 border-l-2 border-brand-500/40 space-y-1.5 py-1">
          <button type="button" class="w-full flex items-center gap-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-brand-600 text-left cursor-pointer">
            <ol-icon name="square-academic-cap" size="xs" class="text-brand-600"></ol-icon>
            <span>Luyện thi THPT Quốc Gia</span>
          </button>
          <button type="button" class="w-full flex items-center gap-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-brand-600 text-left cursor-pointer">
            <ol-icon name="globe" size="xs" class="text-brand-600"></ol-icon>
            <span>Luyện thi IELTS & TOEIC</span>
          </button>
          <button type="button" class="w-full flex items-center gap-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-brand-600 text-left cursor-pointer">
            <ol-icon name="bookmark" size="xs" class="text-brand-600"></ol-icon>
            <span>Chương trình THCS & Vào 10</span>
          </button>
        </div>
      }
    </div>

    <button type="button" class="w-full flex items-center justify-between pb-2 border-b border-gray-200/80 dark:border-slate-700/50 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 text-left cursor-pointer">
      <span>Ngân hàng đề thi</span>
    </button>

    <button type="button" class="w-full flex items-center justify-between text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 text-left cursor-pointer">
      <span>Nhà trường & Tổ bộ môn</span>
    </button>
  </div>

  <div slot="mobile-actions" class="flex items-center gap-3">
    <button type="button" class="flex-1 py-2 px-3 text-sm font-semibold rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100">
      Đăng nhập
    </button>
    <button type="button" class="flex-1 py-2 px-3 text-sm font-semibold rounded-xl bg-brand-600 text-white hover:bg-brand-700 shadow-xs">
      Nâng cấp PRO
    </button>
  </div>
</ol-navbar>`;

  readonly standardNavbarTs = `import { Component, signal } from '@angular/core';
import { 
  NavbarComponent, 
  NavbarItemComponent, 
  NavDropdownComponent, 
  DropdownItemComponent, 
  AvatarComponent, 
  BadgeComponent, 
  IconComponent 
} from '@edmicro/olkit';

@Component({
  selector: 'app-navbar-standard',
  standalone: true,
  imports: [
    NavbarComponent,
    NavbarItemComponent,
    NavDropdownComponent,
    DropdownItemComponent,
    AvatarComponent,
    BadgeComponent,
    IconComponent
  ],
  templateUrl: './navbar-standard.component.html'
})
export class NavbarStandardComponent {
  readonly searchResult = signal<string>('');
  readonly isMobileCoursesExpanded = signal<boolean>(false);

  handleSearch(query: string): void {
    console.log('Từ khóa tìm kiếm:', query);
    this.searchResult.set(query);
  }

  toggleMobileCourses(): void {
    this.isMobileCoursesExpanded.update((v) => !v);
  }
}`;

  // 2. Mobile Menu Default Code (Figma #1149:75489)
  readonly mobileMenuDefaultCode = `<!-- Mobile Menu Chuẩn Figma 3279:21067 - Variant 1 (Default) -->
<div class="w-full max-w-95 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 p-4 shadow-xl space-y-4">
  <!-- 1. Avatar & User Profile -->
  <div class="flex items-center gap-3">
    <ol-avatar text="MA" size="md" color="brand"></ol-avatar>
    <div>
      <div class="text-sm font-semibold text-gray-900 dark:text-white">Nguyễn Minh Anh</div>
      <div class="text-xs text-gray-500">giaovien@onluyen.vn</div>
    </div>
  </div>

  <!-- 2. Search Field -->
  <div class="relative w-full">
    <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
      <ol-icon name="search" size="sm"></ol-icon>
    </div>
    <input
      type="text"
      placeholder="Tìm kiếm nhanh..."
      class="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-gray-100 rounded-xl border border-gray-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
    />
  </div>

  <!-- 3. Nav Links Card with Collapsible Exercises -->
  <div class="bg-gray-50 dark:bg-slate-800/60 rounded-xl border border-gray-100 dark:border-slate-700/60 p-3 space-y-2">
    <button type="button" class="w-full flex items-center justify-between pb-2 border-b border-gray-200/80 dark:border-slate-700/50 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 text-left cursor-pointer">
      <span>Nhà trường</span>
    </button>
    <button type="button" class="w-full flex items-center justify-between pb-2 border-b border-gray-200/80 dark:border-slate-700/50 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 text-left cursor-pointer">
      <span>Học liệu số</span>
    </button>
    <button type="button" class="w-full flex items-center justify-between pb-2 border-b border-gray-200/80 dark:border-slate-700/50 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 text-left cursor-pointer">
      <span>Tính năng</span>
    </button>

    <div>
      <button
        type="button"
        (click)="toggleMobileExercises()"
        class="w-full flex items-center justify-between pb-2 border-b border-gray-200/80 dark:border-slate-700/50 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 text-left cursor-pointer"
      >
        <span>Bài tập</span>
        <ol-icon
          name="chevron-down"
          size="xs"
          class="text-gray-400 transition-transform duration-200"
          [class.rotate-180]="isMobileExercisesExpanded()"
        ></ol-icon>
      </button>

      @if (isMobileExercisesExpanded()) {
        <div class="mt-1.5 ml-2 pl-3 border-l-2 border-brand-500/40 space-y-1.5 py-1">
          <button type="button" class="w-full flex items-center gap-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-brand-600 text-left cursor-pointer">
            <ol-icon name="pencil" size="xs" class="text-brand-600"></ol-icon>
            <span>Bài tập trắc nghiệm</span>
          </button>
          <button type="button" class="w-full flex items-center gap-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-brand-600 text-left cursor-pointer">
            <ol-icon name="document-text" size="xs" class="text-brand-600"></ol-icon>
            <span>Đề tự luyện theo chủ đề</span>
          </button>
        </div>
      }
    </div>

    <button type="button" class="w-full flex items-center justify-between pb-2 border-b border-gray-200/80 dark:border-slate-700/50 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 text-left cursor-pointer">
      <span>Giáo viên</span>
    </button>
    <button type="button" class="w-full flex items-center justify-between text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 text-left cursor-pointer">
      <span>Liên hệ</span>
    </button>
  </div>

  <!-- 4. Buttons Action Row -->
  <div class="flex items-center gap-3">
    <button type="button" class="flex-1 py-2 px-3 text-sm font-semibold rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition">
      Đăng nhập
    </button>
    <button type="button" class="flex-1 py-2 px-3 text-sm font-semibold rounded-xl bg-brand-600 text-white hover:bg-brand-700 transition shadow-xs">
      Nâng cấp PRO
    </button>
  </div>
</div>`;

  readonly mobileMenuDefaultTs = `import { Component } from '@angular/core';
import { AvatarComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-mobile-menu-default',
  standalone: true,
  imports: [AvatarComponent, IconComponent],
  templateUrl: './mobile-menu-default.component.html'
})
export class MobileMenuDefaultComponent {}`;

  // 3. Mobile Menu Bordered Code (Figma #1149:75502)
  readonly mobileMenuBorderedCode = `<!-- Mobile Menu Chuẩn Figma 3279:21067 - Variant 2 (Bordered links + Footer) -->
<div class="w-full max-w-95 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 p-4 shadow-xl space-y-4">
  <!-- 1. Header: Avatar + Action Buttons -->
  <div class="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-slate-800">
    <div class="flex items-center gap-2.5">
      <ol-avatar text="MA" size="sm" color="brand"></ol-avatar>
      <div>
        <div class="text-xs font-bold text-gray-900 dark:text-white leading-tight">Nguyễn Minh Anh</div>
        <div class="text-xs text-gray-400">giaovien@onluyen.vn</div>
      </div>
    </div>
    <div class="flex items-center gap-1.5">
      <button type="button" class="px-2.5 py-1 text-xs font-medium rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-200">
        Đăng nhập
      </button>
      <button type="button" class="px-2.5 py-1 text-xs font-semibold rounded-lg bg-brand-600 text-white">
        Nâng cấp
      </button>
    </div>
  </div>

  <!-- 2. Search Field -->
  <div class="relative w-full">
    <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
      <ol-icon name="search" size="sm"></ol-icon>
    </div>
    <input
      type="text"
      placeholder="Tìm kiếm..."
      class="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-gray-100 rounded-xl border border-gray-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
    />
  </div>

  <!-- 3. Bordered Nav Links List -->
  <div class="space-y-1.5">
    <button type="button" class="w-full flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 text-sm font-medium text-gray-700 dark:text-gray-200 text-left cursor-pointer transition">
      <div class="flex items-center gap-2.5">
        <ol-icon name="home" size="sm" class="text-gray-400"></ol-icon>
        <span>Trang chủ</span>
      </div>
      <ol-icon name="chevron-down" size="xs" class="text-gray-400"></ol-icon>
    </button>

    <div>
      <button
        type="button"
        (click)="toggleMobileBorderedCourses()"
        class="w-full flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 text-sm font-medium text-gray-700 dark:text-gray-200 text-left cursor-pointer transition"
      >
        <div class="flex items-center gap-2.5">
          <ol-icon name="book" size="sm" class="text-gray-400"></ol-icon>
          <span>Khóa học</span>
        </div>
        <ol-icon
          name="chevron-down"
          size="xs"
          class="text-gray-400 transition-transform duration-200"
          [class.rotate-180]="isMobileBorderedCoursesExpanded()"
        ></ol-icon>
      </button>

      @if (isMobileBorderedCoursesExpanded()) {
        <div class="ml-4 pl-3 border-l-2 border-brand-500/40 space-y-1 py-1">
          <button type="button" class="w-full flex items-center gap-2 p-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-brand-600 text-left cursor-pointer">
            <span>Toán học THPT</span>
          </button>
          <button type="button" class="w-full flex items-center gap-2 p-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-brand-600 text-left cursor-pointer">
            <span>Tiếng Anh giao tiếp</span>
          </button>
        </div>
      }
    </div>

    <!-- Active Item with bordered highlight -->
    <button type="button" class="w-full flex items-center justify-between p-2 rounded-xl bg-brand-50/70 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-800 text-sm font-semibold text-brand-600 dark:text-blue-400 text-left cursor-pointer">
      <div class="flex items-center gap-2.5">
        <ol-icon name="pencil" size="sm" class="text-brand-600 dark:text-blue-400"></ol-icon>
        <span>Ngân hàng đề thi</span>
      </div>
      <ol-icon name="chevron-down" size="xs" class="text-brand-600 dark:text-blue-400"></ol-icon>
    </button>

    <button type="button" class="w-full flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 text-sm font-medium text-gray-700 dark:text-gray-200 text-left cursor-pointer transition">
      <div class="flex items-center gap-2.5">
        <ol-icon name="users" size="sm" class="text-gray-400"></ol-icon>
        <span>Nhà trường</span>
      </div>
      <ol-icon name="chevron-down" size="xs" class="text-gray-400"></ol-icon>
    </button>
  </div>

  <!-- 4. Contact Info Footer -->
  <div class="pt-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
    <div class="flex items-center gap-1.5">
      <ol-icon name="phone" size="xs" class="text-gray-400"></ol-icon>
      <span>+12 345 67890</span>
    </div>
    <div class="flex items-center gap-1.5">
      <ol-icon name="inbox" size="xs" class="text-gray-400"></ol-icon>
      <span>giaovien@onluyen.vn</span>
    </div>
  </div>
</div>`;

  readonly mobileMenuBorderedTs = `import { Component, signal } from '@angular/core';
import { AvatarComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-mobile-menu-bordered',
  standalone: true,
  imports: [AvatarComponent, IconComponent],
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
<div class="w-full max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
  <div class="flex items-center justify-between h-16 px-3 sm:px-6 gap-2 sm:gap-3 min-w-0">
    <!-- Brand Logo -->
    <div class="flex items-center gap-2 shrink-0">
      <div class="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">ÔL</div>
      <span class="font-bold text-base text-gray-900 dark:text-white">Ôn Luyện</span>
    </div>

    <!-- Tablet Navigation: 3 Compact Links (Desktop/Tablet >= 1024px) -->
    <div class="hidden lg:flex items-center gap-1 min-w-0">
      <button type="button" class="px-2.5 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-brand-600 rounded-lg cursor-pointer">Nhà trường</button>
      <button type="button" class="px-2.5 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-brand-600 rounded-lg cursor-pointer">Học liệu số</button>
      <div class="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-brand-600 rounded-lg cursor-pointer">
        <span>Tính năng</span>
        <ol-icon name="chevron-down" size="xs" class="text-gray-400"></ol-icon>
      </div>
    </div>

    <!-- Right Actions: Icons + Login Button + Nút 3 vạch -->
    <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
      <button type="button" class="hidden sm:inline-flex p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800">
        <ol-icon name="moon" size="sm"></ol-icon>
      </button>
      <button type="button" class="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800">
        <ol-icon name="bell" size="sm"></ol-icon>
      </button>
      <ol-avatar text="MA" size="xs" color="brand"></ol-avatar>
      <button type="button" class="hidden lg:inline-flex px-3 py-1.5 text-xs font-semibold rounded-lg bg-brand-600 text-white hover:bg-brand-700">
        Đăng nhập
      </button>
      <button type="button" class="lg:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800">
        <ol-icon name="menu" size="md"></ol-icon>
      </button>
    </div>
  </div>
</div>`;

  readonly tabletNavbarTs = `import { Component } from '@angular/core';
import { AvatarComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-navbar-tablet',
  standalone: true,
  imports: [AvatarComponent, IconComponent],
  templateUrl: './navbar-tablet.component.html'
})
export class NavbarTabletComponent {}`;

  // 3. Centered Logo Navbar Code (Figma #1149:74425)
  readonly centeredLogoNavbarCode = `<!-- Centered Logo Navbar (Figma Type=Centered logo) -->
<div class="w-full bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm px-3 sm:px-4 lg:px-6">
  <div class="flex items-center justify-between h-16 gap-2 sm:gap-4 min-w-0">
    <!-- Left: Nav Links (Desktop >= 1280px / xl) -->
    <div class="hidden xl:flex items-center gap-2 flex-1 min-w-0">
      <button type="button" class="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 rounded-lg cursor-pointer">Trang chủ</button>
      <div class="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 rounded-lg cursor-pointer">
        <span>Khóa học</span>
        <ol-icon name="chevron-down" size="xs" class="text-gray-400"></ol-icon>
      </div>
      <button type="button" class="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 rounded-lg cursor-pointer">Giáo viên</button>
      <button type="button" class="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 rounded-lg cursor-pointer">Liên hệ</button>
    </div>

    <!-- Center (Desktop) or Left (Tablet/Mobile): Brand Logo -->
    <div class="flex items-center gap-2 xl:justify-center shrink-0">
      <div class="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">ÔL</div>
      <span class="font-bold text-base sm:text-lg text-gray-900 dark:text-white">Ôn Luyện</span>
    </div>

    <!-- Right: CTA Actions (Desktop + Tablet + Mobile) -->
    <div class="flex items-center gap-1.5 sm:gap-2.5 justify-end xl:flex-1 shrink-0">
      <button type="button" class="hidden 2xl:flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-brand-600 cursor-pointer">
        <ol-icon name="phone" size="xs" class="text-brand-600"></ol-icon>
        <span>Tư vấn</span>
      </button>
      <button type="button" class="hidden sm:inline-flex px-3.5 py-2 text-sm font-semibold rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 text-gray-700 hover:bg-gray-100">
        Đăng nhập
      </button>
      <button type="button" class="px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-brand-600 text-white hover:bg-brand-700 shadow-xs">
        Nâng cấp PRO
      </button>
      <button type="button" class="xl:hidden p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-slate-800">
        <ol-icon name="menu" size="md"></ol-icon>
      </button>
    </div>
  </div>
</div>`;

  readonly centeredLogoNavbarTs = `import { Component } from '@angular/core';
import { IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-navbar-centered-logo',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './navbar-centered-logo.component.html'
})
export class NavbarCenteredLogoComponent {}`;

  // 4. Mega Menu Học Liệu Code
  readonly megaMenuNavbarCode = `<ol-navbar [sticky]="false" [bordered]="true">
  <div slot="brand" class="flex items-center gap-2 shrink-0 whitespace-nowrap">
    <div class="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">ÔL</div>
    <span class="font-bold text-lg text-gray-900 dark:text-white whitespace-nowrap">Ôn Luyện Hub</span>
  </div>

  <div slot="navigation" class="flex items-center gap-2 shrink-0 whitespace-nowrap">
    <ol-navbar-item [active]="true">Trang chủ</ol-navbar-item>

    <!-- Mega Menu Dropdown với Card chi tiết -->
    <ol-nav-dropdown label="Khám phá học liệu" icon="book-open">
      <div class="p-2 w-80 space-y-1">
        <button type="button" class="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors text-left cursor-pointer">
          <div class="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 flex items-center justify-center shrink-0">
            <ol-icon name="square-academic-cap" size="sm"></ol-icon>
          </div>
          <div>
            <div class="text-xs font-bold text-gray-900 dark:text-white">Luyện thi THPT Quốc Gia</div>
            <p class="text-xs text-gray-500 mt-0.5">8 môn thi tốt nghiệp, bám sát đề minh họa 2026</p>
          </div>
        </button>

        <button type="button" class="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors text-left cursor-pointer">
          <div class="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center shrink-0">
            <ol-icon name="globe" size="sm"></ol-icon>
          </div>
          <div>
            <div class="text-xs font-bold text-gray-900 dark:text-white">IELTS & Tiếng Anh Quốc Tế</div>
            <p class="text-xs text-gray-500 mt-0.5">Lộ trình tinh gọn 0 đến 7.5+ kèm chấm thi AI</p>
          </div>
        </button>

        <button type="button" class="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors text-left cursor-pointer">
          <div class="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950 text-purple-600 flex items-center justify-center shrink-0">
            <ol-icon name="sparkles" size="sm"></ol-icon>
          </div>
          <div>
            <div class="text-xs font-bold text-gray-900 dark:text-white">Đánh giá Năng lực ĐHQG & ĐHBK</div>
            <p class="text-xs text-gray-500 mt-0.5">Bộ câu hỏi tư duy logic và giải quyết vấn đề</p>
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
import { 
  NavbarComponent, 
  NavbarItemComponent, 
  NavDropdownComponent, 
  ButtonComponent, 
  IconComponent 
} from '@edmicro/olkit';

@Component({
  selector: 'app-navbar-mega-menu',
  standalone: true,
  imports: [
    NavbarComponent,
    NavbarItemComponent,
    NavDropdownComponent,
    ButtonComponent,
    IconComponent
  ],
  templateUrl: './navbar-mega-menu.component.html'
})
export class NavbarMegaMenuComponent {}`;

  // 5. Floating Transparent Code
  readonly floatingNavbarCode = `<div class="relative p-6 rounded-3xl bg-linear-to-tr from-brand-900 via-brand-700 to-indigo-800 min-h-70">
  <!-- Floating Glass Navbar -->
  <ol-navbar [fluid]="true" [sticky]="false" [bordered]="false" class="rounded-2xl backdrop-blur-md bg-white/90 dark:bg-slate-900/90 shadow-xl">
    <div slot="brand" class="flex items-center gap-2">
      <div class="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-sm">ÔL</div>
      <span class="font-bold text-base text-gray-900 dark:text-white">Ôn Luyện Pro</span>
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
    <p class="text-xs text-blue-100">Hơn 500,000 học sinh và 1,200 trường học trên toàn quốc tin dùng</p>
  </div>
</div>`;

  readonly floatingNavbarTs = `import { Component } from '@angular/core';
import { NavbarComponent, NavbarItemComponent, ButtonComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-navbar-floating',
  standalone: true,
  imports: [NavbarComponent, NavbarItemComponent, ButtonComponent],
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
  ];
}
