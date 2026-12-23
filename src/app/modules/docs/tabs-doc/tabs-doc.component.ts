import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlTabs, OlTabItem } from '@edmicro/olkit/tabs';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  lucide_cog,
  lucide_file_text,
  lucide_headphones,
  lucide_info,
} from '@edmicro/olkit-icons/lucide';
import { solar_monitor_linear } from '@edmicro/olkit-icons/solar';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiMethod,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-tabs-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlTabs,
    OlTabItem,
    OlIcon,
    DocExampleComponent,
    DocVariantMatrixComponent,
    DocApiTableComponent,
    FigmaLinkComponent,

    OlAvatar,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './tabs-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      lucide_cog,
      lucide_file_text,
      lucide_headphones,
      lucide_info,
      solar_monitor_linear,
    }),
  ],
})
export class TabsDocComponent {
  // ── Sự kiện đổi tab + fullWidth + mobileDropdown ─────────────────
  readonly reportTab = signal<number>(0);
  readonly reportLoading = signal<boolean>(false);
  readonly reportContent = signal<string>('Điểm trung bình toàn trường: 7,8');
  readonly lastTabEvent = signal<string>('(chưa có)');
  private reportTimer?: ReturnType<typeof setTimeout>;

  private readonly REPORT_TEXT = [
    'Điểm trung bình toàn trường: 7,8',
    'Toán 7,4 · Ngữ văn 8,1 · Tiếng Anh 7,9',
    '12A1: 8,2 · 12A2: 7,6 · 11B1: 7,3',
  ];

  /**
   * Tải nội dung tab khi người dùng bấm, thay vì tải sẵn cả ba.
   *
   * `(tabChange)` mang cả `index`, `id` và `title` nên không phải tra ngược từ
   * chỉ số ra tên tab — chỗ hay sai khi thứ tự tab đổi.
   *
   * `clearTimeout` vì người dùng bấm nhanh qua nhiều tab: không huỷ thì nội
   * dung của tab bấm TRƯỚC về sau và ghi đè lên tab đang xem.
   */
  onReportTab(e: { index: number; id?: string; title: string }): void {
    this.lastTabEvent.set(`index ${e.index} · "${e.title}"`);
    clearTimeout(this.reportTimer);
    this.reportLoading.set(true);
    this.reportTimer = setTimeout(() => {
      this.reportContent.set(this.REPORT_TEXT[e.index] ?? '');
      this.reportLoading.set(false);
    }, 400);
  }

  readonly wiredTabsHtml = `<ol-tabs [(selectedIndex)]="tab" (tabChange)="onTabChange($event)">
  <ol-tab-item label="Tổng quan" />
  <ol-tab-item label="Theo môn" />
  <ol-tab-item label="Theo lớp" />
</ol-tabs>

<!-- Chia đều kín chiều ngang -->
<ol-tabs [fullWidth]="true"> … </ol-tabs>

<!-- Gập cả dải tab thành một ô chọn — cho màn hẹp có nhiều tab -->
<ol-tabs [mobileDropdown]="true"> … </ol-tabs>`;

