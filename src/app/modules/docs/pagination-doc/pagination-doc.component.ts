import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlPagination, type PaginationType } from '@edmicro/olkit/pagination';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { solar_monitor_linear } from '@edmicro/olkit-icons/solar';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-pagination-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlPagination,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './pagination-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info, solar_monitor_linear })],
})
export class PaginationDocComponent {
  // ── Phân trang nối bảng dữ liệu ──────────────────────────────────
  /** 47 bản ghi — số LẺ để trang cuối không đầy, lộ lỗi tính trang. */
  readonly allStudents = Array.from({ length: 47 }, (_, i) => ({
    id: i + 1,
    name: `Học sinh ${String(i + 1).padStart(2, '0')}`,
    score: 5 + ((i * 7) % 51) / 10,
  }));

  readonly wiredPage = signal<number>(1);
  readonly wiredSize = signal<number>(10);
  readonly lastPageEvent = signal<number>(1);

  /**
   * Hai thanh minh hoạ cờ giữ trang RIÊNG.
   *
   * Dùng chung `wiredPage` thì thanh khởi tạo sau ghi đè giá trị của thanh
   * trước — đo được: nút "3" sáng sẵn từ lúc tải trang trong khi bảng vẫn hiện
   * dòng 1, và bấm gì cũng không đổi.
   */
  readonly sizeChangerPage = signal<number>(1);
  readonly jumperPage = signal<number>(1);

  /**
   * Lát dữ liệu của trang hiện tại.
   *
   * `pageIndex` đếm từ **1**, không phải 0 — trừ một trước khi nhân. Quên chỗ
   * này thì trang 1 hiện bản ghi 11-20 và không ai thấy mười bản ghi đầu.
   */
  readonly pagedStudents = computed(() => {
    const start = (this.wiredPage() - 1) * this.wiredSize();
    return this.allStudents.slice(start, start + this.wiredSize());
  });

  readonly wiredHtml = `<table>
  @for (hs of pagedStudents(); track hs.id) {
    <tr><td>{{ hs.id }}</td><td>{{ hs.name }}</td><td>{{ hs.score }}</td></tr>
  }
</table>

<ol-pagination
  [total]="allStudents.length"
  [(pageIndex)]="page"
  [(pageSize)]="size"
  [showInfo]="true"
  (pageChange)="page.set($event)"
/>

<!-- showInfo / showQuickJumper LOẠI TRỪ nhau; withDropdown cộng thêm vào kiểu nào cũng được. -->
<ol-pagination [total]="47" [(pageIndex)]="page" [(pageSize)]="size" [showInfo]="true" [withDropdown]="true" />
<ol-pagination [total]="47" [(pageIndex)]="page" [showQuickJumper]="true" />`;

  readonly wiredTs = `readonly page = signal(1);
readonly size = signal(10);

// \`pageIndex\` đếm từ 1, không phải 0 — trừ một trước khi nhân.
// Quên chỗ này thì trang 1 hiện bản ghi 11-20.
readonly pagedStudents = computed(() => {
  const start = (this.page() - 1) * this.size();
  return this.allStudents.slice(start, start + this.size());
});`;

