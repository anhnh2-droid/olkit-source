import { ChangeDetectionStrategy, Component, input, output, model } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTreeNode } from './tree.types';
import { OlTreeNodeItem } from './tree-node.component';

export type OlTreeSelectionMode = 'single' | 'multiple';
export type OlTreeToggleIcon = 'chevron' | 'plus-minus';

@Component({
  selector: 'ol-tree',
  standalone: true,
  imports: [CommonModule, OlTreeNodeItem],
  templateUrl: './tree.component.html',
  // Thẻ tuỳ biến mặc định là `display: inline`, bề rộng chạy theo NỘI DUNG —
  // nên `w-full` của khối gốc bên trong tính theo chính nó, không theo cha.
  // Đo /tree ở khung 360px: host rộng 272px trong khi cha rộng 306px — hụt 34px. Cùng quy ước
  // với họ form (18 component đang dùng `block w-full`).
  host: {
    class: 'block w-full',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlTree {
  readonly nodes = model<OlTreeNode[]>([]);
  readonly checkable = input<boolean>(false);
  readonly selectionMode = input<OlTreeSelectionMode>('single');
  readonly bordered = input<boolean>(false);
  readonly toggleIcon = input<OlTreeToggleIcon>('chevron');

  readonly nodeSelect = output<OlTreeNode>();
  readonly nodeCheck = output<{ node: OlTreeNode; checked: boolean }>();

  handleNodeClick(node: OlTreeNode): void {
    if (node.disabled) {
      return;
    }
    const isMultiple = this.selectionMode() === 'multiple' || this.checkable();
    const updated = this.cloneTree(this.nodes());

    if (isMultiple) {
      const targetChecked = !node.selected;
      this.updateNodeCheckCascade(updated, node.id, targetChecked);
      this.nodes.set(updated);
      this.nodeSelect.emit({ ...node, selected: targetChecked });
    } else {
      const isCurrentlySelected = !!node.selected;
      const targetId = isCurrentlySelected ? null : node.id;
      this.setSelectedNodeSingle(updated, targetId);
      this.nodes.set(updated);
      this.nodeSelect.emit({ ...node, selected: !isCurrentlySelected });
    }
  }

  handleNodeCheck(event: { node: OlTreeNode; checked: boolean }): void {
    const updated = this.cloneTree(this.nodes());
    this.updateNodeCheckCascade(updated, event.node.id, event.checked);
    this.nodes.set(updated);
    this.nodeCheck.emit(event);
  }

  handleToggleExpand(node: OlTreeNode): void {
    const updated = this.cloneTree(this.nodes());
    this.updateNodeExpanded(updated, node.id);
    this.nodes.set(updated);
  }

  private updateNodeCheckCascade(nodes: OlTreeNode[], targetId: string, checked: boolean): boolean {
    for (const n of nodes) {
      if (n.id === targetId) {
        n.selected = checked;
        if (n.children && n.children.length > 0) {
          this.setAllDescendantsSelected(n.children, checked);
        }
        return true;
      }
      if (n.children && n.children.length > 0) {
        const found = this.updateNodeCheckCascade(n.children, targetId, checked);
        if (found) {
          n.selected = n.children.every((c) => c.selected);
          return true;
        }
      }
    }
    return false;
  }

  private updateNodeExpanded(nodes: OlTreeNode[], targetId: string): boolean {
    for (const n of nodes) {
      if (n.id === targetId) {
        n.expanded = !n.expanded;
        return true;
      }
      if (n.children && n.children.length > 0) {
        const found = this.updateNodeExpanded(n.children, targetId);
        if (found) {
          return true;
        }
      }
    }
    return false;
  }

  private setAllDescendantsSelected(children: OlTreeNode[], selected: boolean): void {
    for (const child of children) {
      child.selected = selected;
      if (child.children && child.children.length > 0) {
        this.setAllDescendantsSelected(child.children, selected);
      }
    }
  }

  private setSelectedNodeSingle(nodes: OlTreeNode[], targetId: string | null): void {
    for (const n of nodes) {
      n.selected = targetId !== null && n.id === targetId;
      if (n.children && n.children.length > 0) {
        this.setSelectedNodeSingle(n.children, targetId);
      }
    }
  }

  private cloneTree(nodes: OlTreeNode[]): OlTreeNode[] {
    return nodes.map((node) => ({
      ...node,
      children: node.children ? this.cloneTree(node.children) : undefined,
    }));
  }
}
