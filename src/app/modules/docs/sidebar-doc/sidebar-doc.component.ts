import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  OlAppNav,
  OL_APP_NAV_TEMPLATES,
  type AppNavConfig,
  type AppNavItem,
  type AppNavUserAction,
} from '@edmicro/olkit/app-nav';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlButton } from '@edmicro/olkit/button';
import { OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlSidebar, OlSidebarGroup, OlSidebarItem, OlSidebarSubmenu } from '@edmicro/olkit/sidebar';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  lucide_chart_bar,
  lucide_chevron_down,
  lucide_earth,
  lucide_headphones,
  lucide_info,
  lucide_search,
  lucide_settings,
  lucide_shopping_bag,
  lucide_store,
  lucide_wallet,
} from '@edmicro/olkit-icons/lucide';
import { mynaui_users_group } from '@edmicro/olkit-icons/mynaui';
import { solar_database_linear, solar_sort_linear } from '@edmicro/olkit-icons/solar';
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
    OlSidebar,
    OlSidebarGroup,
    OlSidebarItem,
    OlSidebarSubmenu,
    OlAvatar,
    OlAppNav,
    OL_APP_NAV_TEMPLATES,
    OlButton,
    OlDropdownItem,
    OlIcon,
    RouterLink,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './sidebar-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      lucide_chart_bar,
      lucide_chevron_down,
      lucide_earth,
      lucide_headphones,
      lucide_info,
      lucide_search,
      lucide_settings,
      lucide_shopping_bag,
      lucide_store,
      lucide_wallet,
      mynaui_users_group,
      solar_database_linear,
      solar_sort_linear,
    }),
  ],
})
export class SidebarDocComponent {
  // ── Ví dụ 6: sidebar Ôn Luyện ─────────────────────────────────────

  readonly onluyenCollapsed = signal<boolean>(false);
  readonly onluyenActiveId = signal<string>('lop-hoc-so');

  /**
   * Menu mẫu — lấy đúng năm mục đầu của quyền Học sinh.
   *
   * Không nhập từ `onluyenv4/layout/nav-menus.ts`: trang docs KHÔNG được phụ
   * thuộc vào một khu ứng dụng cụ thể, nếu không xoá khu đó là trang docs vỡ.
   */
  readonly onluyenMenu: ReadonlyArray<{ id: string; label: string; icon: string }> = [
    { id: 'lop-hoc-so', label: 'Lớp học số', icon: 'solar:calendar-add-bold-duotone' },
    { id: 'hoc-lieu-so', label: 'Học liệu số', icon: 'solar:notes-bold-duotone' },
    { id: 'lich-hoc', label: 'Lịch học trực tuyến', icon: 'solar:calendar-bold-duotone' },
    { id: 'tu-hoc', label: 'Tự học', icon: 'solar:lightbulb-bold-duotone' },
    { id: 'cuoc-thi', label: 'Cuộc thi', icon: 'solar:cup-star-bold-duotone' },
  ];

  readonly onluyenSidebarCode = `<!-- Cao 100% của cha, nên cha phải có chiều cao -->
<div class="h-105">
  <ol-sidebar class="h-full" [(collapsed)]="collapsed" [showRail]="true">
    <div header class="border-b border-default px-4 py-4">
      <span class="text-lg font-bold text-heading">Ôn<span class="text-fg-brand">luyện</span></span>
    </div>

    @for (item of menu; track item.id) {
      <!-- Dùng thật thì truyền routerLink; ol-sidebar-item không có output nào.
           Giữ nhãn cả khi thu gọn: sidebar tự ẩn nhãn (sr-only) và hiện tooltip. -->
      <ol-sidebar-item
        [icon]="item.icon"
        [routerLink]="item.route"
        routerLinkActive="active"
      >{{ item.label }}</ol-sidebar-item>
    }
  </ol-sidebar>
</div>`;

  readonly onluyenSidebarTs = `import { Component, signal } from '@angular/core';
import { OlSidebar, OlSidebarItem } from '@edmicro/olkit/sidebar';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlSidebar, OlSidebarItem],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly collapsed = signal(false);

  readonly menu = [
    {
      id: 'lop-hoc-so',
      label: 'Lớp học số',
      route: '/lop-hoc-so',
      icon: 'solar:calendar-add-bold-duotone',
    },
    {
      id: 'hoc-lieu-so',
      label: 'Học liệu số',
      route: '/hoc-lieu-so',
      icon: 'solar:notes-bold-duotone',
    },
  ];
}`;

  // ── Ví dụ 7: thu gọn — icon ở giữa, nhóm dạng tiêu đề ──────────────
  readonly compactCollapsed = signal<boolean>(true);

  readonly collapsedSidebarCode = `<div class="h-120">
  <ol-sidebar
    class="h-full"
    [(collapsed)]="collapsed"
    [showRail]="true"
    railPlacement="inside"
    bodyPadding="compact"
  >
    <!-- Nhãn vẫn truyền đủ: khi thu gọn sidebar tự ẩn chữ (sr-only, vẫn là
         tên trợ năng), hiện tooltip title và dời badge lên góc icon. -->
    <ol-sidebar-submenu label="Học tập" variant="header" [isOpen]="true">
      <ol-sidebar-item icon="solar:home-smile-bold-duotone" [active]="true">Tổng quan</ol-sidebar-item>
      <ol-sidebar-item icon="solar:calendar-add-bold-duotone" [badge]="3">Lớp học số</ol-sidebar-item>
      <ol-sidebar-item icon="solar:notes-bold-duotone" [badge]="12" badgeColor="danger">
        Bài tập chưa nộp
      </ol-sidebar-item>
    </ol-sidebar-submenu>

    <!-- Thu gọn: nút mở nhóm bị ẩn, mục con hiện phẳng dù isOpen là gì -->
    <ol-sidebar-submenu label="Luyện thi" variant="header" [isOpen]="true">
      <ol-sidebar-item icon="solar:document-text-bold-duotone" [badge]="2">Đề thi thử THPT</ol-sidebar-item>
      <ol-sidebar-item icon="solar:cup-star-bold-duotone">Cuộc thi</ol-sidebar-item>
      <ol-sidebar-item icon="solar:chart-2-bold-duotone">Kết quả học tập</ol-sidebar-item>
    </ol-sidebar-submenu>
  </ol-sidebar>
</div>

<ol-button size="xs" color="secondary" (btnClick)="collapsed.update((v) => !v)">
  {{ collapsed() ? 'Mở rộng' : 'Thu gọn' }}
</ol-button>`;