  /**
   * Chỉ đưa `type` vào playground. `variant` là **bí danh dự phòng**:
   * `effectiveType()` lấy `type` trước, chỉ rơi về `variant` khi `type` là
   * `'default'`; thêm hai giá trị riêng `grouped`→`default` và
   * `separated`→`text-buttons`. Bày cả hai sẽ thành hai nút bấm tranh nhau.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'type',
      type: 'select',
      options: [
        'default',
        'arrows',
        'dropdown-buttons',
        'text-buttons',
        'two-buttons',
        'buttons-helper',
        'with-dropdown',
        'with-input',
        'simple-input',
      ],
      value: 'default',
      default: 'default',
    },
    { name: 'total', type: 'number', value: 100, default: 100, min: 0, max: 1000 },
    { name: 'pageSize', type: 'number', value: 10, default: 10, min: 1, max: 100 },
    { name: 'showText', type: 'boolean', value: true, default: true },
    { name: 'showInfo', type: 'boolean', value: false, default: false },
    { name: 'withDropdown', type: 'boolean', value: false, default: false },
    { name: 'showSizeChanger', type: 'boolean', value: false, default: false },
    { name: 'currentPage', type: 'number', value: 1, default: 1, min: 1, max: 20 },
    { name: 'showQuickJumper', type: 'boolean', value: false, default: false },
    {
      name: 'variant',
      type: 'select',
      options: ['grouped', 'separated'],
      value: 'grouped',
      default: 'grouped',
    },
    { name: 'text', type: 'text', value: '', default: '' },
    { name: 'paginationUnit', type: 'text', value: '', default: '' },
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

  readonly matrixTypes = [
    'default',
    'arrows',
    'dropdown-buttons',
    'text-buttons',
    'two-buttons',
    'buttons-helper',
    'with-dropdown',
    'with-input',
    'simple-input',
  ];

  readonly typeHints: Record<string, string> = {
    default: 'Dãy số trang đầy đủ',
    arrows: 'Chỉ hai mũi tên trước/sau',
    'dropdown-buttons': 'Nút kèm menu chọn trang',
    'text-buttons': 'Nút chữ Trước/Sau',
    'two-buttons': 'Đúng hai nút, không có số',
    'buttons-helper': 'Hai nút kèm dòng chú thích',
    'with-dropdown': 'Bí danh: text-buttons + withDropdown',
    'with-input': 'Ô nhập số trang',
    'simple-input': 'Ô nhập gọn, không có dãy số',
  };

  // Signals for each individual interactive demo
  readonly page1 = signal<number>(3);
  readonly page2 = signal<number>(1);
  readonly page3 = signal<number>(3);
  readonly page4 = signal<number>(3);
  readonly page5 = signal<number>(1);
  readonly page6 = signal<number>(1);
  readonly page7 = signal<number>(3);
  readonly page7Size = signal<number>(10);
  /** Ví dụ 7: cùng cờ withDropdown trên bốn type khác nhau. */
  readonly withDropdownTypes: PaginationType[] = ['default', 'arrows', 'two-buttons', 'with-input'];
  readonly page8 = signal<number>(3);
  readonly page9 = signal<number>(20);

  // 1. Type = Default
  readonly typeDefaultCode = `<!-- Type = Default (Figma #1149:81851) -->
<ol-pagination
  type="default"
  [total]="100"
  [pageSize]="10"
  [(pageIndex)]="pageIndex"
/>`;

  readonly typeDefaultTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlPagination } from '@edmicro/olkit/pagination';

@Component({
  selector: 'app-default-pagination-example',
  standalone: true,
  imports: [CommonModule, OlPagination],
  templateUrl: './default-pagination-example.component.html'
})
export class DefaultPaginationExampleComponent {
  readonly pageIndex = signal<number>(3);
}`;

  // 2. Type = Arrows
  readonly typeArrowsCode = `<!-- Type = Arrows (Figma #1149:81864) -->
<ol-pagination
  type="arrows"
  [total]="990"
  [pageSize]="10"
  [(pageIndex)]="pageIndex"
/>`;

  readonly typeArrowsTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlPagination } from '@edmicro/olkit/pagination';

@Component({
  selector: 'app-arrows-pagination-example',
  standalone: true,
  imports: [CommonModule, OlPagination],
  templateUrl: './arrows-pagination-example.component.html'
})
export class ArrowsPaginationExampleComponent {
  readonly pageIndex = signal<number>(1);
}`;

  // 3. Type = Dropdown & buttons
  readonly typeDropdownButtonsCode = `<!-- Type = Dropdown & buttons (Figma #1149:81868) -->
<ol-pagination
  type="dropdown-buttons"
  [total]="990"
  [pageSize]="10"
  [(pageIndex)]="pageIndex"
/>`;

  readonly typeDropdownButtonsTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlPagination } from '@edmicro/olkit/pagination';

@Component({
  selector: 'app-dropdown-buttons-example',
  standalone: true,
  imports: [CommonModule, OlPagination],
  templateUrl: './dropdown-buttons-example.component.html'
})
export class DropdownButtonsExampleComponent {
  readonly pageIndex = signal<number>(3);
}`;

  // 4. Type = Text buttons
  readonly typeTextButtonsCode = `<!-- Type = Text buttons (Figma #1149:81874) -->
<ol-pagination
  type="text-buttons"
  [total]="990"
  [pageSize]="10"
  [(pageIndex)]="pageIndex"
/>`;

  readonly typeTextButtonsTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlPagination } from '@edmicro/olkit/pagination';

@Component({
  selector: 'app-text-buttons-example',
  standalone: true,
  imports: [CommonModule, OlPagination],
  templateUrl: './text-buttons-example.component.html'
})
export class TextButtonsExampleComponent {
  readonly pageIndex = signal<number>(3);
}`;

  // 5. Type = Two buttons
  readonly typeTwoButtonsCode = `<!-- Type = Two buttons (Figma #1149:81887) -->
<ol-pagination
  type="two-buttons"
  [total]="100"
  [pageSize]="10"
  [(pageIndex)]="pageIndex"
/>`;

  readonly typeTwoButtonsTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlPagination } from '@edmicro/olkit/pagination';

