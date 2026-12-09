import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { OlTree, type OlTreeNode } from '@edmicro/olkit/tree';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_delete, lucide_info } from '@edmicro/olkit-icons/lucide';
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
    DocWhenToUseComponent,
    OlSkeleton,
    OlButton,
    OlBadge,
  ],
  templateUrl: './tree-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_delete, lucide_info })],
})
export class TreeDocComponent {
  // ── Sự kiện tick ô chọn ──────────────────────────────────────────
  readonly checkableNodes: OlTreeNode[] = [
    {
      id: 'dai-so',
      label: 'Đại số',
      expanded: true,
      children: [
        { id: 'ham-so', label: 'Hàm số và đồ thị' },
        { id: 'logarit', label: 'Mũ và logarit' },
      ],
    },
    {
      id: 'hinh-hoc',
      label: 'Hình học',
      expanded: true,
      children: [
        { id: 'toa-do', label: 'Toạ độ không gian' },
        { id: 'the-tich', label: 'Thể tích khối đa diện' },
      ],
    },
  ];

  readonly checkedNames = signal<string[]>([]);

  /**
   * Cộng dồn danh sách đã tick.
   *
   * Sự kiện mang CẢ node lẫn `checked`, nên không phải tra ngược từ id ra tên.
   * Bỏ tick thì lọc ra khỏi danh sách — dùng `label` làm khoá ở đây cho gọn,
   * mã thật nên dùng `id` vì hai node có thể trùng tên.
   */
  onNodeCheck(e: { node: OlTreeNode; checked: boolean }): void {
    this.checkedNames.update((ds) =>
      e.checked ? [...new Set([...ds, e.node.label])] : ds.filter((x) => x !== e.node.label),
    );
  }

  readonly checkTreeHtml = `<ol-tree [nodes]="nodes" [checkable]="true" (nodeCheck)="onNodeCheck($event)" />`;

  readonly checkTreeTs = `// Sự kiện mang CẢ node lẫn checked — không phải tra ngược từ id ra tên.
// Mã thật nên dùng \`node.id\` làm khoá vì hai node có thể trùng label.
onNodeCheck(e: { node: OlTreeNode; checked: boolean }): void {
  this.daChon.update((ds) =>
    e.checked ? [...new Set([...ds, e.node.id])] : ds.filter((x) => x !== e.node.id),
  );
}`;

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

  /**
   * Cây cho ví dụ 6 và 7. Ba cấp là CỐ Ý: `#actionsTemplate` phải hiện ở mọi
   * cấp, cây một cấp không cho thấy điều đó.
   */
  // ── 8. Cập nhật dữ liệu — đo bằng nút bấm ────────────────────────
  /**
   * Cây cho khối "cập nhật dữ liệu". Tách riêng khỏi `teacherTree` vì khối này
   * THAY cả mảng liên tục, không nên đụng vào dữ liệu các khối khác đang dùng.
   */
  readonly liveTree = signal<OlTreeNode[]>([
    {
      id: 'lop-10',
      label: 'Lớp 10',
      icon: 'folder',
      expanded: true,
      children: [
        { id: 'l10-dai-so', label: 'Đại số', icon: 'document-text' },
        { id: 'l10-hinh-hoc', label: 'Hình học', icon: 'document-text' },
        { id: 'l10-thong-ke', label: 'Thống kê', icon: 'document-text' },
      ],
    },
    {
      id: 'lop-11',
      label: 'Lớp 11',
      icon: 'folder',
      expanded: true,
      children: [
        { id: 'l11-luong-giac', label: 'Lượng giác', icon: 'document-text' },
        { id: 'l11-to-hop', label: 'Tổ hợp — Xác suất', icon: 'document-text' },
      ],
    },
  ]);

  readonly reloadCount = signal(0);