  readonly collapsedSidebarTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlSidebar, OlSidebarItem, OlSidebarSubmenu } from '@edmicro/olkit/sidebar';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlSidebar, OlSidebarItem, OlSidebarSubmenu, OlButton],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly collapsed = signal(true);
}`;

  // ── Ví dụ 8: submenu variant="header" ────────────────────────────
  readonly submenuVariantCode = `<!-- default: nút mở nhóm như một mục. MỞ không tô nền — chỉ [active] mới tô. -->
<ol-sidebar-submenu label="Bài tập" icon="solar:notes-bold-duotone" [isOpen]="true">
  <ol-sidebar-item [dot]="true">Bài tập về nhà</ol-sidebar-item>
  <ol-sidebar-item [dot]="true">Bài kiểm tra 15 phút</ol-sidebar-item>
</ol-sidebar-submenu>

<!-- default + [active]: nhóm đang chứa trang hiện tại -->
<ol-sidebar-submenu label="Luyện thi" icon="solar:cup-star-bold-duotone" [isOpen]="true" [active]="true">
  <ol-sidebar-item [dot]="true" [active]="true">Đề thi thử THPT</ol-sidebar-item>
  <ol-sidebar-item [dot]="true">Đề thi ĐGNL ĐHQG</ol-sidebar-item>
</ol-sidebar-submenu>

<!-- header: chữ hoa 12px, nhạt, không bao giờ tô nền active -->
<ol-sidebar-submenu label="Học tập" variant="header" [isOpen]="true">
  <ol-sidebar-item icon="solar:calendar-add-bold-duotone">Lớp học số</ol-sidebar-item>
  <ol-sidebar-item icon="solar:lightbulb-bold-duotone">Tự học</ol-sidebar-item>
</ol-sidebar-submenu>`;

  readonly appNavCollapsed = signal<boolean>(false);
  readonly appNavSize = signal<'sm' | 'base' | 'lg'>('base');
  readonly appNavActive = signal<string>('lop-hoc-so');
  readonly appNavLastItem = signal<string>('');
  readonly appNavLastAction = signal<string>('');
  readonly appNavUserClicks = signal<number>(0);
  readonly appNavPreview = signal<'desktop' | 'mobile'>('desktop');
  readonly appNavSheetOpen = signal<boolean>(false);
  readonly appNavSplitSheetOpen = signal(false);
  readonly appNavMobileModes = ['bottom', 'split'] as const;

  /** Mục menu tài khoản vừa chọn — nơi dùng phân nhánh theo `id` (đăng xuất, đổi mật khẩu…). */
  onAppNavUserAction(action: AppNavUserAction): void {
    this.appNavLastAction.set(`${action.label} (${action.id})`);
  }

  /**
   * `ol-app-nav` KHÔNG tự điều hướng — nó chỉ báo mục nào được bấm.
   *
   * Nơi dùng vừa đánh dấu mục đang chọn vừa tự gọi router. Tách như vậy vì một
   * mục có thể không có đường dẫn (mở hộp thoại, gọi hàm), và hai mục có thể
   * trỏ cùng route với tham số khác nhau.
   *
   * Phải cập nhật `activeId` ở đây: ghi cứng thì bấm mục nào cũng thấy mục cũ
   * sáng, trông như bấm hụt.
   */
  onAppNavItem(item: AppNavItem): void {
    this.appNavActive.set(item.id);
    this.appNavLastItem.set(`${item.label} (${item.id})`);
  }

  /**
   * Dữ liệu mẫu cho `ol-app-nav` — lấy quyền Học sinh của Figma.
   *
   * Để ở đây chứ không trong component vì đó là điểm chính: `ol-app-nav`
   * KHÔNG nhúng danh sách nào, nơi dùng truyền vào. Ba quyền đầy đủ ở
   * `src/app/modules/onluyenv4/shared/models/nav-menus.ts`.
   */
  readonly appNavConfig: AppNavConfig = {
    groups: [
      {
        section: 'main',
        items: [
          { id: 'lop-hoc-so', label: 'Lớp học số', icon: 'solar:calendar-add-bold-duotone' },
          { id: 'hoc-lieu-so', label: 'Học liệu số', icon: 'solar:notes-bold-duotone' },
          {
            id: 'lich-hoc',
            label: 'Lịch học trực tuyến',
            shortLabel: 'Lịch học',
            icon: 'solar:calendar-bold-duotone',
          },
          {
            id: 'lop-truc-tuyen',
            label: 'Lớp học trực tuyến',
            shortLabel: 'Lớp online',
            icon: 'solar:videocamera-bold-duotone',
          },
          { id: 'tu-hoc', label: 'Tự học', icon: 'solar:lightbulb-bold-duotone' },
          { id: 'plus', label: 'Ôn luyện Plus', icon: 'solar:crown-star-bold-duotone' },
          { id: 'cuoc-thi', label: 'Cuộc thi', icon: 'solar:cup-star-bold-duotone' },
        ],
      },
      {
        section: 'footer',
        items: [
          { id: 'tien-trinh', label: 'Tiến trình học tập', icon: 'solar:chart-2-bold-duotone' },
          { id: 'ho-tro', label: 'Hướng dẫn & Hỗ trợ', icon: 'solar:question-circle-bold-duotone' },
        ],
      },
    ],
    user: { name: 'Nguyễn Nhật Linh', subtitle: 'hocsinh.demo@onluyen.vn' },
  };

  /** Cấu hình CÓ mục cha cho ví dụ 5c (expandAll · mobileParentTiles). */
  readonly appNavTreeConfig: AppNavConfig = {
    groups: [
      {
        section: 'main',
        items: [
          { id: 'tong-quan', label: 'Tổng quan', icon: 'solar:home-2-bold-duotone' },
          {
            id: 'lop-hoc',
            label: 'Lớp học',
            icon: 'solar:users-group-rounded-bold-duotone',
            children: [
              { id: 'lop-10a1', label: 'Lớp 10A1', icon: 'solar:users-group-rounded-linear' },
              { id: 'lop-10a2', label: 'Lớp 10A2', icon: 'solar:users-group-rounded-linear' },
            ],
          },
          {
            id: 'bai-tap',
            label: 'Bài tập',
            icon: 'solar:notes-bold-duotone',
            children: [
              { id: 'bai-tap-giao', label: 'Đã giao', icon: 'solar:document-text-linear' },
              { id: 'bai-tap-cham', label: 'Chờ chấm', icon: 'solar:pen-linear' },
            ],
          },
          { id: 'tu-hoc-5c', label: 'Tự học', icon: 'solar:lightbulb-bold-duotone' },
        ],
      },
    ],
    user: { name: 'Nguyễn Nhật Linh', subtitle: 'giaovien.demo@onluyen.vn' },
  };
  readonly appNavTreeSheetOpen = signal(false);
  readonly appNavTreeCode = `<!-- Mở sẵn mọi mục cha, bỏ luật accordion -->
