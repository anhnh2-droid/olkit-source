import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTreeNode } from './tree.types';
import { OlIcon } from '../icon/icon.component';
import { OlBadge } from '../badge/badge.component';
import { OlCheckbox } from '../forms/checkbox/checkbox.component';

export type OlTreeNodeSelectionMode = 'single' | 'multiple';
export type OlTreeNodeToggleIcon = 'chevron' | 'plus-minus';

@Component({
  selector: 'ol-tree-node',
  standalone: true,
  imports: [CommonModule, OlIcon, OlBadge, OlCheckbox],
  templateUrl: './tree-node.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlTreeNodeItem {
  readonly node = input.required<OlTreeNode>();
  readonly checkable = input<boolean>(false);
  readonly selectionMode = input<OlTreeNodeSelectionMode>('single');
  readonly toggleIcon = input<OlTreeNodeToggleIcon>('chevron');
  readonly level = input<number>(0);

  readonly nodeClick = output<OlTreeNode>();
  readonly nodeCheck = output<{ node: OlTreeNode; checked: boolean }>();
  readonly toggleExpand = output<OlTreeNode>();

  /**
   * Nút cha có con chọn một phần thì ô của nó phải là dấu gạch.
   *
   * `tree.component.ts` đặt `n.selected = n.children.every(c => c.selected)` —
   * chọn 1/3 con thì cha về `false`, tức hiện y như CHƯA CHỌN GÌ, người dùng
   * không thấy nhánh đó có gì đang chọn. Đo /tree ngày 2026-09-15: nút "Toán
   * học 12 — Học kỳ I" trống trong khi con "Chuyên đề 1" đã chọn.
   *
   * Tính tại chỗ từ `children` nên không phải thêm trường vào `OlTreeNode` —
   * một trường nữa là một trường nữa có thể lệch với sự thật.
   *
   * Đếm ĐỆ QUY, không chỉ con trực tiếp: cháu chọn mà con chưa, thì con vẫn
   * phải là gạch chứ không phải trống.
   */
  readonly indeterminate = computed(() => {
    const con = this.node().children;
    if (!con?.length || this.node().selected) return false;
    const dem = (ds: OlTreeNode[]): { chon: number; tong: number } =>
      ds.reduce(
        (a, c) => {
          const sau = c.children?.length ? dem(c.children) : { chon: 0, tong: 0 };
          return { chon: a.chon + (c.selected ? 1 : 0) + sau.chon, tong: a.tong + 1 + sau.tong };
        },
        { chon: 0, tong: 0 },
      );
    const { chon, tong } = dem(con);
    return chon > 0 && chon < tong;
  });

  handleToggle(event: MouseEvent): void {
    event.stopPropagation();
    this.toggleExpand.emit(this.node());
  }

  handleClick(): void {
    if (!this.node().disabled) {
      this.nodeClick.emit(this.node());
    }
  }

  handleCheck(checked: boolean): void {
    this.nodeCheck.emit({ node: this.node(), checked });
  }
}
