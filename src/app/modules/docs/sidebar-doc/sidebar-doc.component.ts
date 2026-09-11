import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import {
  SidebarComponent,
  SidebarGroupComponent,
  SidebarItemComponent,
  SidebarSubmenuComponent,
  AvatarComponent,
  IconComponent,
} from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-sidebar-doc',
  standalone: true,
  imports: [
    CommonModule,
    SidebarComponent,
    SidebarGroupComponent,
    SidebarItemComponent,
    SidebarSubmenuComponent,
    AvatarComponent,
    IconComponent,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
  ],
  templateUrl: './sidebar-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarDocComponent {
  readonly isSidebarCollapsed = signal<boolean>(false);
  readonly isSubmenuOpen = signal<boolean>(true);
  readonly selectedRailItem = signal<string>('home');

  toggleCollapse(): void {
    this.isSidebarCollapsed.update((v) => !v);
  }

  toggleSubmenu(): void {
    this.isSubmenuOpen.update((v) => !v);
  }

  selectRailItem(id: string): void {
    this.selectedRailItem.set(id);
  }

  // 1. Default Sidebar Code (Figma #1149:82613 Type=Default)
  readonly defaultSidebarCode = `<ol-sidebar [collapsed]="isSidebarCollapsed()">
  <!-- 1. Header: Logo Slot -->
  <div slot="header" class="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
    @if (!isSidebarCollapsed()) {
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-brand-700 text-white flex items-center justify-center font-bold text-sm shadow-xs">ÔL</div>
        <div>
          <span class="font-bold text-base text-gray-900 dark:text-white leading-none block">Ôn Luyện</span>
          <span class="text-2xs text-gray-400 font-medium">Hệ Thống Luyện Thi AI</span>
        </div>
      </div>
    } @else {
      <div class="w-9 h-9 mx-auto rounded-xl bg-brand-700 text-white flex items-center justify-center font-bold text-sm shadow-xs">ÔL</div>
    }
    <button
      type="button"
      (click)="toggleCollapse()"
      class="p-1.5 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer"
      [class.mx-auto]="isSidebarCollapsed()"
      [title]="isSidebarCollapsed() ? 'Mở rộng' : 'Thu gọn'"
    >
      <ol-icon [name]="isSidebarCollapsed() ? 'chevron-right' : 'chevron-left'" size="sm"></ol-icon>
    </button>
  </div>

  <!-- 2. Navigation Items (Figma Component Set #1149:82699) -->
  <ol-sidebar-group [title]="isSidebarCollapsed() ? '' : 'QUẢN LÝ HỆ THỐNG'">
    <ol-sidebar-item icon="chart-pie" [active]="true">Trang chủ</ol-sidebar-item>
    <ol-sidebar-item icon="file-lines">Lớp học số</ol-sidebar-item>

    <!-- Accordion Submenu: Bài tập -->
    <ol-sidebar-submenu label="Bài tập" icon="shopping-bag" [isOpen]="true">
      <ol-sidebar-item [dot]="true">Học liệu số</ol-sidebar-item>
      <ol-sidebar-item [dot]="true">Kiểm tra đánh giá</ol-sidebar-item>
      <ol-sidebar-item [dot]="true">Báo cáo</ol-sidebar-item>
      <ol-sidebar-item [dot]="true">Lớp chủ nhiệm</ol-sidebar-item>
    </ol-sidebar-submenu>

    <ol-sidebar-item icon="inbox-full" [badge]="'4'" badgeTheme="danger">Tin nhắn</ol-sidebar-item>
    <ol-sidebar-item icon="users-group">Học sinh</ol-sidebar-item>
    <ol-sidebar-item icon="user-headset">Hỗ trợ trực tuyến</ol-sidebar-item>
  </ol-sidebar-group>

  <!-- 3. Footer: Action Buttons (Figma #1149:82654) -->
  <div slot="footer" class="p-3 border-t border-gray-100 dark:border-gray-800">
    <div class="flex items-center justify-center gap-2">
      <button type="button" class="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl cursor-pointer" title="Cài đặt">
        <ol-icon name="cog" size="sm"></ol-icon>
      </button>
      <button type="button" class="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl cursor-pointer" title="Ngôn ngữ">
        <ol-icon name="globe" size="sm"></ol-icon>
      </button>
      <button type="button" class="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl cursor-pointer" title="Tuỳ chỉnh">
        <ol-icon name="adjustments-vertical" size="sm"></ol-icon>
      </button>
    </div>
  </div>
</ol-sidebar>`;

  readonly defaultSidebarTs = `import { Component, signal } from '@angular/core';
import { 
  SidebarComponent, 
  SidebarGroupComponent, 
  SidebarItemComponent, 
  SidebarSubmenuComponent, 
  IconComponent 
} from '@edmicro/olkit';

@Component({
  selector: 'app-default-sidebar',
  standalone: true,
  imports: [
    SidebarComponent,
    SidebarGroupComponent,
    SidebarItemComponent,
    SidebarSubmenuComponent,
    IconComponent
  ],
  templateUrl: './default-sidebar.component.html'
})
export class DefaultSidebarComponent {
  readonly isSidebarCollapsed = signal<boolean>(false);
  readonly isSubmenuOpen = signal<boolean>(true);

  toggleCollapse(): void {
    this.isSidebarCollapsed.update((v) => !v);
  }

  toggleSubmenu(): void {
    this.isSubmenuOpen.update((v) => !v);
  }
}`;

  // 2. Double Sidebar Code (Figma #1149:82672 Type=Double sidebar)
  readonly doubleSidebarCode = `<!-- Double Sidebar Chuẩn Figma 3279:34616 -->
<div class="flex h-130 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900 shadow-sm">
  <!-- Left Thin Icon Rail (Width 64px) -->
  <div class="w-16 flex flex-col justify-between items-center py-4 border-r border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 shrink-0">
    <div class="flex flex-col items-center gap-3 w-full">
      <div class="w-9 h-9 rounded-xl bg-brand-700 text-white flex items-center justify-center font-bold text-sm shadow-xs">ÔL</div>
      <div class="w-8 h-px bg-gray-200 dark:bg-gray-800 my-1"></div>

      <!-- Main Navigation Rail Icons -->
      <button type="button" class="p-2.5 rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 cursor-pointer" title="Trang chủ">
        <ol-icon name="home" size="md"></ol-icon>
      </button>
      <button type="button" class="p-2.5 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer" title="Tài liệu">
        <ol-icon name="folder" size="md"></ol-icon>
      </button>
      <button type="button" class="p-2.5 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer" title="Giao dịch">
        <ol-icon name="cash-register" size="md"></ol-icon>
      </button>
      <button type="button" class="p-2.5 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer" title="Bảng điểm">
        <ol-icon name="insert-table-alt" size="md"></ol-icon>
      </button>
      <button type="button" class="p-2.5 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer" title="Tài khoản">
        <ol-icon name="user-circle" size="md"></ol-icon>
      </button>
      <button type="button" class="p-2.5 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer" title="Cửa hàng">
        <ol-icon name="store" size="md"></ol-icon>
      </button>
    </div>

    <!-- Bottom Action Rail Icons -->
    <div class="flex flex-col items-center gap-2">
      <button type="button" class="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200" title="Sách giáo trình">
        <ol-icon name="book" size="sm"></ol-icon>
      </button>
      <button type="button" class="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200" title="Cơ sở dữ liệu">
        <ol-icon name="database" size="sm"></ol-icon>
      </button>
      <button type="button" class="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200" title="Trợ giúp">
        <ol-icon name="life-saver" size="sm"></ol-icon>
      </button>
    </div>
  </div>

  <!-- Right Expanded Content Sidebar (Width 288px) -->
  <div class="w-72 flex flex-col justify-between border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
    <div class="p-4 space-y-4 overflow-y-auto">
      <div class="font-semibold text-base text-gray-900 dark:text-white">Bảng điều khiển giáo viên</div>

      <!-- Search Box -->
      <div class="relative w-full">
        <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
          <ol-icon name="search" size="sm"></ol-icon>
        </div>
        <input
          type="text"
          placeholder="Tìm kiếm..."
          class="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <!-- Navigation List Items -->
      <div class="space-y-1">
        <ol-sidebar-item icon="chart-pie" [active]="true">Trang chủ</ol-sidebar-item>
        <ol-sidebar-item icon="file-lines">Lớp học số</ol-sidebar-item>
        <ol-sidebar-submenu label="Bài tập" icon="shopping-bag" [isOpen]="true">
          <ol-sidebar-item [dot]="true">Học liệu số</ol-sidebar-item>
          <ol-sidebar-item [dot]="true">Kiểm tra đánh giá</ol-sidebar-item>
          <ol-sidebar-item [dot]="true">Báo cáo</ol-sidebar-item>
          <ol-sidebar-item [dot]="true">Lớp chủ nhiệm</ol-sidebar-item>
        </ol-sidebar-submenu>
        <ol-sidebar-item icon="inbox-full" [badge]="'4'" badgeTheme="danger">Tin nhắn</ol-sidebar-item>
        <ol-sidebar-item icon="users-group">Học sinh</ol-sidebar-item>
        <ol-sidebar-item icon="user-headset">Hỗ trợ trực tuyến</ol-sidebar-item>
      </div>
    </div>

    <!-- Footer: User Select Header Card (Figma #1149:82744) -->
    <div class="p-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/60 rounded-xl cursor-pointer transition-colors m-2">
      <div class="flex items-center gap-2.5 min-w-0">
        <ol-avatar text="JM" size="sm" color="brand"></ol-avatar>
        <div class="truncate">
          <div class="text-xs font-bold text-gray-900 dark:text-white truncate">Joseph McFall</div>
          <div class="text-2xs text-gray-400 truncate">Giáo viên Toán</div>
        </div>
      </div>
      <ol-icon name="chevron-sort" size="xs" class="text-gray-400 shrink-0"></ol-icon>
    </div>
  </div>
</div>`;

  readonly doubleSidebarTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  SidebarItemComponent, 
  SidebarSubmenuComponent, 
  AvatarComponent, 
  IconComponent 
} from '@edmicro/olkit';

