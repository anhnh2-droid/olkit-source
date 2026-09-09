import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TreeComponent, OlTreeNode, IconComponent } from '@edmicro/olkit';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-tree-doc',
  standalone: true,
  imports: [CommonModule, TreeComponent, IconComponent, DocApiTableComponent],
  templateUrl: './tree-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeDocComponent {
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

  readonly lastSelectedNode = signal<string>('Tìm khoảng đồng biến, nghịch biến (ID: c1-1-2)');

  onNodeSelect(node: OlTreeNode): void {
    if (node.selected === false) {
      this.lastSelectedNode.set(`Đã bỏ chọn: ${node.label} (ID: ${node.id})`);
    } else {
      this.lastSelectedNode.set(`${node.label} (ID: ${node.id})`);
    }
  }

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
        'Chế độ chọn node: "single" (chỉ chọn 1 node tại một thời điểm, bấm lại để deactive) hoặc "multiple" (chọn nhiều node đồng thời).',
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
  ];
}