  /**
   * Tải lại TOÀN BỘ: mảng mới, object mới, id GIỮ NGUYÊN.
   *
   * Đây là cách nơi dùng hay làm nhất (gọi API rồi `set` kết quả), và là ca
   * từng làm `effect` focus chạy lại ở mọi nút. Giữ nguyên id là điều kiện để
   * `track node.id` không dựng lại DOM.
   */
  reloadAll(): void {
    const round = this.reloadCount() + 1;
    this.reloadCount.set(round);
    this.liveTree.set([
      {
        id: 'lop-10',
        label: 'Lớp 10',
        icon: 'folder',
        expanded: true,
        children: [
          { id: 'l10-dai-so', label: `Đại số (lần ${round})`, icon: 'document-text' },
          { id: 'l10-hinh-hoc', label: 'Hình học', icon: 'document-text' },
          { id: 'l10-thong-ke', label: 'Thống kê', icon: 'document-text' },
        ],
      },
      {
        id: 'lop-11',
        label: 'Lớp 11',
        icon: 'folder',
        expanded: true,
        children: [
          { id: 'l11-luong-giac', label: 'Lượng giác', icon: 'document-text' },
          { id: 'l11-to-hop', label: 'Tổ hợp — Xác suất', icon: 'document-text' },
        ],
      },
    ]);
  }

  /** Đổi nhãn MỘT nút, giữ nguyên mọi object khác — cách tốn ít việc nhất. */
  renameOne(): void {
    const round = this.reloadCount() + 1;
    this.reloadCount.set(round);
    this.liveTree.update((ds) =>
      ds.map((d) =>
        d.id !== 'lop-11'
          ? d
          : {
              ...d,
              children: d.children!.map((c) =>
                c.id !== 'l11-to-hop' ? c : { ...c, label: `Tổ hợp — Xác suất (lần ${round})` },
              ),
            },
      ),
    );
  }

  readonly liveUpdateHtml = `<!-- Tải lại toàn bộ: mảng mới, object mới, id GIỮ NGUYÊN -->
<ol-tree [(nodes)]="liveTree" />

<ol-button (btnClick)="reloadAll()">Tải lại toàn bộ</ol-button>
<ol-button (btnClick)="renameOne()">Đổi một nhãn</ol-button>`;

  readonly liveUpdateTs = `reloadAll(): void {
  // Gọi API rồi set kết quả — id giữ nguyên là điều kiện để track không
  // dựng lại DOM.
  this.liveTree.set(ketQuaTuMayChu);
}

renameOne(): void {
  // Chỉ thay object của đúng nút cần đổi.
  this.liveTree.update((ds) =>
    ds.map((d) => (d.id !== 'lop-11' ? d : { ...d, children: suaCon(d.children) })),
  );
}`;

  readonly teacherTree = signal<OlTreeNode[]>([
    {
      id: 't-1',
      label: 'Giải tích 12',
      icon: 'folder',
      expanded: true,
      children: [
        {
          id: 't-1-1',
          label: 'Chương 1 — Khảo sát hàm số',
          expanded: true,
          children: [
            { id: 't-1-1-1', label: 'Bài 1 — Tính đơn điệu', count: 24 },
            { id: 't-1-1-2', label: 'Bài 2 — Cực trị của hàm số', count: 18 },
          ],
        },
        { id: 't-1-2', label: 'Chương 2 — Hàm số mũ và logarit', count: 31 },
      ],
    },
  ]);

  /** Ví dụ 6: mỗi mục kèm người phụ trách và số câu hỏi. */
  readonly ownerTree = signal<OlTreeNode[]>([
    {
      id: 'o-1',
      label: 'Ngân hàng câu hỏi Toán 12',
      expanded: true,
      data: { owner: 'Cô Nguyễn Thu Hà', updated: 'Sửa 2 giờ trước' },
      children: [
        {
          id: 'o-1-1',
          label: 'Đại số',
          expanded: true,
          data: { owner: 'Thầy Trần Văn Nam', updated: 'Sửa hôm qua' },
          children: [
            {
              id: 'o-1-1-1',
              label: 'Phương trình mũ',
              data: { owner: 'Thầy Trần Văn Nam', updated: 'Sửa 3 ngày trước' },
            },
          ],
        },
      ],
    },
  ]);

  readonly nodeAction = signal<string>('Chưa bấm nút nào');

  onNodeAction(node: OlTreeNode, viec: string): void {
    this.nodeAction.set(`${viec}: ${node.label}`);
  }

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

  readonly nodeTemplateHtml = `<!-- #nodeTemplate: TỰ VẼ nội dung hàng.
     Bật lên thì icon/nhãn/count/badge mặc định nhường chỗ hết. -->
<ol-tree [nodes]="ownerTree()">
  <ng-template #nodeTemplate let-node let-level="level" let-selected="selected">
    <div class="flex min-w-0 flex-1 items-center gap-2">
      <span class="min-w-0 flex-1">
        <span class="block truncate text-sm font-medium text-heading">{{ node.label }}</span>
        <span class="block truncate text-xs text-body-subtle">
          {{ node.data?.owner }} · {{ node.data?.updated }}
        </span>
      </span>
      @if (level === 0) {
        <ol-badge color="brand" size="xs" shape="pill">Gốc</ol-badge>
      }
      @if (selected) {
        <ol-icon name="check-circle" size="xs" class="text-fg-success" />
      }
    </div>
  </ng-template>
</ol-tree>`;