  readonly wiredTabsTs = `// (tabChange) mang cả index, id và title — không phải tra ngược từ chỉ số
// ra tên tab, chỗ hay sai khi thứ tự tab đổi.
onTabChange(e: { index: number; id?: string; title: string }): void {
  clearTimeout(this.timer);   // bấm nhanh qua nhiều tab: huỷ lần tải trước
  this.loading.set(true);
  this.timer = setTimeout(async () => {
    this.content.set(await this.api.getReport(e.index));
    this.loading.set(false);
  }, 400);
}`;

  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'variant',
      type: 'select',
      options: [
        'default',
        'underline',
        'border-bottom',
        'pills',
        'button',
        'boxed',
        'button-group',
        'vertical',
        'vertical-pills',
        'vertical-list',
      ],
      value: 'default',
      default: 'default',
    },
    { name: 'size', type: 'select', options: ['sm', 'base', 'lg'], value: 'base', default: 'base' },
    { name: 'fullWidth', type: 'boolean', value: false, default: false },
    { name: 'mobile', type: 'boolean', value: false, default: false, hint: 'Bố cục thu gọn' },
    { name: 'activeTab', type: 'number', value: 0, default: 0, min: 0, max: 3 },
    { name: 'mobileDropdown', type: 'boolean', value: false, default: false },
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
  readonly pgTab = signal<number>(0);

  // Signals for interactive live demos
  readonly activeDefaultTab = signal<number>(1); // Cài đặt
  readonly activeBorderBottomTab = signal<number>(1);
  readonly activePillsTab = signal<number>(1);
  readonly activeButtonTab = signal<number>(0);
  readonly activeButtonGroupTab = signal<number>(0);
  readonly activeVerticalPillsTab = signal<number>(1);
  readonly activeVerticalListTab = signal<number>(0);
  readonly activeMobileDropdownTab = signal<number>(1);
  readonly activeMobileButtonTab = signal<number>(0);
  readonly activeMobileButtonGroupTab = signal<number>(0);

  // Bốn variant `TabsVariant` khai mà chưa có ví dụ nào — đo DOM trang /tabs:
  // 10 thẻ ol-tabs, không thẻ nào dùng boxed/vertical.
  readonly activeUnderlineTab = signal<number>(0);
  readonly activeBoxedTab = signal<number>(1);
  readonly activeVerticalTab = signal<number>(0);

  readonly remainingVariantsCode = `<ol-tabs variant="underline" [(selectedIndex)]="tab">
  <ol-tab-item label="Bài học" icon="book">…</ol-tab-item>
  <ol-tab-item label="Bài tập" icon="document-text">…</ol-tab-item>
</ol-tabs>

<!-- đổi variant sang boxed | vertical | underline, cấu trúc con giữ nguyên -->`;

  // 1. Default & Border Bottom Code & TS
  readonly defaultAndBorderBottomCode = `<!-- 1.1 Type = Default, Mobile = False (Figma #1149:80531) -->
<ol-tabs variant="default" [(selectedIndex)]="activeTab">
  <ol-tab-item label="Trang chủ" icon="home">
    <div class="py-4 text-sm text-body">Nội dung Trang chủ...</div>
  </ol-tab-item>
  <ol-tab-item label="Cài đặt" icon="cog">
    <div class="py-4 text-sm text-body">Nội dung Cài đặt hệ thống...</div>
  </ol-tab-item>
  <ol-tab-item label="Tài khoản" icon="user-circle">
    <div class="py-4 text-sm text-body">Nội dung Thông tin tài khoản...</div>
  </ol-tab-item>
  <ol-tab-item label="Tệp tải về" icon="download">
    <div class="py-4 text-sm text-body">Nội dung Quản lý tệp tải về...</div>
  </ol-tab-item>
  <ol-tab-item label="Hỗ trợ" icon="headphones">
    <div class="py-4 text-sm text-body">Nội dung Trung tâm hỗ trợ...</div>
  </ol-tab-item>
</ol-tabs>

<!-- 1.2 Type = Border bottom, Mobile = False (Figma #1149:80543) -->
<ol-tabs variant="border-bottom" [(selectedIndex)]="activeTab">
  <ol-tab-item label="Trang chủ" icon="home"></ol-tab-item>
  <ol-tab-item label="Cài đặt" icon="cog"></ol-tab-item>
  <ol-tab-item label="Tài khoản" icon="user-circle"></ol-tab-item>
  <ol-tab-item label="Tệp tải về" icon="download"></ol-tab-item>
  <ol-tab-item label="Hỗ trợ" icon="headphones"></ol-tab-item>
</ol-tabs>`;

  readonly defaultAndBorderBottomTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTabs } from '@edmicro/olkit/tabs';

