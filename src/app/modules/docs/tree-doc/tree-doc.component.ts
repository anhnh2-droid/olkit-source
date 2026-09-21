import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocKhiNaoDungComponent } from '../../../common/doc-khi-nao-dung/doc-khi-nao-dung.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlTree, OlTreeNode, OlIcon, OlSkeleton } from '@edmicro/olkit';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-tree-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlTree,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocKhiNaoDungComponent,
    OlSkeleton,
  ],
  templateUrl: './tree-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeDocComponent {
  /**
   * `toggleIcon` là trục CHỌN KIỂU mũi tên (`'chevron' | 'plus-minus'`), KHÔNG
   * phải tên icon — truyền tên registry vào sẽ lỗi build TS2322.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'selectionMode',
      type: 'select',
      options: ['single', 'multiple'],
      value: 'single',
      default: 'single',
      hint: 'Chỉ thấy khác biệt khi bật checkable',
    },
    {
      name: 'toggleIcon',
      type: 'select',
      options: ['chevron', 'plus-minus'],
      value: 'chevron',
      default: 'chevron',
    },
    { name: 'checkable', type: 'boolean', value: false, default: false },
    { name: 'bordered', type: 'boolean', value: false, default: false },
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

  readonly matrixSelection = ['single', 'multiple'];
  readonly matrixToggleIcons = ['chevron', 'plus-minus'];

  readonly selectionHints: Record<string, string> = {
    single: 'Chọn một nút mỗi lần',
    multiple: 'Chọn nhiều nút cùng lúc',
  };

  // 1. Dữ liệu chuẩn Figma Specs #5007:22406 (Cây đơn vị kiến thức - Toán 12)
  readonly mathCurriculum = signal<OlTreeNode[]>([
    {
      id: 'c1',
      label: 'Chương 1. Ứng dụng đạo hàm',
      expanded: true,
      children: [
        {
          id: 'c1-1',
          label: 'Bài 1. Tính đơn điệu của hàm số',
          expanded: true,
          children: [
            { id: 'c1-1-1', label: 'Xét tính đơn điệu bằng đạo hàm' },
            { id: 'c1-1-2', label: 'Tìm khoảng đồng biến, nghịch biến', selected: true },
            { id: 'c1-1-3', label: 'Ứng dụng vào bài toán tham số' },
          ],
        },
        { id: 'c1-2', label: 'Bài 2. Cực trị của hàm số', expanded: false },
        { id: 'c1-3', label: 'Bài 3. Giá trị lớn nhất, nhỏ nhất', expanded: false },
        { id: 'c1-4', label: 'Bài 4. Tiệm cận (chưa có câu hỏi)', disabled: true },
      ],
    },
    {
      id: 'c2',
      label: 'Chương 2. Hàm số mũ và lôgarit',
      expanded: false,
      children: [
        { id: 'c2-1', label: 'Bài 1. Lũy thừa và Hàm số lũy thừa' },
        { id: 'c2-2', label: 'Bài 2. Lôgarit và Hàm số lôgarit' },
      ],
    },
    {
      id: 'c3',
      label: 'Chương 3. Nguyên hàm — Tích phân',
      expanded: false,
      children: [
        { id: 'c3-1', label: 'Bài 1. Nguyên hàm và Bảng nguyên hàm cơ bản' },
        { id: 'c3-2', label: 'Bài 2. Tích phân và Ứng dụng tính diện tích' },
      ],
    },
  ]);

  // Dữ liệu cho demo Plus / Minus icon
  readonly plusMinusTree = signal<OlTreeNode[]>([
    {
      id: 'pm-1',
      label: 'Chương 1. Khảo sát hàm số (Dạng Plus/Minus)',
      expanded: true,
      children: [
        { id: 'pm-1-1', label: 'Bài 1. Tính đơn điệu của hàm số' },
        { id: 'pm-1-2', label: 'Bài 2. Cực trị của hàm số' },
      ],
    },
    {
      id: 'pm-2',
      label: 'Chương 2. Hình học không gian Oxyz',
      expanded: false,
      children: [
        { id: 'pm-2-1', label: 'Bài 1. Hệ tọa độ trong không gian' },
        { id: 'pm-2-2', label: 'Bài 2. Phương trình mặt phẳng' },
      ],
    },
  ]);

  // Dữ liệu cho demo Checkbox
  readonly checkableTree = signal<OlTreeNode[]>([
    {
      id: 'chk-1',
      label: 'Toán học 12 — Học kỳ I (Chọn để giao bài)',
      expanded: true,
      children: [
        { id: 'chk-1-1', label: 'Chuyên đề 1: Đạo hàm & Khảo sát hàm số', selected: true },
        { id: 'chk-1-2', label: 'Chuyên đề 2: Khối đa diện & Thể tích', selected: false },
        { id: 'chk-1-3', label: 'Chuyên đề 3: Mặt nón, Mặt trụ, Mặt cầu', selected: false },
      ],
    },
  ]);

  // Dữ liệu cho demo Bordered & Disabled
  readonly borderedTree = signal<OlTreeNode[]>([
    {
      id: 'b-1',
      label: 'Ngân hàng đề thi THPT Quốc Gia (Có khung viền)',
      expanded: true,
      children: [
        { id: 'b-1-1', label: 'Đề thi chính thức năm 2025 (50 câu)' },
        { id: 'b-1-2', label: 'Đề thi tham khảo năm 2026 (Bộ GD&ĐT)', selected: true },
        { id: 'b-1-3', label: 'Đề dự phòng (Đang khóa)', disabled: true },
      ],
    },
  ]);

  readonly lastSelectedNode = signal<string>('Tìm khoảng đồng biến, nghịch biến (ID: c1-1-2)');

  onNodeSelect(node: OlTreeNode): void {
    if (node.selected === false) {
      this.lastSelectedNode.set(`Đã bỏ chọn: ${node.label} (ID: ${node.id})`);
    } else {
      this.lastSelectedNode.set(`${node.label} (ID: ${node.id})`);
    }
  }

  // Code snippets
  readonly basicTreeHtml = `<div class="space-y-3">
  <div class="max-w-md bg-neutral-primary rounded-lg border border-default p-4 shadow-sm">
    <ol-tree
      [nodes]="mathCurriculum()"
      [toggleIcon]="'chevron'"
      (nodeSelect)="onNodeSelect($event)"
    ></ol-tree>
  </div>
  <div class="text-xs text-fg-brand font-medium">
    Node đang chọn: {{ lastSelectedNode() }}
  </div>
</div>`;

  readonly basicTreeTs = `import { Component, signal } from '@angular/core';
import { OlTree, OlTreeNode } from '@edmicro/olkit';

@Component({
  selector: 'app-tree-example',
  standalone: true,
  imports: [OlTree],
  templateUrl: './tree-example.component.html',
})
export class TreeExampleComponent {
  readonly mathCurriculum = signal<OlTreeNode[]>([
    {
      id: 'c1',
      label: 'Chương 1. Ứng dụng đạo hàm',
      expanded: true,
      children: [
        {
          id: 'c1-1',
          label: 'Bài 1. Tính đơn điệu của hàm số',
          expanded: true,
          children: [
            { id: 'c1-1-1', label: 'Xét tính đơn điệu bằng đạo hàm' },
            { id: 'c1-1-2', label: 'Tìm khoảng đồng biến, nghịch biến', selected: true },
            { id: 'c1-1-3', label: 'Ứng dụng vào bài toán tham số' },
          ],
        },
        { id: 'c1-2', label: 'Bài 2. Cực trị của hàm số', expanded: false },
        { id: 'c1-3', label: 'Bài 3. Giá trị lớn nhất, nhỏ nhất', expanded: false },
        { id: 'c1-4', label: 'Bài 4. Tiệm cận (chưa có câu hỏi)', disabled: true },
      ],
    },
  ]);

  readonly lastSelectedNode = signal<string>('Tìm khoảng đồng biến, nghịch biến');

  onNodeSelect(node: OlTreeNode): void {
    this.lastSelectedNode.set(node.label);
  }
}`;

  readonly plusMinusTreeHtml = `<div class="max-w-md bg-neutral-primary rounded-lg border border-default p-4 shadow-sm">
  <ol-tree
    [nodes]="plusMinusTree()"
    [toggleIcon]="'plus-minus'"
    (nodeSelect)="onNodeSelect($event)"
  ></ol-tree>
</div>`;

  readonly plusMinusTreeTs = `import { Component, signal } from '@angular/core';
import { OlTree, OlTreeNode } from '@edmicro/olkit';

@Component({
  selector: 'app-tree-plus-minus-demo',
  standalone: true,
  imports: [OlTree],
  templateUrl: './tree-plus-minus-demo.component.html',
})
export class TreePlusMinusDemoComponent {
  readonly plusMinusTree = signal<OlTreeNode[]>([
    {
      id: 'pm-1',
      label: 'Chương 1. Khảo sát hàm số (Dạng Plus/Minus)',
      expanded: true,
      children: [
        { id: 'pm-1-1', label: 'Bài 1. Tính đơn điệu của hàm số' },
        { id: 'pm-1-2', label: 'Bài 2. Cực trị của hàm số' },
      ],
    },
    {
      id: 'pm-2',
      label: 'Chương 2. Hình học không gian Oxyz',
      expanded: false,
      children: [
        { id: 'pm-2-1', label: 'Bài 1. Hệ tọa độ trong không gian' },
        { id: 'pm-2-2', label: 'Bài 2. Phương trình mặt phẳng' },
      ],
    },
  ]);

  onNodeSelect(node: OlTreeNode): void {
    console.log('Selected node:', node);
  }
}`;

  readonly checkableTreeHtml = `<div class="max-w-md bg-neutral-primary rounded-lg border border-default p-4 shadow-sm">
  <ol-tree
    [nodes]="checkableTree()"
    [checkable]="true"
    (nodeSelect)="onNodeSelect($event)"
  ></ol-tree>
</div>`;

  readonly checkableTreeTs = `import { Component, signal } from '@angular/core';
import { OlTree, OlTreeNode } from '@edmicro/olkit';

@Component({
  selector: 'app-tree-checkable-demo',
  standalone: true,
  imports: [OlTree],
  templateUrl: './tree-checkable-demo.component.html',
})
export class TreeCheckableDemoComponent {
  readonly checkableTree = signal<OlTreeNode[]>([
    {
      id: 'chk-1',
      label: 'Toán học 12 — Học kỳ I (Chọn để giao bài)',
      expanded: true,
      children: [
        { id: 'chk-1-1', label: 'Chuyên đề 1: Đạo hàm & Khảo sát hàm số', selected: true },
        { id: 'chk-1-2', label: 'Chuyên đề 2: Khối đa diện & Thể tích', selected: false },
        { id: 'chk-1-3', label: 'Chuyên đề 3: Mặt nón, Mặt trụ, Mặt cầu', selected: false },
      ],
    },
  ]);

  onNodeSelect(node: OlTreeNode): void {
    console.log('Checked node:', node);
  }
}`;

  readonly borderedTreeHtml = `<div class="max-w-md">
  <ol-tree
    [nodes]="borderedTree()"
    [bordered]="true"
    (nodeSelect)="onNodeSelect($event)"
  ></ol-tree>
</div>`;

  readonly borderedTreeTs = `import { Component, signal } from '@angular/core';
import { OlTree, OlTreeNode } from '@edmicro/olkit';

@Component({
  selector: 'app-tree-bordered-demo',
  standalone: true,
  imports: [OlTree],
  templateUrl: './tree-bordered-demo.component.html',
})
export class TreeBorderedDemoComponent {
  readonly borderedTree = signal<OlTreeNode[]>([
    {
      id: 'b-1',
      label: 'Ngân hàng đề thi THPT Quốc Gia (Có khung viền)',
      expanded: true,
      children: [
        { id: 'b-1-1', label: 'Đề thi chính thức năm 2025 (50 câu)' },
        { id: 'b-1-2', label: 'Đề thi tham khảo năm 2026 (Bộ GD&ĐT)', selected: true },
        { id: 'b-1-3', label: 'Đề dự phòng (Đang khóa)', disabled: true },
      ],
    },
  ]);

  onNodeSelect(node: OlTreeNode): void {
    console.log('Selected node:', node);
  }
}`;

  readonly emptyStateHtml = `<!-- Trạng thái RỖNG -->
<div class="flex flex-col items-center justify-center p-10 text-center bg-neutral-primary rounded-lg border border-default">
  <div class="w-14 h-14 mb-3 rounded-full bg-neutral-tertiary flex items-center justify-center">
    <ol-icon name="inbox" size="lg" class="text-fg-disabled" />
  </div>
  <h3 class="text-base font-bold text-heading mb-1">Chưa có cây mục lục</h3>
  <p class="text-xs text-body-subtle">
    Học liệu hoặc cây chương trình môn học sẽ xuất hiện ở đây khi được tạo mới.
  </p>
</div>

<!-- Trạng thái ĐANG TẢI -->
<!-- Khung chờ: dùng thẻ ol-skeleton, KHÔNG dựng div + animate-pulse.
     Component có sẵn role="status" + aria-busy nên trình đọc màn hình biết
     nội dung đang tải; khối div thô thì im lặng. -->
<div class="space-y-3 p-4 bg-neutral-primary rounded-md border border-default">
  <ol-skeleton type="text" width="66%" height="1rem" />
  <div class="ml-6"><ol-skeleton type="text" width="50%" height="1rem" /></div>
  <div class="ml-12"><ol-skeleton type="text" width="75%" height="1rem" /></div>
  <div class="ml-12"><ol-skeleton type="text" width="50%" height="1rem" /></div>
</div>`;

  // `skeletonHtml` đã GỘP vào `emptyStateHtml`: demo dựng CẢ HAI trạng thái
  // (rỗng + đang tải) nhưng `doc-example` nhận đúng MỘT `htmlCode`, nên
  // tách hai chuỗi thì nửa "đang tải" không bao giờ hiện cho người đọc.

  readonly treeNodeApiProperties: DocApiProperty[] = [
    {
      name: 'node',
      type: 'OlTreeNode',
      default: 'bắt buộc',
      description:
        'Dữ liệu của nút: id, label, icon, count, badge, children, expanded, selected, disabled.',
    },
    {
      name: 'level',
      type: 'number',
      default: '0',
      description:
        'Độ sâu của nút, quyết định khoảng thụt vào bên trái. ol-tree tự truyền khi dựng cây.',
    },
    {
      name: 'checkable',
      type: 'boolean',
      default: 'false',
      description: 'Hiện ô đánh dấu trước nhãn nút.',
    },
    {
      name: 'selectionMode',
      type: "'single' | 'multiple'",
      default: "'single'",
      description: 'Cho chọn một nút hay nhiều nút cùng lúc.',
    },
    {
      name: 'toggleIcon',
      type: "'chevron' | 'plus-minus'",
      default: "'chevron'",
      description: 'Kiểu icon mở/đóng nhánh con.',
    },
    {
      name: 'nodeClick',
      type: 'output<OlTreeNode>',
      description: 'Phát nút vừa được bấm.',
    },
    {
      name: 'nodeCheck',
      type: 'output<{ node: OlTreeNode; checked: boolean }>',
      description: 'Phát nút và trạng thái đánh dấu mới khi người dùng tích ô.',
    },
    {
      name: 'toggleExpand',
      type: 'output<OlTreeNode>',
      description: 'Phát nút vừa được mở hoặc đóng nhánh con.',
    },
  ];

  readonly treeApiProperties: DocApiProperty[] = [
    {
      name: 'nodes',
      type: 'model<OlTreeNode[]>',
      default: '[]',
      description: 'Mảng dữ liệu phân cấp của cây thư mục.',
    },
    {
      name: 'selectionMode',
      type: 'input<"single" | "multiple">',
      default: '"single"',
      description:
        'Chế độ chọn node: "single" (chỉ chọn 1 node tại một thời điểm) hoặc "multiple" (chọn nhiều node).',
    },
    {
      name: 'toggleIcon',
      type: 'input<"chevron" | "plus-minus">',
      default: '"chevron"',
      description: 'Kiểu biểu tượng đóng/mở nhánh cây (Chevron hoặc Plus/Minus).',
    },
    {
      name: 'checkable',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật ô checkbox để chọn nhiều node trên cây.',
    },
    {
      name: 'bordered',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị viền bao quanh toàn bộ khung cây.',
    },
    {
      name: 'nodeSelect',
      type: 'output<OlTreeNode>',
      default: '-',
      description: 'Sự kiện phát ra khi người dùng nhấp vào một node trên cây.',
    },
    {
      name: 'nodeCheck',
      type: 'output<{ node: OlTreeNode; checked: boolean }>',
      default: '-',
      description: 'Sự kiện phát ra khi người dùng đánh dấu chọn ô checkbox của node.',
    },
    {
      name: 'nodeTemplate',
      type: '@ContentChild TemplateRef',
      default: '—',
      description:
        'Template tuỳ biến cho nội dung mỗi hàng, khai bằng <ng-template #nodeTemplate let-node>.',
    },
  ];
}