  readonly nodeTemplateTs = `import { Component, signal } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-tree-owner-demo',
  standalone: true,
  imports: [OlTree, OlBadge, OlIcon],
  templateUrl: './tree-owner-demo.component.html',
})
export class TreeOwnerDemoComponent {
  readonly ownerTree = signal<OlTreeNode[]>([
    {
      id: 'o-1',
      label: 'Ngân hàng câu hỏi Toán 12',
      expanded: true,
      data: { owner: 'Cô Nguyễn Thu Hà', updated: 'Sửa 2 giờ trước' },
      children: [
        {
          id: 'o-1-1',
          label: 'Đại số',
          data: { owner: 'Thầy Trần Văn Nam', updated: 'Sửa hôm qua' },
        },
      ],
    },
  ]);
}`;

  readonly actionsTemplateHtml = `<!-- #actionsTemplate: THÊM nút vào cuối hàng.
     Khác #nodeTemplate — icon, nhãn, count, badge mặc định VẪN GIỮ NGUYÊN.
     Nút hiện ở MỌI cấp của cây, không phải chỉ cấp một. -->
<ol-tree [nodes]="teacherTree()">
  <ng-template #actionsTemplate let-node>
    <ol-button
      size="xs"
      color="ghost"
      [iconOnly]="true"
      ariaLabel="Sửa"
      (btnClick)="onNodeAction(node, 'Sửa')"
    >
      <ol-icon name="pen" size="xs" />
    </ol-button>
    <ol-button
      size="xs"
      color="ghost"
      [iconOnly]="true"
      ariaLabel="Xoá"
      (btnClick)="onNodeAction(node, 'Xoá')"
    >
      <ol-icon name="trash" size="xs" />
    </ol-button>
  </ng-template>
</ol-tree>`;

  readonly actionsTemplateTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { lucide_delete, lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-tree-actions-demo',
  standalone: true,
  imports: [OlTree, OlButton, OlIcon],
  templateUrl: './tree-actions-demo.component.html',
})
export class TreeActionsDemoComponent {
  readonly teacherTree = signal<OlTreeNode[]>([
    {
      id: 't-1',
      label: 'Giải tích 12',
      icon: 'folder',
      expanded: true,
      children: [
        { id: 't-1-2', label: 'Chương 2 — Hàm số mũ và logarit', count: 31 },
      ],
    },
  ]);

  onNodeAction(node: OlTreeNode, viec: string): void {
    console.log(viec, node.label);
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
        'Độ sâu của nút, dùng cho aria-level và truyền vào ngữ cảnh template. ol-tree tự truyền khi dựng cây. Không quyết định thụt lề — thụt lề do khối con dùng ml-5 pl-5 cố định.',
    },
    {
      name: 'nodeTemplate',
      type: 'TemplateRef | null',
      default: 'null',
      description: 'Template thay nội dung hàng. ol-tree tự truyền xuống mọi cấp; không tự đặt.',
    },
    {
      name: 'actionsTemplate',
      type: 'TemplateRef | null',
      default: 'null',
      description: 'Template nút cuối hàng. ol-tree tự truyền xuống mọi cấp; không tự đặt.',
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
        'Template THAY nội dung mỗi hàng (icon · nhãn · count · badge), khai bằng <ng-template #nodeTemplate let-node>. Ngữ cảnh: node, level, selected, expanded. Bật lên thì bốn thứ mặc định nhường chỗ hết — chỉ muốn thêm nút ở cuối thì dùng actionsTemplate.',
    },
    {
      name: 'actionsTemplate',
      type: '@ContentChild TemplateRef',
      default: '—',
      description:
        'Template THÊM nút/hành động vào cuối mỗi hàng, khai bằng <ng-template #actionsTemplate let-node>. Cộng thêm chứ không thay thế: nội dung mặc định vẫn giữ. Hiện ở mọi cấp của cây và dùng chung được với nodeTemplate.',
    },
  ];
}
