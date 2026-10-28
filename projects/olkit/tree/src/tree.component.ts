import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ContentChild,
  input,
  TemplateRef,
  output,
  model,
  signal,
} from '@angular/core';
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
  /**
   * Template tuỳ biến cho nội dung mỗi hàng, khai bằng `#nodeTemplate`:
   *
   * ```html
   * <ol-tree [nodes]="nodes">
   *   <ng-template #nodeTemplate let-node>
   *     <ol-icon [name]="node.icon" />
   *     <span class="truncate flex-1">{{ node.label }}</span>
   *   </ng-template>
   * </ol-tree>
   * ```
   *
   * Theo đúng nếp `@ContentChild('optionTemplate')` của `ol-select`. Template
   * được truyền xuống MỌI cấp của cây đệ quy.
   */
  @ContentChild('nodeTemplate') nodeTemplate?: TemplateRef<unknown>;

  /**
   * Nút/hành động gắn ở CUỐI mỗi hàng, khai bằng `#actionsTemplate`:
   *
   * ```html
   * <ol-tree [nodes]="nodes">
   *   <ng-template #actionsTemplate let-node>
   *     <ol-button size="xs" color="ghost" (btnClick)="sua(node)">Sửa</ol-button>
   *   </ng-template>
   * </ol-tree>
   * ```
   *
   * Khác `#nodeTemplate` ở chỗ nó **cộng thêm** chứ không thay thế: icon, nhãn,
   * count và badge mặc định vẫn nguyên. `#nodeTemplate` là all-or-nothing —
   * bật lên thì phải tự vẽ lại cả bốn thứ đó, nên chỉ muốn thêm một nút ở cuối
   * mà phải dùng nó là chép thừa.
   *
   * Dùng được ĐỒNG THỜI với `#nodeTemplate`: nút vẫn hiện ở cả hai nhánh.
   */
  @ContentChild('actionsTemplate') actionsTemplate?: TemplateRef<unknown>;

  readonly checkable = input<boolean>(false);
  readonly selectionMode = input<OlTreeSelectionMode>('single');
  readonly bordered = input<boolean>(false);
  readonly toggleIcon = input<OlTreeToggleIcon>('chevron');

  readonly nodeSelect = output<OlTreeNode>();
  readonly nodeCheck = output<{ node: OlTreeNode; checked: boolean }>();

  /**
   * Node đang giữ điểm dừng Tab — ROVING TABINDEX theo chuẩn WAI-ARIA Tree
   * View: đúng MỘT node mang `tabindex="0"`, mọi node còn lại `-1`.
   *
   * Trước đây mọi node đều `tabindex="0"`: cây 200 node thì người dùng bàn
   * phím phải Tab 200 lần mới qua được. Figma ghi thẳng trong phần lưu ý —
   * "Focus dùng viền 2px border-focus, BẮT BUỘC cho điều hướng bằng bàn phím"
   * — nhưng mã không có một `keydown` nào (đo 2026-09-16).
   *
   * `null` nghĩa là chưa ai focus: khi đó node ĐẦU TIÊN giữ điểm dừng.
   */
  readonly focusedId = signal<string | null>(null);

  /** Danh sách node ĐANG NHÌN THẤY, theo đúng thứ tự trên màn hình. */
  private readonly visibleNodes = computed<OlTreeNode[]>(() => {
    const ra: OlTreeNode[] = [];
    const duyet = (ds: OlTreeNode[]) => {
      for (const n of ds) {
        ra.push(n);
        if (n.expanded && n.children?.length) duyet(n.children);
      }
    };
    duyet(this.nodes());
    return ra;
  });

  /** Node nào thật sự giữ `tabindex="0"` lúc này. */
  readonly tabbableId = computed<string | null>(() => {
    const currentId = this.focusedId();
    const visible = this.visibleNodes();
    if (currentId && visible.some((n) => n.id === currentId)) return currentId;
    // node đang focus bị đóng lại hoặc chưa ai focus -> node đầu tiên
    return visible[0]?.id ?? null;
  });

  /**
   * Điều hướng bàn phím theo WAI-ARIA Tree View.
   *
   * Không dùng `preventDefault` cho phím không nhận: Tab phải thoát khỏi cây
   * được, và chữ cái không khớp thì để nguyên cho trình duyệt.
   */
  handleKeydown(event: KeyboardEvent): void {
    const visible = this.visibleNodes();
    if (!visible.length) return;
    const currentId = this.tabbableId();
    const i = visible.findIndex((n) => n.id === currentId);
    if (i < 0) return;
    const node = visible[i];

    const focusAt = (j: number) => {
      const target = visible[Math.max(0, Math.min(j, visible.length - 1))];
      if (target) this.focusedId.set(target.id);
      event.preventDefault();
    };

    switch (event.key) {
      case 'ArrowDown':
        focusAt(i + 1);
        return;
      case 'ArrowUp':
        focusAt(i - 1);
        return;
      case 'Home':
        focusAt(0);
        return;
      case 'End':
        focusAt(visible.length - 1);
        return;
      case 'ArrowRight':
        // đóng -> mở; đang mở -> xuống con đầu
        if (node.children?.length && !node.expanded) {
          this.handleToggleExpand(node);
          event.preventDefault();
        } else if (node.children?.length && node.expanded) {
          focusAt(i + 1);
        }
        return;
      case 'ArrowLeft':
        // đang mở -> đóng; đã đóng -> lên parent
        if (node.children?.length && node.expanded) {
          this.handleToggleExpand(node);
          event.preventDefault();
        } else {
          const parent = this.findParent(this.nodes(), node.id);
          if (parent) {
            this.focusedId.set(parent.id);
            event.preventDefault();
          }
        }
        return;
      case 'Enter':
      case ' ':
        this.handleNodeClick(node);
        event.preventDefault();
        return;
      default:
        break;
    }

    // Gõ một chữ cái: nhảy tới node KẾ TIẾP bắt đầu bằng chữ đó, vòng lại đầu.
    if (event.key.length === 1 && /\S/.test(event.key) && !event.ctrlKey && !event.metaKey) {
      const ch = event.key.toLowerCase();
      for (let step = 1; step <= visible.length; step++) {
        const target = visible[(i + step) % visible.length];
        if ((target.label ?? '').toLowerCase().startsWith(ch)) {
          this.focusedId.set(target.id);
          event.preventDefault();
          return;
        }
      }
    }
  }

  /** Cha trực tiếp của một node, `null` nếu node ở mức gốc. */
  private findParent(
    list: OlTreeNode[],
    id: string,
    parent: OlTreeNode | null = null,
  ): OlTreeNode | null {
    for (const n of list) {
      if (n.id === id) return parent;
      if (n.children?.length) {
        const found = this.findParent(n.children, id, n);
        if (found) return found;
      }
    }
    return null;
  }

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