@Component({
  selector: 'app-default-tabs-example',
  standalone: true,
  imports: [CommonModule, OlTabs, OlTabItem],
  templateUrl: './default-tabs-example.component.html'
})
export class DefaultTabsExampleComponent {
  readonly activeTab = signal<number>(1);
}`;

  // 2. Pills Tabs Code & TS
  readonly pillsTabsCode = `<!-- Type = Pills, Mobile = False (Figma #1149:80549) -->
<ol-tabs variant="pills" [(selectedIndex)]="activePillsTab">
  <ol-tab-item label="Trang chủ" icon="home">
    <div class="py-4 text-sm text-body">Nội dung Trang chủ...</div>
  </ol-tab-item>
  <ol-tab-item label="Cài đặt" icon="cog">
    <div class="py-4 text-sm text-body">Nội dung Cài đặt cấu hình...</div>
  </ol-tab-item>
  <ol-tab-item label="Tài khoản" icon="user-circle">
    <div class="py-4 text-sm text-body">Nội dung Thông tin tài khoản...</div>
  </ol-tab-item>
  <ol-tab-item label="Tệp tải về" icon="download">
    <div class="py-4 text-sm text-body">Nội dung Quản lý tài liệu...</div>
  </ol-tab-item>
  <ol-tab-item label="Hỗ trợ" icon="headphones">
    <div class="py-4 text-sm text-body">Nội dung Liên hệ trợ giúp...</div>
  </ol-tab-item>
</ol-tabs>`;

  readonly pillsTabsTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTabs } from '@edmicro/olkit/tabs';

@Component({
  selector: 'app-pills-tabs-example',
  standalone: true,
  imports: [CommonModule, OlTabs, OlTabItem],
  templateUrl: './pills-tabs-example.component.html'
})
export class PillsTabsExampleComponent {
  readonly activePillsTab = signal<number>(1);
}`;

  // 3. Button & Button Group Code & TS
  readonly buttonAndGroupTabsCode = `<!-- 3.1 Type = Button, Mobile = False (Figma #1149:80561) -->
<ol-tabs variant="button" [(selectedIndex)]="activeButtonTab">
  <ol-tab-item label="Trang chủ" icon="home">
    <div class="py-4 text-sm text-body">Bảng điều khiển chính...</div>
  </ol-tab-item>
  <ol-tab-item label="Cài đặt" icon="cog">
    <div class="py-4 text-sm text-body">Tùy biến hiển thị...</div>
  </ol-tab-item>
  <ol-tab-item label="Tài khoản" icon="user-circle">
    <div class="py-4 text-sm text-body">Hồ sơ cá nhân...</div>
  </ol-tab-item>
  <ol-tab-item label="Tệp tải về" icon="download">
    <div class="py-4 text-sm text-body">Danh sách tệp tài liệu...</div>
  </ol-tab-item>
  <ol-tab-item label="Hỗ trợ" icon="headphones">
    <div class="py-4 text-sm text-body">Tổng đài giải đáp...</div>
  </ol-tab-item>
</ol-tabs>

<!-- 3.2 Type = Button group, Mobile = False (Figma #1149:80578) -->
<ol-tabs variant="button-group" [(selectedIndex)]="activeButtonGroupTab">
  <ol-tab-item label="Trang chủ" icon="home"></ol-tab-item>
  <ol-tab-item label="Cài đặt" icon="cog"></ol-tab-item>
  <ol-tab-item label="Tài khoản" icon="user-circle"></ol-tab-item>
  <ol-tab-item label="Tệp tải về" icon="download"></ol-tab-item>
  <ol-tab-item label="Hỗ trợ" icon="headphones"></ol-tab-item>
</ol-tabs>`;

  readonly buttonAndGroupTabsTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTabs } from '@edmicro/olkit/tabs';