@Component({
  selector: 'app-two-buttons-example',
  standalone: true,
  imports: [CommonModule, OlPagination],
  templateUrl: './two-buttons-example.component.html'
})
export class TwoButtonsExampleComponent {
  readonly pageIndex = signal<number>(1);
}`;

  // 6. Type = Buttons & helper text
  readonly typeButtonsHelperCode = `<!-- Type = Buttons & helper text (Figma #1149:81890) -->
<ol-pagination
  type="buttons-helper"
  [total]="100"
  [pageSize]="10"
  [(pageIndex)]="pageIndex"
  [showText]="true"
/>`;

  readonly typeButtonsHelperTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlPagination } from '@edmicro/olkit/pagination';

@Component({
  selector: 'app-buttons-helper-example',
  standalone: true,
  imports: [CommonModule, OlPagination],
  templateUrl: './buttons-helper-example.component.html'
})
export class ButtonsHelperExampleComponent {
  readonly pageIndex = signal<number>(1);
}`;

  // 7. Type = With dropdown
  readonly typeWithDropdownCode = `<!-- withDropdown: ô chọn cỡ trang, gắn vào type nào cũng được -->
<ol-pagination type="default" [withDropdown]="true" [total]="990" [(pageSize)]="pageSize" [(pageIndex)]="pageIndex" />
<ol-pagination type="arrows" [withDropdown]="true" [total]="990" [(pageSize)]="pageSize" [(pageIndex)]="pageIndex" />
<ol-pagination type="two-buttons" [withDropdown]="true" [total]="990" [(pageSize)]="pageSize" [(pageIndex)]="pageIndex" />
<ol-pagination
  type="with-input"
  [withDropdown]="true"
  [total]="990"
  [pageSizeOptions]="[10, 20, 50, 100]"
  [(pageSize)]="pageSize"
  [(pageIndex)]="pageIndex"
/>

<!-- Tương thích ngược: type="with-dropdown" ≡ type="text-buttons" + [withDropdown]="true" -->
<ol-pagination type="with-dropdown" [total]="990" [(pageIndex)]="pageIndex" />`;

  readonly typeWithDropdownTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlPagination } from '@edmicro/olkit/pagination';

@Component({
  selector: 'app-with-dropdown-example',
  standalone: true,
  imports: [CommonModule, OlPagination],
  templateUrl: './with-dropdown-example.component.html'
})
export class WithDropdownExampleComponent {
  readonly pageIndex = signal<number>(3);
  readonly pageSize = signal<number>(10);
}`;

  // 8. Type = With input
  readonly typeWithInputCode = `<!-- Type = With input (Figma #1149:81910) -->
<ol-pagination
  type="with-input"
  [total]="990"
  [pageSize]="10"
  [(pageIndex)]="pageIndex"
/>`;

  readonly typeWithInputTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlPagination } from '@edmicro/olkit/pagination';

@Component({
  selector: 'app-with-input-example',
  standalone: true,
  imports: [CommonModule, OlPagination],
  templateUrl: './with-input-example.component.html'
})
export class WithInputExampleComponent {
  readonly pageIndex = signal<number>(3);
}`;

  // 9. Type = Simple with input
  readonly typeSimpleInputCode = `<!-- Type = Simple with input (Figma #1149:81928) -->
<ol-pagination
  type="simple-input"
  [total]="990"
  [pageSize]="10"
  [(pageIndex)]="pageIndex"
/>`;

  readonly typeSimpleInputTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlPagination } from '@edmicro/olkit/pagination';
