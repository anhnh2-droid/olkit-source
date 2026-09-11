import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { BreadcrumbComponent, BreadcrumbItemComponent, IconComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-breadcrumb-doc',
  standalone: true,
  imports: [
    CommonModule,
    BreadcrumbComponent,
    BreadcrumbItemComponent,
    IconComponent,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
  ],
  templateUrl: './breadcrumb-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbDocComponent {
  // 1. Default & Background Code & TS
  readonly defaultAndBackgroundCode = `<!-- 1.1 Type = Default (Figma #1148:31318) -->
<ol-breadcrumb variant="default">
  <ol-breadcrumb-item href="/" icon="home">Trang chủ</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/exercises">Bài tập</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/students">Học sinh</ol-breadcrumb-item>
  <ol-breadcrumb-item [current]="true">Tất cả học sinh</ol-breadcrumb-item>
</ol-breadcrumb>

<!-- 1.2 Type = Background (Figma #1148:31343) -->
<ol-breadcrumb variant="background">
  <ol-breadcrumb-item href="/" icon="home">Trang chủ</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/exercises">Bài tập</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/students">Học sinh</ol-breadcrumb-item>
  <ol-breadcrumb-item [current]="true">Tất cả học sinh</ol-breadcrumb-item>
</ol-breadcrumb>`;

  readonly defaultAndBackgroundTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BreadcrumbComponent, BreadcrumbItemComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-default-breadcrumb-example',
  standalone: true,
  imports: [CommonModule, BreadcrumbComponent, BreadcrumbItemComponent],
  templateUrl: './default-breadcrumb-example.component.html'
})
export class DefaultBreadcrumbExampleComponent {}`;

  // 2. With Dropdown Code & TS
  readonly withDropdownCode = `<!-- Type = With dropdown (Figma #1148:31323) -->
<ol-breadcrumb>
  <ol-breadcrumb-item href="/" icon="home">Trang chủ</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/settings">Cài đặt</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/database">Cơ sở dữ liệu</ol-breadcrumb-item>
  <li class="inline-flex items-center">
    <button
      type="button"
      class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-700 dark:text-gray-200 shadow-2xs hover:bg-gray-100 dark:hover:bg-gray-700"
    >
      <ol-icon name="database" size="xs" />
      <span>Ôn Luyện</span>
      <ol-icon name="chevron-down" size="xs" />
    </button>
  </li>
</ol-breadcrumb>`;

  readonly withDropdownTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BreadcrumbComponent, BreadcrumbItemComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-breadcrumb-dropdown-example',
  standalone: true,
  imports: [CommonModule, BreadcrumbComponent, BreadcrumbItemComponent, IconComponent],
  templateUrl: './breadcrumb-dropdown-example.component.html'
})
export class BreadcrumbDropdownExampleComponent {}`;

  // 3. With Group Buttons Code & TS
  readonly withGroupButtonsCode = `<!-- Type = With group buttons (Figma #1148:31334) -->
<div class="flex items-center gap-3">
  <!-- Điều hướng nút nhóm Trước / Sau -->
  <div class="inline-flex rounded-xl shadow-2xs border border-gray-200 dark:border-slate-700 overflow-hidden divide-x divide-gray-200 dark:divide-slate-700">
    <button type="button" class="px-2.5 py-1.5 bg-gray-50 dark:bg-slate-800 text-gray-600 hover:bg-gray-100 dark:text-gray-300">
      <ol-icon name="chevron-left" size="xs" />
    </button>
    <button type="button" class="px-2.5 py-1.5 bg-gray-50 dark:bg-slate-800 text-gray-600 hover:bg-gray-100 dark:text-gray-300">
      <ol-icon name="chevron-right" size="xs" />
    </button>
  </div>

  <ol-breadcrumb>
    <ol-breadcrumb-item href="/" icon="home">Trang chủ</ol-breadcrumb-item>
    <ol-breadcrumb-item href="/settings">Cài đặt</ol-breadcrumb-item>
    <ol-breadcrumb-item [current]="true">Cài đặt tài khoản</ol-breadcrumb-item>
  </ol-breadcrumb>
</div>`;

  readonly withGroupButtonsTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BreadcrumbComponent, BreadcrumbItemComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-breadcrumb-group-buttons-example',
  standalone: true,
  imports: [CommonModule, BreadcrumbComponent, BreadcrumbItemComponent, IconComponent],
  templateUrl: './breadcrumb-group-buttons-example.component.html'
})
export class BreadcrumbGroupButtonsExampleComponent {}`;

  // 4. Only Buttons Code & TS
  readonly onlyButtonsCode = `<!-- Type = Only buttons (Figma #1148:31339) -->
<ol-breadcrumb>
  <li class="inline-flex items-center gap-1.5">
    <button
      type="button"
      class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
    >
      <ol-icon name="git-branch" size="xs" />
      <span>onluyen.vn</span>
      <ol-icon name="chevron-down" size="xs" />
    </button>
    <ol-icon name="chevron-right" size="xs" class="text-gray-400" />
  </li>

  <li class="inline-flex items-center">
    <button
      type="button"
      class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-900 dark:text-white shadow-2xs hover:bg-gray-100 dark:hover:bg-gray-700"
    >
      <ol-icon name="database" size="xs" />
      <span>Danh mục</span>
      <ol-icon name="chevron-down" size="xs" />
    </button>
  </li>
</ol-breadcrumb>`;

  readonly onlyButtonsTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BreadcrumbComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-breadcrumb-only-buttons-example',
  standalone: true,
  imports: [CommonModule, BreadcrumbComponent, IconComponent],
  templateUrl: './breadcrumb-only-buttons-example.component.html'
})
export class BreadcrumbOnlyButtonsExampleComponent {}`;

  // 5. With Badge Code & TS
  readonly withBadgeCode = `<!-- Type = With badge (Figma #1148:31328) -->
<ol-breadcrumb>
  <ol-breadcrumb-item href="/onluyen">onluyen.vn</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/dev">phát triển</ol-breadcrumb-item>
  <ol-breadcrumb-item [current]="true">Vấn đề #312</ol-breadcrumb-item>

  <li class="inline-flex items-center gap-2 ml-1">
    <span class="inline-flex items-center px-1.5 py-0.5 rounded-md bg-brand-50 border border-brand-200 text-brand-900 text-xs font-medium dark:bg-brand-950 dark:border-brand-800 dark:text-brand-300">
      tài liệu
    </span>

    <button
      type="button"
      class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-700 dark:text-gray-200 shadow-2xs hover:bg-gray-100"
    >
      <ol-icon name="git-branch" size="xs" />
      <span>Sửa lỗi #6597</span>
      <ol-icon name="chevron-down" size="xs" />
    </button>
  </li>
</ol-breadcrumb>`;

  readonly withBadgeTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BreadcrumbComponent, BreadcrumbItemComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-breadcrumb-with-badge-example',
  standalone: true,
  imports: [CommonModule, BreadcrumbComponent, BreadcrumbItemComponent, IconComponent],
  templateUrl: './breadcrumb-with-badge-example.component.html'
})
export class BreadcrumbWithBadgeExampleComponent {}`;

  // API Reference definitions
  readonly breadcrumbApiProperties: DocApiProperty[] = [
    {
      name: 'variant',
      type: "'default' | 'background' | 'with-dropdown' | 'with-group-buttons' | 'only-buttons' | 'with-badge'",
      default: "'default'",
      description:
        'Biến thể giao diện theo quy chuẩn Figma (Default, Background, With dropdown, With group buttons, Only buttons, With badge).',
    },
    {
      name: 'separator',
      type: "'chevron' | 'slash' | 'arrow' | 'dot'",
      default: "'chevron'",
      description: 'Ký hiệu phân cách giữa các cấp (mặc định mũi tên angle-right).',
    },
    {
      name: 'contained',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bọc trong khung màu xám nhạt (tương đương variant="background").',
    },
  ];

  readonly breadcrumbItemApiProperties: DocApiProperty[] = [
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề văn bản hiển thị (prop Text trong Figma).',
    },
    {
      name: 'icon',
      type: 'input<string | null>',
      default: 'null',
      description: 'Tên biểu tượng (như icon "home" trang chủ).',
    },
    {
      name: 'routerLink',
      type: 'input<string | any[] | null>',
      default: 'null',
      description: 'Đường dẫn router Angular để điều hướng trang.',
    },
    {
      name: 'href',
      type: 'input<string | null>',
      default: 'null',
      description: 'Đường dẫn liên kết URL HTML tiêu chuẩn.',
    },
    {
      name: 'current',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Đánh dấu cấp trang hiện tại (tự động gắn aria-current="page" và tắt dấu phân cách).',
    },
    {
      name: 'status',
      type: "'initial' | 'hover' | 'active'",
      default: "'initial'",
      description: 'Trạng thái hiển thị theo Figma (Initial, Hover, Active).',
    },
    {
      name: 'showSeparator',
      type: 'input<boolean>',
      default: 'true',
      description: 'Bật/tắt biểu tượng phân cách theo sau mục tab.',
    },
  ];
}