<ol-app-nav class="h-full" [config]="navConfig" [expandAll]="true" />

<!-- Menu gọn, chân menu nằm sát thẻ tài khoản -->
<ol-app-nav class="h-full" size="sm" footerPlacement="bottom" [config]="navConfig" />

<!-- Mobile: mục cha lên thanh đáy, chạm thì mở khay đúng nhánh đó -->
<ol-app-nav
  layout="mobile"
  [config]="navConfig"
  [mobileParentTiles]="true"
  [(mobileMenuOpen)]="menuOpen"
/>`;

  readonly appNavCode = `<!--
  layout="auto": từ md là menu dọc; dưới md là thanh đáy + khay menu.
  Cao 100% của cha, nên cha phải có chiều cao.
-->
<div class="h-screen">
  <ol-app-nav
    class="h-full"
    layout="auto"
    [config]="navConfig"
    [(collapsed)]="collapsed"
    [(mobileMenuOpen)]="menuOpen"
    activeId="lop-hoc-so"
    (itemClick)="onNavigate($event)"
    (userAction)="onUserAction($event)"
  />
</div>`;

  readonly appNavTemplateCode = `<ol-app-nav [config]="navConfig" (userAction)="onUserAction($event)">
  <!-- Logo: nhận trạng thái thu gọn -->
  <ng-template olAppNavLogo let-collapsed>
    <img [src]="collapsed ? 'logo-mini.svg' : 'logo.svg'" alt="Ôn Luyện" />
  </ng-template>

  <!-- Ruột một mục — dùng cho menu dọc, khay và thanh đáy (đọc 'variant') -->
  <ng-template olAppNavItem let-item let-collapsed="collapsed" let-active="active" let-variant="variant">
    <ol-icon [name]="item.icon" />
    @if (!collapsed) { <span>{{ item.label }}</span> }
  </ng-template>

  <!-- Thẻ tài khoản (đáy menu dọc / đầu khay mobile) -->
  <ng-template olAppNavUser let-user let-initials="initials">
    <ol-avatar [initials]="initials" /> {{ user.name }}
  </ng-template>

  <!-- Ruột popup tài khoản: select(action) phát (userAction) và đóng popup -->
  <ng-template olAppNavUserMenu let-user let-actions="actions" let-select="select">
    @for (a of actions; track a.id) {
      <ol-dropdown-item [icon]="a.icon" [label]="a.label" (itemClick)="select(a)" />
    }
  </ng-template>
</ol-app-nav>`;

  readonly appNavTs = `import { Component, signal } from '@angular/core';