import { solar_monitor_linear } from '@edmicro/olkit-icons/solar';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-simple-input-example',
  standalone: true,
  imports: [CommonModule, OlPagination],
  templateUrl: './simple-input-example.component.html'
})
export class SimpleInputExampleComponent {
  readonly pageIndex = signal<number>(20);
}`;

  // API Reference definitions
  readonly paginationApiProperties: DocApiProperty[] = [
    {
      name: 'type',
      type: "'default' | 'arrows' | 'dropdown-buttons' | 'text-buttons' | 'two-buttons' | 'buttons-helper' | 'with-dropdown' | 'with-input' | 'simple-input'",
      default: "'default'",
      description: '9 Biến thể kiểu phân trang theo chuẩn Figma Ôn Luyện Design System.',
    },
    {
      name: 'appearance',
      type: "'outline' | 'ghost'",
      default: "'outline'",
      description:
        'ghost = nút rời không viền, trang đang xem nền xám. Chỉ áp cho type default, arrows và ô chọn cỡ trang.',
    },
    {
      name: 'total',
      type: 'input<number>',
      default: '100',
      description: 'Tổng số lượng bản ghi trong toàn bộ danh sách dữ liệu.',
    },
    {
      name: 'pageSize',
      type: 'model<number>',
      default: '10',
      description: 'Số lượng bản ghi trên một trang (hỗ trợ two-way binding [(pageSize)]).',
    },
    {
      name: 'pageIndex',
      type: 'model<number>',
      default: '1',
      description: 'Chỉ số trang hiện tại (1-indexed, hỗ trợ two-way binding [(pageIndex)]).',
    },
    {
      name: 'pageSizeOptions',
      type: 'input<number[]>',
      default: '[10, 20, 50, 100]',
      description: 'Danh sách các tùy chọn số lượng bản ghi mỗi trang trong dropdown.',
    },
    {
      name: 'showText',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật/tắt dòng văn bản mô tả (Hiển thị từ 1 đến 10 trong 100 dữ liệu).',
    },
    {
      name: 'variant',
      type: 'input<PaginationVariant>',
      default: "'default'",
      description:
        'Bí danh của `type`, thêm hai giá trị `grouped` và `separated`. Dùng `type` cho trường hợp thường.',
    },
    {
      name: 'currentPage',
      type: 'model<number>',
      default: '1',
      description:
        'Bí danh hai chiều của `pageIndex`. Đặt một trong hai là đủ — component đồng bộ cả hai khi người dùng chuyển trang.',
    },
    {
      name: 'totalPages',
      type: 'input<number | null>',
      default: 'null',
      description:
        'Ép số trang thay vì tính từ `total / pageSize`. Trần 5000 để không dựng quá nhiều nút.',
    },
    {
      name: 'text',
      type: 'input<string>',
      default: "''",
      description: 'Thay dòng văn bản mặc định "Hiển thị từ … đến …" bằng chữ tự đặt.',
    },
    {
      name: 'showInfo',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiện ô thông tin "của N trang" bên cạnh nhóm nút.',
    },
    {
      name: 'withDropdown',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Thêm ô chọn số dòng mỗi trang vào BẤT KỲ type nào. Danh sách lấy từ `pageSizeOptions`; đổi thì cập nhật `pageSize`, về trang 1 và phát `(pageChange)`.',
    },
    {
      name: 'showSizeChanger',
      type: 'input<boolean>',
      default: 'false',
      description:
        '@deprecated — dùng `withDropdown`. Bí danh: bật là thêm ô chọn cỡ trang; không đặt `type` thì chọn bố cục text-buttons như trước.',
    },
    {
      name: 'showQuickJumper',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiện ô nhập để nhảy thẳng tới một trang bất kỳ.',
    },
    {
      name: 'paginationUnit',
      type: 'input<string>',
      default: "''",
      description:
        'Đơn vị đứng sau tổng số trong dòng mô tả (showText), ví dụ "học sinh" → "Hiển thị 1 - 10 trong 100 học sinh".',
    },
    {
      name: '--ol-pagination-size (CSS var)',
      type: 'CSS custom property',
      default: '2.25rem (36px)',
      description:
        'Kích thước nút phân trang. Theme data-theme="tieu-hoc" tự đặt 44px cho vùng chạm lớn.',
    },
    {
      name: '--ol-pagination-active-bg / --ol-pagination-active-color (CSS var)',
      type: 'CSS custom property',
      default: 'var(--bg-brand) / #ffffff',
      description:
        'Nền & màu chữ của nút trang hiện tại (aria-current="page"). Theme tieu-hoc đặt #ffc022 / #182c58 để đạt tương phản cao.',
    },
  ];

  readonly paginationEvents: DocApiEvent[] = [
    {
      name: 'pageChange',
      type: 'output<number>',
      description: 'Sự kiện bắn ra số trang mới khi người dùng chuyển trang.',
    },
  ];
}