@Component({
  selector: 'app-double-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    SidebarItemComponent,
    SidebarSubmenuComponent,
    AvatarComponent,
    IconComponent
  ],
  templateUrl: './double-sidebar.component.html'
})
export class DoubleSidebarComponent {
  readonly selectedRailItem = signal<string>('home');

  selectRailItem(id: string): void {
    this.selectedRailItem.set(id);
  }
}`;

  // 3. Sidebar Headers Showcase Code (Figma Component Set #1149:82737)
  readonly sidebarHeadersCode = `<!-- 1. Header Type: Logo (Figma #1149:82742) -->
<div class="flex items-center gap-2.5 pb-4 border-b border-gray-200 dark:border-gray-800">
  <div class="w-9 h-9 rounded-xl bg-brand-700 text-white flex items-center justify-center font-bold text-sm shadow-xs">ÔL</div>
  <div>
    <span class="font-bold text-base text-gray-900 dark:text-white leading-none block">Ôn Luyện</span>
    <span class="text-2xs text-gray-400 font-medium">Hệ Thống Luyện Thi AI</span>
  </div>
</div>

<!-- 2. Header Type: Heading (Figma #1149:82738) -->
<div class="flex items-center gap-2 pb-4 border-b border-gray-200 dark:border-gray-800">
  <ol-icon name="info-circle" size="md" class="text-gray-500"></ol-icon>
  <span class="font-medium text-lg text-gray-700 dark:text-gray-200">Tiêu đề ngăn kéo</span>
</div>

<!-- 3. Header Type: User Select (Figma #1149:82744) -->
<div class="flex items-center justify-between p-2.5 rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
  <div class="flex items-center gap-2.5">
    <ol-avatar text="JM" size="sm" color="brand"></ol-avatar>
    <div>
      <div class="text-xs font-bold text-gray-900 dark:text-white">Joseph McFall</div>
      <div class="text-2xs text-gray-400">Giáo viên Toán</div>
    </div>
  </div>
  <ol-icon name="chevron-sort" size="xs" class="text-gray-400"></ol-icon>
</div>`;

  readonly sidebarHeadersTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-sidebar-headers',
  standalone: true,
  imports: [CommonModule, AvatarComponent, IconComponent],
  templateUrl: './sidebar-headers.component.html'
})
export class SidebarHeadersComponent {}`;

  // 4. Navigation List Item States Code (Figma Component Set #1149:82699)
  readonly sidebarItemStatesCode = `<!-- 1. State=Initial (#1149:82700) -->
<ol-sidebar-item icon="check-circle">Trang chủ</ol-sidebar-item>

<!-- 2. State=Hover/Active (#1149:82701) -->
<ol-sidebar-item icon="check-circle" [active]="true">Bài tập</ol-sidebar-item>

<!-- 3. Type=With badge (#1149:82710) -->
<ol-sidebar-item icon="inbox-full" [badge]="'4'" badgeTheme="danger">Tin nhắn</ol-sidebar-item>

<!-- 4. State=Title (#3197:18998) -->
<ol-sidebar-group title="QUẢN LÝ HỆ THỐNG">
  <ol-sidebar-item icon="users-group">Học sinh</ol-sidebar-item>
  <ol-sidebar-item icon="user-headset">Hỗ trợ trực tuyến</ol-sidebar-item>
</ol-sidebar-group>`;

  readonly sidebarItemStatesTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  SidebarGroupComponent, 
  SidebarItemComponent, 
  IconComponent 
} from '@edmicro/olkit';

@Component({
  selector: 'app-sidebar-item-states',
  standalone: true,
  imports: [
    CommonModule,
    SidebarGroupComponent,
    SidebarItemComponent,
    IconComponent
  ],
  templateUrl: './sidebar-item-states.component.html'
})
export class SidebarItemStatesComponent {}`;

  readonly sidebarApiProperties: DocApiProperty[] = [
    {
      name: 'collapsed',
      type: 'model<boolean>',
      default: 'false',
      description:
        'Trạng thái thu gọn mini mode của thanh bên (hỗ trợ two-way binding [(collapsed)]).',
    },
    {
      name: 'width',
      type: 'input<string>',
      default: "'260px'",
      description: 'Chiều rộng khi mở rộng (Figma: 240px - 288px).',
    },
    {
      name: 'collapsedWidth',
      type: 'input<string>',
      default: "'72px'",
      description: 'Chiều rộng khi thu gọn icon-only (Figma: 64px - 72px).',
    },
    {
      name: 'collapsible',
      type: 'input<boolean>',
      default: 'true',
      description: 'Cho phép người dùng thu gọn hay cố định chiều rộng.',
    },
    {
      name: 'bordered',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiển thị viền phân cách bên phải.',
    },
  ];

  readonly sidebarItemApiProperties: DocApiProperty[] = [
    {
      name: 'routerLink',
      type: 'input<string | any[]>',
      default: 'null',
      description: 'Đường dẫn liên kết Angular router.',
    },
    {
      name: 'icon',
      type: 'input<string>',
      default: 'null',
      description:
        'Tên icon hiển thị bên trái (Figma: chart-pie, file-lines, shopping-bag, inbox-full, users-group, user-headset, ...).',
    },
    {
      name: 'badge',
      type: 'input<string | number>',
      default: 'null',
      description: 'Nội dung huy hiệu đếm bên phải (Figma Badge: 4).',
    },
    {
      name: 'badgeTheme',
      type: 'input<BadgeTheme>',
      default: "'brand'",
      description: "Màu sắc huy hiệu: 'brand' | 'danger' | 'success' | 'warning' | 'neutral'.",
    },
    {
      name: 'dot',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị dấu chấm tròn dẫn hướng cho menu cấp con.',
    },
    {
      name: 'active',
      type: 'input<boolean>',
      default: 'false',
      description: 'Trạng thái kích hoạt của mục (Figma State=Hover/Active).',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vô hiệu hoá tương tác và làm mờ (Figma State=Disabled).',
    },
  ];
}