import { OlAppNav } from '@edmicro/olkit/app-nav';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlAppNav, OL_APP_NAV_TEMPLATES],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly collapsed = signal(false);
  readonly menuOpen = signal(false);

  // Dữ liệu từ ngoài — hằng số, tệp JSON, hay API theo quyền tài khoản.
  // Tách vùng bằng \`section\`, không theo thứ tự mảng.
  readonly navConfig: AppNavConfig = {
    groups: [
      {
        section: 'main',
        items: [
          { id: 'lop-hoc-so', label: 'Lớp học số', icon: 'solar:calendar-add-bold-duotone' },
          { id: 'tu-hoc', label: 'Tự học', icon: 'solar:lightbulb-bold-duotone' },
        ],
      },
      {
        section: 'footer',
        items: [
          { id: 'ho-tro', label: 'Hướng dẫn & Hỗ trợ', icon: 'solar:question-circle-bold-duotone' },
        ],
      },
    ],
    // Không khai \`actions\` → mặc định Trang cá nhân · Đổi mật khẩu · Đăng xuất
    user: { name: 'Nguyễn Nhật Linh', subtitle: 'hocsinh.demo@onluyen.vn' },
  };

  onNavigate(item: AppNavItem): void {
    console.log('Bấm mục:', item.id);
  }

  onUserAction(action: AppNavUserAction): void {
    switch (action.id) {
      case 'profile':         /* router.navigate(['/profile']) */ break;
      case 'change-password': /* mở hộp đổi mật khẩu */ break;
      case 'logout':          /* xác nhận rồi đăng xuất */ break;
    }
  }
}`;

  readonly appNavApiProperties: DocApiProperty[] = [
    {
      name: 'config',
      type: 'input.required<AppNavConfig>',
      default: '—',
      description:
        'Danh sách menu và thẻ tài khoản. Tách hai vùng bằng `section: "main" | "footer"`, KHÔNG theo thứ tự mảng. Component không nhúng danh sách nào — nơi dùng nạp từ hằng số, JSON, hay API theo quyền. `user.actions` (`{ id, label, icon, route?, danger?, dividerBefore? }[]`) là menu tài khoản: bỏ trống → `APP_NAV_DEFAULT_USER_ACTIONS` (Trang cá nhân · Đổi mật khẩu · Đăng xuất), `[]` → tắt popup, bấm thẻ chỉ phát `userClick`. `mobileBar` (`string[]`, id theo thứ tự) sắp thanh đáy mobile riêng, desktop giữ thứ tự `groups` — nhận mục mọi cấp có `route` và không có con (bật `mobileParentTiles` thì nhận cả mục cha).',
    },
    {
      name: 'collapsed',
      type: 'model<boolean>',
      default: 'false',
      description:
        'Thu gọn còn 70px, chỉ hiện icon. Hai chiều `[(collapsed)]` vì nút thu gọn thường nằm ngoài component. Khi thu gọn, nhãn BIẾN MẤT khỏi DOM và thay bằng `aria-label` cộng tooltip — không ẩn bằng `hidden` vì trình đọc màn hình vẫn đọc chữ ẩn kiểu đó.',
    },
    {
      name: 'activeId',
      type: 'input<string | null>',
      default: 'null',
      description:
        'Mục đang chọn, theo `id`. Dùng khi menu KHÔNG đi qua router. Mục có `route` thì `routerLinkActive` tự lo, không cần đặt cái này.',
    },
    {
      name: 'logoSrc',
      type: 'input<string>',
      default: "''",
      description:
        'Ảnh logo của bạn (khi mở). Bỏ trống thì dùng ol-logo của kit: mở → bản dài cao 32px, thu gọn → bản vuông 40px.',
    },
    {
      name: 'logoMarkSrc',
      type: 'input<string>',
      default: "''",
      description:
        'Ảnh logo vuông khi thu gọn — khung 70px không lọt logo dài. Bỏ trống thì thu gọn vẫn dùng logoSrc, co vừa ô 40px.',
    },
    {
      name: 'logoTone',
      type: "input<'auto' | 'color' | 'white'>",
      default: "'auto'",
      description:
        'Tông logo của kit. Mặc định auto: chế độ sáng logo màu, chế độ tối logo trắng. Truyền white để luôn trắng, color để luôn màu. Xem trang Logo.',
    },
    {
      name: 'showRail',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Hiện thanh kéo ở mép phải để thu gọn / mở lại: hai vạch dọc xoay ±40° khi rê chuột, kèm tooltip trượt ra. Tắt mặc định vì nó chỉ hợp khi menu đứng cạnh nội dung trong một layout thật — menu rời thì thanh này lơ lửng vô nghĩa. Tự ẩn dưới 768px.',
    },
    {
      name: 'size',
      type: "input<'sm' | 'base' | 'lg'>",
      default: "'base'",
      description:
        'sm: menu dọc gọn, mục cao 34px (cảm ứng 40px), chữ 14px, icon 18px. lg: ô cao 48px, chữ 15px, icon 22px (cấp Tiểu học / vùng chạm lớn). Thanh đáy và khay không đổi.',
    },
    {
      name: 'footerPlacement',
      type: "input<'flow' | 'bottom'>",
      default: "'flow'",
      description:
        'bottom: khe olAppNavFooter ở menu dọc nằm sát trên thẻ tài khoản thay vì ngay dưới các mục.',
    },
    {
      name: 'width / collapsedWidth',
      type: 'input<string>',
      default: "'270px' / '70px'",
      description: 'Bề rộng hai trạng thái. Mặc định đúng số đo Figma #5303:30109.',
    },
    {
      name: 'itemClick',
      type: 'output<AppNavItem>',
      default: '—',
      description:
        'Phát khi bấm một mục. Mục `disabled` KHÔNG phát. Mục có `route` thì router đã lo điều hướng.',
    },
    {
      name: 'userClick',
      type: 'output<void>',
      default: '—',
      description:
        'Phát khi bấm thẻ tài khoản (cả khi popup tài khoản mở ra sau đó). Giữ để tương thích; chọn một mục trong menu tài khoản thì nghe `userAction`.',
    },
    {
      name: 'userAction',
      type: 'output<AppNavUserAction>',
      default: '—',
      description:
        'Phát khi chọn một mục menu tài khoản (popup desktop hoặc khay mobile), rồi đóng popup/khay. Mặc định có `profile` · `change-password` · `logout` — component chỉ báo, đăng xuất thật là việc nơi dùng.',
    },
    {
      name: 'userMenuOpen',
      type: 'model<boolean>',
      default: 'false',
      description:
        'Popup tài khoản đang mở. Thu gọn thì popup mở sang phải, mở rộng thì mở lên trên. Ruột popup chỉ dựng khi mở.',
    },
    {
      name: 'layout',
      type: "input<'desktop' | 'auto' | 'mobile'>",
      default: "'desktop'",
      description:
        '`desktop`: menu dọc mọi bề ngang (như các bản trước). `auto`: dưới `md` (768px) đổi sang thanh đáy + khay menu. `mobile`: luôn thanh đáy + khay (xem trước). Thanh đáy và khay `fixed` theo màn hình — bọc khung bằng `transform` để neo trong khung.',
    },
    {
      name: 'mobilePrimaryCount',
      type: 'input<number>',
      default: '4',
      description:
        'Số mục đầu nhóm `main` lên thanh đáy; ô cuối luôn là nút Menu. Bị bỏ qua khi `config.mobileBar` có khai. Bốn vì màn 375px chia 5 ô mỗi ô 75px — vừa icon và một dòng nhãn. Thanh đáy hiện `shortLabel` nếu có, `aria-label` giữ `label` đầy đủ.',
    },
    {
      name: 'expandAll',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Mở sẵn MỌI mục cha (mọi cấp, cả menu dọc lẫn khay mobile) và bỏ luật accordion — các nhánh mở/đóng độc lập. Nhánh người dùng đã đóng giữ đóng khi `config` dựng lại hay đổi trang; chỉ đường tới trang đang mở và mục cha mới xuất hiện là tự mở.',
    },
    {
      name: 'mobileParentTiles',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Cho mục CHA lên thanh đáy (qua `mobilePrimaryCount` lẫn `config.mobileBar`). Ô cha là nút: chạm thì mở khay với đúng nhánh đó mở sẵn (nhánh cùng cấp đóng), chạm lần nữa thì đóng khay. Ô cha được tô khi trang đang xem nằm trong nhánh. Mục cha vẫn ở khay — con của nó chỉ vẽ ở đó.',
    },
    {
      name: 'mobileMenuOpen',
      type: 'model<boolean>',
      default: 'false',
      description:
        'Khay menu mobile đang mở. Khay chứa thẻ tài khoản, các mục không lên thanh đáy (kể cả nhóm `footer`) và menu tài khoản. Tự đóng khi bấm mục, chọn hành động, bấm lớp phủ hoặc nhấn Esc.',
    },
    {
      name: 'mobileUserMenu',
      type: "input<'bottom' | 'split'>",
      default: "'bottom'",
      description:
        "Chỗ đặt menu tài khoản trong khay mobile. `bottom`: trọn menu ở cuối khay. `split`: việc thường (Trang cá nhân, Đổi mật khẩu…) lên ĐẦU khay ngay dưới thẻ tài khoản; mục `danger` (Đăng xuất) thành nút chỉ icon đỏ bên phải thẻ tài khoản. Template `olAppNavUserMenu` nhận `part: 'all' | 'top' | 'bottom'` để tự chia — không vẽ mục danger ở `bottom`.",
    },
    {
      name: 'mobileMenuLabel',
      type: 'input<string>',
      default: "'Menu'",
      description: 'Chữ trên nút mở khay ở thanh đáy, cũng là tên trợ năng của khay.',
    },
    {
      name: 'ng-template olAppNavItem',
      type: 'AppNavItemContext',
      default: '—',
      description:
        'Ruột một mục: `let-item` · `collapsed` · `active` · `variant` (`rail` | `sheet` | `bar`). Dùng chung cho menu dọc, khay và thanh đáy. Vỏ `<a>`/`<button>`, tooltip và mục đang chọn vẫn do component giữ.',
    },
    {
      name: 'ng-template olAppNavLogo',
      type: 'AppNavLogoContext',
      default: '—',
      description: 'Thay logo: `let-collapsed`. Thắng cả `logoSrc` lẫn logo của kit.',
    },
    {
      name: 'ng-template olAppNavUser',
      type: 'AppNavUserContext',
      default: '—',
      description:
        'Ruột thẻ tài khoản: `let-user` · `collapsed` · `initials` · `variant` (`rail` ở đáy menu dọc, `sheet` ở đầu khay mobile).',
    },
    {
      name: 'ng-template olAppNavUserMenu',
      type: 'AppNavUserMenuContext',
      default: '—',
      description:
        'Ruột popup tài khoản (và phần tài khoản trong khay mobile): `let-user` · `actions` · `initials` · `select(action)` (phát `userAction` + đóng) · `close()`. Nhập `OL_APP_NAV_TEMPLATES` để dùng bốn directive.',
    },
    {
      name: 'bgColor',
      type: 'input<string>',
      default: "'bg-brand'",
      description: 'Class nền của thanh điều hướng trên desktop. Dùng token màu, ví dụ bg-dark.',
    },
  ];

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

  // 1. Default Sidebar Code (Figma #1149:82699 Type=With icon)
  readonly defaultSidebarCode = `<ol-sidebar [collapsed]="isSidebarCollapsed()">
  <!-- 1. Header: Logo Slot -->
  <div slot="header" class="flex items-center justify-between p-4 border-b border-default">
    @if (!isSidebarCollapsed()) {
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-md bg-brand text-white flex items-center justify-center font-bold text-sm shadow-xs">ÔL</div>
        <div>
          <span class="font-bold text-base text-heading leading-none block">Ôn Luyện</span>
          <span class="text-2xs text-body-subtle font-medium">Hệ Thống Luyện Thi AI</span>
        </div>
      </div>
    } @else {
      <div class="w-9 h-9 mx-auto rounded-md bg-brand text-white flex items-center justify-center font-bold text-sm shadow-xs">ÔL</div>
    }
    <button
      type="button"
      (click)="toggleCollapse()"
      class="p-1.5 text-body-subtle hover:text-heading hover:bg-neutral-tertiary rounded-lg cursor-pointer"
      [class.mx-auto]="isSidebarCollapsed()"
      [title]="isSidebarCollapsed() ? 'Mở rộng' : 'Thu gọn'"
    >
      <ol-icon [name]="isSidebarCollapsed() ? 'chevron-right' : 'chevron-left'" size="sm"></ol-icon>
    </button>
  </div>

  <!-- 2. Navigation Items (Figma Component Set #1149:82699) -->
  <ol-sidebar-group [title]="isSidebarCollapsed() ? '' : 'QUẢN LÝ HỆ THỐNG'">
    <ol-sidebar-item icon="chart-pie" [active]="true">Trang chủ</ol-sidebar-item>
    <ol-sidebar-item icon="file-text">Lớp học số</ol-sidebar-item>

    <!-- Accordion Submenu: Bài tập -->
    <ol-sidebar-submenu label="Bài tập" icon="shopping-bag" [isOpen]="true">
      <ol-sidebar-item [dot]="true">Học liệu số</ol-sidebar-item>
      <ol-sidebar-item [dot]="true">Kiểm tra đánh giá</ol-sidebar-item>
      <ol-sidebar-item [dot]="true">Báo cáo</ol-sidebar-item>
      <ol-sidebar-item [dot]="true">Lớp chủ nhiệm</ol-sidebar-item>
    </ol-sidebar-submenu>

    <ol-sidebar-item icon="inbox" [badge]="'4'" badgeColor="danger">Tin nhắn</ol-sidebar-item>
    <ol-sidebar-item icon="users-group">Học sinh</ol-sidebar-item>
    <ol-sidebar-item icon="headphones">Hỗ trợ trực tuyến</ol-sidebar-item>
  </ol-sidebar-group>

  <!-- 3. Footer: Action Buttons (bố cục tự dựng — Figma chưa vẽ node cho khối này) -->
  <div slot="footer" class="p-3 border-t border-default">
    <div class="flex items-center justify-center gap-2">
      <button type="button" class="p-2 text-body-subtle hover:text-heading hover:bg-neutral-tertiary rounded-md cursor-pointer" title="Cài đặt">
        <ol-icon name="cog" size="sm"></ol-icon>
      </button>
      <button type="button" class="p-2 text-body-subtle hover:text-heading hover:bg-neutral-tertiary rounded-md cursor-pointer" title="Ngôn ngữ">
        <ol-icon name="globe" size="sm"></ol-icon>
      </button>
      <button type="button" class="p-2 text-body-subtle hover:text-heading hover:bg-neutral-tertiary rounded-md cursor-pointer" title="Tuỳ chỉnh">
        <ol-icon name="cog" size="sm"></ol-icon>
      </button>
    </div>
  </div>
</ol-sidebar>`;

  readonly defaultSidebarTs = `import { Component, signal } from '@angular/core';
import { OlSidebar } from '@edmicro/olkit/sidebar';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-default-sidebar',
  standalone: true,
  imports: [
    OlSidebar,
    OlSidebarGroup,
    OlSidebarItem,
    OlSidebarSubmenu,
    OlIcon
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

  // 2. Double Sidebar Code (bố cục tự dựng — Figma chưa vẽ node Double sidebar)
  readonly doubleSidebarCode = `<!-- Double Sidebar Chuẩn Figma 3279:34616 -->
<div class="flex h-130 rounded-md border border-default overflow-hidden bg-neutral-primary shadow-sm">
  <!-- Left Thin Icon Rail (Width 64px) -->
  <div class="w-16 flex flex-col justify-between items-center py-4 border-r border-default bg-neutral-secondary/50 shrink-0">
    <div class="flex flex-col items-center gap-3 w-full">
      <div class="w-9 h-9 rounded-md bg-brand text-white flex items-center justify-center font-bold text-sm shadow-xs">ÔL</div>
      <div class="w-8 h-px bg-neutral-tertiary my-1"></div>

      <!-- Main Navigation Rail Icons -->
      <button type="button" class="p-2.5 rounded-md bg-brand-softer text-fg-brand cursor-pointer" title="Trang chủ">
        <ol-icon name="home" size="base"></ol-icon>
      </button>
      <button type="button" class="p-2.5 rounded-md text-body-subtle hover:text-heading hover:bg-neutral-tertiary cursor-pointer" title="Tài liệu">
        <ol-icon name="folder" size="base"></ol-icon>
      </button>
      <button type="button" class="p-2.5 rounded-md text-body-subtle hover:text-heading hover:bg-neutral-tertiary cursor-pointer" title="Giao dịch">
        <ol-icon name="calculator" size="base"></ol-icon>
      </button>
      <button type="button" class="p-2.5 rounded-md text-body-subtle hover:text-heading hover:bg-neutral-tertiary cursor-pointer" title="Bảng điểm">
        <ol-icon name="widget" size="base"></ol-icon>
      </button>
      <button type="button" class="p-2.5 rounded-md text-body-subtle hover:text-heading hover:bg-neutral-tertiary cursor-pointer" title="Tài khoản">
        <ol-icon name="user-circle" size="base"></ol-icon>
      </button>
      <button type="button" class="p-2.5 rounded-md text-body-subtle hover:text-heading hover:bg-neutral-tertiary cursor-pointer" title="Cửa hàng">
        <ol-icon name="store" size="base"></ol-icon>
      </button>
    </div>

    <!-- Bottom Action Rail Icons -->
    <div class="flex flex-col items-center gap-2">
      <button type="button" class="p-2 text-body-subtle hover:text-body" title="Sách giáo trình">
        <ol-icon name="book" size="sm"></ol-icon>
      </button>
      <button type="button" class="p-2 text-body-subtle hover:text-body" title="Cơ sở dữ liệu">
        <ol-icon name="database" size="sm"></ol-icon>
      </button>
      <button type="button" class="p-2 text-body-subtle hover:text-body" title="Trợ giúp">
        <ol-icon name="question-circle" size="sm"></ol-icon>
      </button>
    </div>
  </div>

  <!-- Right Expanded Content Sidebar (Width 288px) -->
  <div class="w-72 flex flex-col justify-between border-r border-default bg-neutral-primary shrink-0">
    <div class="p-4 space-y-4 overflow-y-auto">
      <div class="font-semibold text-base text-heading">Bảng điều khiển giáo viên</div>

      <!-- Search Box -->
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

      <!-- Navigation List Items -->
      <div class="space-y-1">
        <ol-sidebar-item icon="chart-pie" [active]="true">Trang chủ</ol-sidebar-item>
        <ol-sidebar-item icon="file-text">Lớp học số</ol-sidebar-item>
        <ol-sidebar-submenu label="Bài tập" icon="shopping-bag" [isOpen]="true">
          <ol-sidebar-item [dot]="true">Học liệu số</ol-sidebar-item>
          <ol-sidebar-item [dot]="true">Kiểm tra đánh giá</ol-sidebar-item>
          <ol-sidebar-item [dot]="true">Báo cáo</ol-sidebar-item>
          <ol-sidebar-item [dot]="true">Lớp chủ nhiệm</ol-sidebar-item>
        </ol-sidebar-submenu>
        <ol-sidebar-item icon="inbox" [badge]="'4'" badgeColor="danger">Tin nhắn</ol-sidebar-item>
        <ol-sidebar-item icon="users-group">Học sinh</ol-sidebar-item>
        <ol-sidebar-item icon="headphones">Hỗ trợ trực tuyến</ol-sidebar-item>
      </div>
    </div>

    <!-- Footer: User Select Header Card (Figma #1149:82744) -->
    <div class="p-3 border-t border-default flex items-center justify-between hover:bg-neutral-secondary/60 rounded-md cursor-pointer transition-colors m-2">
      <div class="flex items-center gap-2.5 min-w-0">
        <ol-avatar text="JM" size="sm"></ol-avatar>
        <div class="truncate">
          <div class="text-xs font-bold text-heading truncate">Joseph McFall</div>
          <div class="text-2xs text-body-subtle truncate">Giáo viên Toán</div>
        </div>
      </div>
      <ol-icon name="sort" size="xs" class="text-fg-disabled shrink-0"></ol-icon>
    </div>
  </div>
</div>`;

  readonly doubleSidebarTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-double-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    OlSidebarItem,
    OlSidebarSubmenu,
    OlAvatar,
    OlIcon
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
<div class="flex items-center gap-2.5 pb-4 border-b border-default">
  <div class="w-9 h-9 rounded-md bg-brand text-white flex items-center justify-center font-bold text-sm shadow-xs">ÔL</div>
  <div>
    <span class="font-bold text-base text-heading leading-none block">Ôn Luyện</span>
    <span class="text-2xs text-body-subtle font-medium">Hệ Thống Luyện Thi AI</span>
  </div>
</div>

<!-- 2. Header Type: Heading (Figma #1149:82738) -->
<div class="flex items-center gap-2 pb-4 border-b border-default">
  <ol-icon name="info-circle" size="base" class="text-body-subtle"></ol-icon>
  <span class="font-medium text-lg text-body">Tiêu đề ngăn kéo</span>
</div>

<!-- 3. Header Type: User Select (Figma #1149:82744) -->
<div class="flex items-center justify-between p-2.5 rounded-md border border-default hover:bg-neutral-secondary cursor-pointer">
  <div class="flex items-center gap-2.5">
    <ol-avatar text="JM" size="sm"></ol-avatar>
    <div>
      <div class="text-xs font-bold text-heading">Joseph McFall</div>
      <div class="text-2xs text-body-subtle">Giáo viên Toán</div>
    </div>
  </div>
  <ol-icon name="sort" size="xs" class="text-fg-disabled"></ol-icon>
</div>`;

  readonly sidebarHeadersTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-sidebar-headers',
  standalone: true,
  imports: [CommonModule, OlAvatar, OlIcon],
  templateUrl: './sidebar-headers.component.html'
})
export class SidebarHeadersComponent {}`;

  // 4. Navigation List Item States Code (Figma Component Set #1149:82699)
  readonly sidebarItemStatesCode = `<!-- 1. State=Initial (#1149:82700) -->
<ol-sidebar-item icon="check-circle">Trang chủ</ol-sidebar-item>

<!-- 2. State=Hover/Active (#1149:82701) -->
<ol-sidebar-item icon="check-circle" [active]="true">Bài tập</ol-sidebar-item>

<!-- 3. Type=With badge (#1149:82710) -->
<ol-sidebar-item icon="inbox" [badge]="'4'" badgeColor="danger">Tin nhắn</ol-sidebar-item>

<!-- 4. State=Title (#3197:18998) -->
<ol-sidebar-group title="QUẢN LÝ HỆ THỐNG">
  <ol-sidebar-item icon="users-group">Học sinh</ol-sidebar-item>
  <ol-sidebar-item icon="headphones">Hỗ trợ trực tuyến</ol-sidebar-item>
</ol-sidebar-group>`;

  readonly sidebarItemStatesTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlSidebarGroup, OlSidebarItem } from '@edmicro/olkit/sidebar';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { solar_database_linear, solar_sort_linear } from '@edmicro/olkit-icons/solar';
import { lucide_chart_bar, lucide_chevron_down, lucide_earth, lucide_headphones, lucide_info, lucide_search, lucide_settings, lucide_store } from '@edmicro/olkit-icons/lucide';
import { mynaui_users_group } from '@edmicro/olkit-icons/mynaui';

@Component({
  selector: 'app-sidebar-item-states',
  standalone: true,
  imports: [
    CommonModule,
    OlSidebarGroup,
    OlSidebarItem,
    OlIcon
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
        'Thu gọn còn collapsedWidth (hai chiều [(collapsed)]). Khi thu gọn, các con tự đổi theo qua DI: ol-sidebar-item thành icon căn giữa — nhãn chuyển sang sr-only (vẫn là tên trợ năng), tooltip title hiện nhãn, badge dời lên góc icon; ol-sidebar-submenu ẩn nút mở nhóm và hiện các mục con phẳng, bất kể isOpen. Vì vậy cứ truyền nhãn bình thường, đừng tự bỏ chữ khi thu gọn. Host mang class .collapsed và data-collapsed để CSS nơi dùng bám vào.',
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
    {
      name: 'showRail',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Hiện thanh kéo ở mép phải để thu gọn / mở rộng. Ẩn dưới md — màn hẹp thường thay thanh bên bằng ngăn kéo trượt. Không vẽ khi collapsible=false.',
    },
    {
      name: 'railPlacement',
      type: "input<'outside' | 'inside'>",
      default: "'outside'",
      description:
        'Vị trí thanh kéo (khi showRail bật). outside: nằm NGOÀI mép phải, sidebar tự chừa thêm 16px (4px hở · vạch 8px · 4px hở). inside: nằm sát TRONG mép, rộng 28px, không chừa khoảng trống — dùng khi layout ngoài không muốn thêm một cột trống cạnh sidebar; đổi lại nút đè lên 28px cuối vùng nội dung.',
    },
    {
      name: 'bodyPadding',
      type: "input<'default' | 'compact'>",
      default: "'default'",
      description:
        'Đệm vùng cuộn chứa các mục: default = px-3 py-4, compact = p-2. compact hợp với sidebar thu gọn 72px để icon có đủ chỗ ở giữa.',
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
      name: 'href',
      type: 'input<string | null>',
      default: 'null',
      description: 'Liên kết ngoài. Đặt href thì mục render thẻ <a> thường thay vì routerLink.',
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
      description:
        'Nội dung huy hiệu đếm bên phải (Figma Badge: 4). Không viền, cao 20px: số một chữ số thành hình tròn, từ hai chữ số giãn thành viên thuốc. Khi sidebar thu gọn, huy hiệu neo vào góc trên phải của icon.',
    },
    {
      name: 'badgeColor',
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

  readonly sidebarGroupApiProperties: DocApiProperty[] = [
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề nhóm hiển thị phía trên danh sách mục con.',
    },
  ];

  readonly sidebarSubmenuApiProperties: DocApiProperty[] = [
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn của menu con — dòng chữ bấm vào để mở/đóng.',
    },
    {
      name: 'icon',
      type: 'input<string | null>',
      default: 'null',
      description: 'Tên icon hiển thị bên trái nhãn.',
    },
    {
      name: 'badge',
      type: 'input<string | number | null>',
      default: 'null',
      description: 'Nội dung huy hiệu đếm bên phải nhãn.',
    },
    {
      name: 'badgeColor',
      type: 'input<BadgeTheme>',
      default: "'brand'",
      description: "Màu sắc huy hiệu: 'brand' | 'danger' | 'success' | 'warning' | 'neutral'.",
    },
    {
      name: 'isOpen',
      type: 'model<boolean>',
      default: 'false',
      description:
        'Trạng thái mở/đóng, hai chiều — dùng [(isOpen)] để điều khiển từ ngoài. Mở KHÔNG tô nền active (mũi tên xoay 90° đã báo nhóm đang mở). Khi sidebar thu gọn, giá trị này bị bỏ qua: mục con luôn hiện phẳng.',
    },
    {
      name: 'active',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Đánh dấu menu con đang chứa route hiện tại — cách DUY NHẤT để nút mở nhóm được tô nền active (brand-soft). Không có tác dụng với variant="header".',
    },
    {
      name: 'variant',
      type: "input<'default' | 'header'>",
      default: "'default'",
      description:
        'default: nút mở nhóm trông như một mục (icon, chữ 14px). header: nút mở nhóm thành tiêu đề mục — chữ hoa 12px, màu nhạt, không bao giờ tô nền active. Dùng khi nhóm luôn mở và chỉ để đặt tên cho các mục con.',
    },
  ];

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'collapsed', type: 'boolean', value: false, default: false },
    { name: 'collapsible', type: 'boolean', value: true, default: true },
    { name: 'bordered', type: 'boolean', value: true, default: true },
    { name: 'showRail', type: 'boolean', value: false, default: false },
    {
      name: 'railPlacement',
      type: 'select',
      options: ['outside', 'inside'],
      value: 'outside',
      default: 'outside',
      hint: 'Chỉ thấy khác khi bật showRail',
    },
    {
      name: 'bodyPadding',
      type: 'select',
      options: ['default', 'compact'],
      value: 'default',
      default: 'default',
      hint: 'compact = p-2',
    },
    { name: 'width', type: 'text', value: '260px', default: '260px' },
    { name: 'collapsedWidth', type: 'text', value: '72px', default: '72px' },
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