@Component({
  selector: 'app-button-tabs-example',
  standalone: true,
  imports: [CommonModule, OlTabs, OlTabItem],
  templateUrl: './button-tabs-example.component.html'
})
export class ButtonTabsExampleComponent {
  readonly activeButtonTab = signal<number>(0);
  readonly activeButtonGroupTab = signal<number>(0);
}`;

  // 4. Vertical Pills & Vertical with List Item Code & TS
  readonly verticalTabsCode = `<!-- 4.1 Type = Vertical pills, Mobile = False (160px width - Figma #1149:80555) -->
<ol-tabs variant="vertical-pills" [(selectedIndex)]="activeVerticalPillsTab">
  <ol-tab-item label="Trang chủ" icon="home">
    <div class="p-6 bg-neutral-primary rounded-lg border border-default">
      <h3 class="text-base font-semibold text-heading mb-2">Trang chủ</h3>
      <p class="text-sm text-body">Tổng quan hoạt động ôn luyện.</p>
    </div>
  </ol-tab-item>
  <ol-tab-item label="Cài đặt" icon="cog">
    <div class="p-6 bg-neutral-primary rounded-lg border border-default">
      <h3 class="text-base font-semibold text-heading mb-2">Cài đặt</h3>
      <p class="text-sm text-body">Cấu hình thông báo và tùy chọn tài khoản.</p>
    </div>
  </ol-tab-item>
  <ol-tab-item label="Tài khoản" icon="user-circle">
    <div class="p-6 bg-neutral-primary rounded-lg border border-default">
      <h3 class="text-base font-semibold text-heading mb-2">Tài khoản</h3>
      <p class="text-sm text-body">Hồ sơ cá nhân và thông tin lớp học.</p>
    </div>
  </ol-tab-item>
  <ol-tab-item label="Tệp tải về" icon="download"></ol-tab-item>
  <ol-tab-item label="Hỗ trợ" icon="headphones"></ol-tab-item>
</ol-tabs>

<!-- 4.2 Type = Vertical with list item, Mobile = False (240px card list - Figma #1149:80567) -->
<ol-tabs variant="vertical-list" [(selectedIndex)]="activeVerticalListTab">
  <ol-tab-item label="Mục 1" icon="check-circle">
    <div class="p-6 bg-neutral-primary rounded-lg border border-default">
      <h3 class="text-base font-semibold text-heading mb-2">Chi tiết Mục 1</h3>
      <p class="text-sm text-body">Nội dung chi tiết của phần học mục 1.</p>
    </div>
  </ol-tab-item>
  <ol-tab-item label="Mục 2" icon="check-circle"></ol-tab-item>
  <ol-tab-item label="Mục 3" icon="check-circle"></ol-tab-item>
  <ol-tab-item label="Mục 4" icon="check-circle"></ol-tab-item>
  <ol-tab-item label="Mục 5" icon="check-circle"></ol-tab-item>
</ol-tabs>`;

  readonly verticalTabsTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTabs } from '@edmicro/olkit/tabs';

@Component({
  selector: 'app-vertical-tabs-example',
  standalone: true,
  imports: [CommonModule, OlTabs, OlTabItem],
  templateUrl: './vertical-tabs-example.component.html'
})
export class VerticalTabsExampleComponent {
  readonly activeVerticalPillsTab = signal<number>(1);
  readonly activeVerticalListTab = signal<number>(0);
}`;

  // 5. Mobile Tabs Code & TS
  readonly mobileTabsCode = `<!-- 5.1 Mobile = True (Dropdown Select - Figma #1149:80537, #1149:80539, #1149:80541) -->
<div class="w-full max-w-sm">
  <ol-tabs variant="default" [mobile]="true" [(selectedIndex)]="activeMobileDropdownTab">
    <ol-tab-item label="Trang chủ" icon="home"></ol-tab-item>
    <ol-tab-item label="Cài đặt" icon="cog">
      <div class="py-3 text-sm text-body">Đang chọn: Cài đặt</div>
    </ol-tab-item>
    <ol-tab-item label="Tài khoản" icon="user-circle"></ol-tab-item>
    <ol-tab-item label="Tệp tải về" icon="download"></ol-tab-item>
    <ol-tab-item label="Hỗ trợ" icon="headphones"></ol-tab-item>
  </ol-tabs>
</div>

<!-- 5.2 Mobile = True (Vertical Stack Button - Figma #1149:80584) -->
<div class="w-full max-w-sm">
  <ol-tabs variant="button" [mobile]="true" [(selectedIndex)]="activeMobileButtonTab">
    <ol-tab-item label="Trang chủ" icon="home"></ol-tab-item>
    <ol-tab-item label="Cài đặt" icon="cog"></ol-tab-item>
    <ol-tab-item label="Tài khoản" icon="user-circle"></ol-tab-item>
    <ol-tab-item label="Tệp tải về" icon="download"></ol-tab-item>
    <ol-tab-item label="Hỗ trợ" icon="headphones"></ol-tab-item>
  </ol-tabs>
</div>

<!-- 5.3 Mobile = True (Vertical Stack Button group - Figma #1149:80590) -->
<div class="w-full max-w-sm">
  <ol-tabs variant="button-group" [mobile]="true" [(selectedIndex)]="activeMobileButtonGroupTab">
    <ol-tab-item label="Trang chủ" icon="home"></ol-tab-item>
    <ol-tab-item label="Cài đặt" icon="cog"></ol-tab-item>
    <ol-tab-item label="Tài khoản" icon="user-circle"></ol-tab-item>
    <ol-tab-item label="Tệp tải về" icon="download"></ol-tab-item>
    <ol-tab-item label="Hỗ trợ" icon="headphones"></ol-tab-item>
  </ol-tabs>
</div>`;

  readonly mobileTabsTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTabs } from '@edmicro/olkit/tabs';

@Component({
  selector: 'app-mobile-tabs-example',
  standalone: true,
  imports: [CommonModule, OlTabs, OlTabItem],
  templateUrl: './mobile-tabs-example.component.html'
})
export class MobileTabsExampleComponent {
  readonly activeMobileDropdownTab = signal<number>(1);
  readonly activeMobileButtonTab = signal<number>(0);
  readonly activeMobileButtonGroupTab = signal<number>(0);
}`;

  // 6. Nav Item Component Set Code & TS (Figma #1149:80596)
  readonly navItemStatesCode = `<!-- Component Set: Nav item (Figma #1149:80596) -->
<!-- 16 Biến thể gồm 4 Type (Default, Pill, Border bottom, User select) × 4 State (Initial, Hover/Active, Focus, Disabled) -->

<!-- Type = User select Live Integration -->
<ol-tabs variant="vertical-list" [(selectedIndex)]="activeUserSelectTab">
  <ol-tab-item
    label="cô Nguyễn Thị Lan"
    helper="giaovien@onluyen.vn"
    avatar="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces"
  >
    <div class="p-4 bg-neutral-secondary rounded-md">
      <p class="text-sm text-body">Đang chọn: <strong>cô Nguyễn Thị Lan</strong> (Tổ trưởng Toán 12)</p>
    </div>
  </ol-tab-item>

  <ol-tab-item
    label="thầy Trần Văn Hùng"
    helper="hungtv@onluyen.vn"
    avatar="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces"
  >
    <div class="p-4 bg-neutral-secondary rounded-md">
      <p class="text-sm text-body">Đang chọn: <strong>thầy Trần Văn Hùng</strong> (Tổ phó Vật lý 12)</p>
    </div>
  </ol-tab-item>

  <ol-tab-item
    label="cô Lê Thu Hà"
    helper="halt@onluyen.vn"
    avatar="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces"
    [disabled]="true"
  >
    <div class="p-4 bg-neutral-secondary rounded-md">
      <p class="text-sm text-body-subtle">Tài khoản tạm thời vắng mặt</p>
    </div>
  </ol-tab-item>
</ol-tabs>`;

  readonly navItemStatesTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTabs } from '@edmicro/olkit/tabs';
import { solar_monitor_linear } from '@edmicro/olkit-icons/solar';
import { lucide_cog, lucide_file_text, lucide_headphones, lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-nav-item-states-example',
  standalone: true,
  imports: [CommonModule, OlTabs, OlTabItem],
  templateUrl: './nav-item-states-example.component.html'
})
export class NavItemStatesExampleComponent {
  readonly activeUserSelectTab = signal<number>(0);
}`;

  // API Reference definitions
  readonly tabsProperties: DocApiProperty[] = [
    {
      name: 'variant',
      type: "'default' | 'underline' | 'border-bottom' | 'pills' | 'button' | 'boxed' | 'button-group' | 'segmented' | 'vertical' | 'vertical-pills' | 'vertical-list'",
      default: "'default'",
      description:
        'Biến thể kiểu thanh tab theo Figma (Default, Border bottom, Pills, Button, Button group, Vertical pills, Vertical with list item).',
    },
    {
      name: 'mobile',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Thuộc tính Mobile (False · True) theo Figma: Tự động chuyển sang Dropdown Select hoặc Xếp dọc khối nút bấm.',
    },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg'",
      default: "'base'",
      description: 'Kích thước padding, font-size của nút tab.',
    },
    {
      name: 'selectedIndex',
      type: 'model<number>',
      default: '0',
      description: 'Index tab được kích hoạt (hỗ trợ two-way binding [(selectedIndex)]).',
    },
    {
      name: 'fullWidth',
      type: 'input<boolean>',
      default: 'false',
      description: 'Kéo giãn các nút tab chia đều toàn bộ chiều rộng.',
    },
    {
      name: 'mobileDropdown',
      type: 'input<boolean>',
      default: 'false',
      description: 'Tương thích ngược: Kích hoạt Dropdown select trên thiết bị di động.',
    },
    {
      name: 'activeTab',
      type: 'number | string',
      default: '0',
      description:
        'Bí danh hai chiều của selectedIndex, nhận thêm tabId dạng chuỗi. Giữ để tương thích ngược.',
    },
  ];

  readonly tabsEvents: DocApiEvent[] = [
    {
      name: 'selectedIndexChange',
      type: 'output<number>',
      description: 'Bắn ra index tab mới khi người dùng click chọn tab.',
    },
    {
      name: 'tabChange',
      type: 'output<{ index: number; id?: string; title: string }>',
      description: 'Sự kiện chứa dữ liệu chi tiết của tab được chọn.',
    },
  ];

  readonly tabsMethods: DocApiMethod[] = [
    {
      name: 'selectTab(index)',
      parameters: 'index: number',
      returnType: 'void',
      description: 'Chuyển đổi trực tiếp tới tab theo index chỉ định.',
    },
    {
      name: 'nextTab()',
      parameters: '()',
      returnType: 'void',
      description: 'Chuyển sang tab kế tiếp.',
    },
    {
      name: 'prevTab()',
      parameters: '()',
      returnType: 'void',
      description: 'Chuyển lùi về tab trước đó.',
    },
  ];

  readonly itemProperties: DocApiProperty[] = [
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn tiêu đề của tab (prop Text trong Figma).',
    },
    {
      name: 'icon',
      type: 'input<string | null>',
      default: 'null',
      description: 'Tên biểu tượng (Lucide icon) đặt trước tiêu đề.',
    },
    {
      name: 'badge',
      type: 'input<string | number | null>',
      default: 'null',
      description: 'Huy hiệu số đếm gắn kèm.',
    },
    {
      name: 'helper',
      type: 'input<string>',
      default: "''",
      description: 'Dòng thông tin phụ (dùng cho Type = User select trong Figma).',
    },
    {
      name: 'avatar',
      type: 'input<string | null>',
      default: 'null',
      description: 'Đường dẫn ảnh đại diện (dùng cho Type = User select trong Figma).',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vô hiệu hóa click và làm mờ tab (State = Disabled trong Figma).',
    },
    {
      name: 'tabId',
      type: 'string',
      default: 'tự sinh',
      description:
        'Id duy nhất của tab, dùng để trỏ activeTab. Bỏ trống thì component tự sinh dạng ol-tab-1, ol-tab-2…',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Nhãn chữ trên đầu tab.',
    },
    {
      name: 'subtitle',
      type: 'string',
      default: "''",
      description: 'Dòng phụ nhỏ dưới nhãn, dùng cho tab hai dòng.',
    },
    {
      name: 'badgeColor',
      type: "'brand' | 'danger' | 'success' | 'warning' | 'neutral'",
      default: "'brand'",
      description: 'Màu huy hiệu đếm hiển thị bên phải nhãn tab.',
    },
  ];

  // ── Ma trận 16 biến thể mục tab (Figma) ───────────────────────────────────

  readonly navItemTypes = ['Default', 'Pill', 'Border bottom', 'User select'];
  readonly navItemStates = ['Initial', 'Hover / Active', 'Focus', 'Disabled'];

  /**
   * Class của từng ô trong ma trận, tra theo `type|state`.
   *
   * `ol-tab-item` KHÔNG có input `state` — bốn trạng thái là hiệu ứng CSS của
   * `ol-tabs` chứ không phải một trục API. Nên ma trận này dựng hình bằng class
   * thay vì đặt component vào ô: truyền một thuộc tính `state` mà component
   * không khai thì Angular coi là thuộc tính HTML thường, không báo lỗi gì, mà
   * docs thì sai.
   *
   * (Chú thích cố ý KHÔNG viết mẫu thẻ đầy đủ: `check:api` quét cả chú thích,
   * một mẫu thẻ minh hoạ cũng bị tính là lượt truyền thuộc tính thật.)
   *
   * Bản trước viết 16 ô bằng tay, 210 dòng, dùng màu thô (`text-body`,
   * `bg-brand`, ``…). Bảng này dùng token semantic.
   */
  private readonly navItemCellClasses: Record<string, string> = {
    'Default|Initial': 'inline-flex items-center gap-1.5 text-sm font-medium text-body',
    'Default|Hover / Active': 'inline-flex items-center gap-1.5 text-sm font-medium text-fg-brand',
    'Default|Focus':
      'inline-flex items-center gap-1.5 rounded-xs border-2 border-brand bg-brand-softer px-2 py-1 text-sm font-medium text-body',
    'Default|Disabled':
      'inline-flex items-center gap-1.5 text-sm font-medium text-body-subtle opacity-50',

    'Pill|Initial':
      'inline-flex items-center gap-1.5 rounded-md px-4 py-2.5 text-sm font-medium text-body',
    'Pill|Hover / Active':
      'inline-flex items-center gap-1.5 rounded-md bg-brand px-4 py-2.5 text-sm font-medium text-white shadow-xs',
    'Pill|Focus':
      'inline-flex items-center gap-1.5 rounded-full border-2 border-brand bg-brand-softer px-3.5 py-2 text-sm font-medium text-body',
    'Pill|Disabled':
      'inline-flex items-center gap-1.5 rounded-md px-4 py-2.5 text-sm font-medium text-body-subtle opacity-50',

    'Border bottom|Initial': 'inline-flex items-center gap-1.5 pb-4 text-sm font-medium text-body',
    'Border bottom|Hover / Active':
      'inline-flex items-center gap-1.5 border-b-2 border-brand pb-3 text-sm font-medium text-fg-brand',
    'Border bottom|Focus':
      'inline-flex items-center gap-1.5 border-b-2 border-brand pb-3 text-sm font-medium text-body',
    'Border bottom|Disabled':
      'inline-flex items-center gap-1.5 pb-4 text-sm font-medium text-body-subtle opacity-50',

    'User select|Initial': 'inline-flex items-center gap-2 rounded-md p-2',
    'User select|Hover / Active':
      'inline-flex items-center gap-2 rounded-md bg-neutral-secondary-medium p-2',
    'User select|Focus':
      'inline-flex items-center gap-2 rounded-md border-2 border-brand bg-brand-softer p-1.5',
    'User select|Disabled': 'inline-flex items-center gap-2 rounded-md p-2 opacity-50',
  };

  navItemCell(type: string, state: string): string {
    return this.navItemCellClasses[`${type}|${state}`] ?? '';
  }
}
