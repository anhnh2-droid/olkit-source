import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  input,
  output,
  TemplateRef,
  viewChild,
} from '@angular/core';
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

  /**
   * Template tuỳ biến cho PHẦN NỘI DUNG của hàng (icon · nhãn · count · badge).
   *
   * Truyền qua `input` chứ không `inject` ngược cây: node vốn đã nhận 7 input
   * truyền xuống đệ quy, thêm một cái là đúng nếp sẵn có — còn `inject` ngược
   * là dựng thêm một cơ chế mới cho cùng một việc.
   *
   * Chỉ thay NỘI DUNG, KHÔNG thay cả hàng. Thẻ `role="treeitem"` cùng
   * `aria-level` / `aria-expanded` / roving tabindex và nút mở rộng, checkbox
   * đều do lib giữ. Cho người dùng vẽ cả hàng là mất ARIA vừa làm đúng chuẩn ở
   * BUG-017 — họ không có cách nào biết phải khai lại những thứ đó.
   */
  readonly nodeTemplate = input<TemplateRef<unknown> | null>(null);

  /**
   * Template cho phần CUỐI hàng — nút, menu, hành động.
   *
   * Cộng thêm chứ không thay thế: dựng NGOÀI cặp `@if (nodeTemplate())` nên
   * hiện ở cả hai nhánh, dùng chung được với `nodeTemplate`.
   */
  readonly actionsTemplate = input<TemplateRef<unknown> | null>(null);
  readonly checkable = input<boolean>(false);
  readonly selectionMode = input<OlTreeNodeSelectionMode>('single');
  readonly toggleIcon = input<OlTreeNodeToggleIcon>('chevron');
  readonly level = input<number>(0);

  /** Node nào giữ điểm dừng Tab — xem `focusedId` trong `ol-tree`. */
  readonly tabbableId = input<string | null>(null);
  /** Node nào đang được điều hướng tới; dùng để gọi `.focus()` thật. */
  readonly focusedId = input<string | null>(null);

  readonly nodeClick = output<OlTreeNode>();
  readonly nodeCheck = output<{ node: OlTreeNode; checked: boolean }>();
  readonly toggleExpand = output<OlTreeNode>();
  /** Người dùng bấm hoặc Tab vào node này — vỏ cây ghi lại làm điểm dừng. */
  readonly nodeFocus = output<string>();

  private readonly hang = viewChild<ElementRef<HTMLElement>>('hang');

  /** Roving tabindex: đúng một node trong cả cây mang `0`. */
  protected readonly tabIndex = computed(() => (this.tabbableId() === this.node().id ? 0 : -1));

  /** Mức sâu cho `aria-level` — WAI-ARIA đếm từ 1, `level` đếm từ 0. */
  protected readonly ariaLevel = computed(() => this.level() + 1);

  /** `aria-expanded` CHỈ đặt cho node có con; node lá để `null`. */
  protected readonly ariaExpanded = computed<boolean | null>(() =>
    this.node().children?.length ? !!this.node().expanded : null,
  );

  /**
   * Ngữ cảnh cho CẢ HAI template. Một `computed` dùng chung chứ không viết
   * object thẳng trong template: viết thẳng thì mỗi lần dò thay đổi lại sinh
   * một object mới, `ngTemplateOutlet` thấy khác tham chiếu nên dựng lại nội
   * dung — mất cả trạng thái bên trong nút người dùng đặt vào.
   *
   * `$implicit` cho `let-node`; `node` cho `let-n="node"`. Ba khoá còn lại bắt
   * kịp `ol-autocomplete` (đã có `selected`) và mở thêm `level`/`expanded` —
   * hàng cây thường cần biết mình sâu bao nhiêu để thụt chữ hay đổi cỡ.
   */
  protected readonly tplContext = computed(() => ({
    $implicit: this.node(),
    node: this.node(),
    level: this.level(),
    selected: !!this.node().selected,
    expanded: !!this.node().expanded,
  }));

  /**
   * Chỉ `id` của nút, tách khỏi cả object.
   *
   * `effect` bên dưới đọc tín hiệu này thay vì `this.node()`: đọc cả object
   * thì effect chạy lại mỗi lần nơi dùng thay MẢNG gốc — kiểu tải lại danh
   * sách từ máy chủ — dù chính nút này không đổi gì. `computed` chỉ phát tín
   * hiệu khi GIÁ TRỊ đổi, mà `id` là chuỗi nên so sánh bằng `===`: tải lại
   * 100 nút với cùng id thì effect không chạy lần nào.
   */
  private readonly nodeId = computed(() => this.node().id);

  constructor() {
    /*
     * Điều hướng bằng phím chỉ đổi `focusedId`; phải gọi `.focus()` thật thì
     * trình duyệt mới chuyển con trỏ.
     *
     * HAI ĐIỀU KIỆN CHẶN, cả hai đều có lý do đo được:
     *
     * 1. Đọc `nodeId()` chứ không `node()`. Đo bằng ca thử "tải lại toàn bộ
     *    cây, id giữ nguyên": bản cũ effect chạy lại và CƯỚP focus khỏi phần
     *    tử người dùng đang đứng (đo được focus nhảy từ nút ngoài cây vào một
     *    `div` trong cây).
     *
     * 2. Chỉ lấy focus khi focus ĐANG Ở TRONG CÂY. Người dùng bấm ra ô tìm
     *    kiếm rồi dữ liệu tự cập nhật thì con trỏ đang ở ô tìm — kéo nó về cây
     *    là cướp thao tác đang làm dở. `focusedId` chỉ được đặt khi điều hướng
     *    bằng phím, nhưng nó KHÔNG TỰ XOÁ khi người dùng rời cây.
     *
     * Hệ quả phụ, cũng là thứ người dùng báo: `.focus()` gọi BẰNG MÃ làm
     * `:focus-visible` khớp, nên viền brand 2px hiện ra sau mỗi lần cập nhật
     * dữ liệu — trông như "viền đen to" trên nền sẫm. Chặn effect chạy oan là
     * hết luôn viền oan.
     */
    effect(() => {
      if (this.focusedId() !== this.nodeId()) return;
      const el = this.hang()?.nativeElement;
      if (!el || document.activeElement === el) return;
      // Chỉ cướp focus khi nó vốn đã ở trong cây này.
      const tree = el.closest('[role="tree"]');
      if (tree && !tree.contains(document.activeElement)) return;
      el.focus();
    });
  }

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
    const children = this.node().children;
    if (!children?.length || this.node().selected) return false;
    const count = (list: OlTreeNode[]): { selected: number; total: number } =>
      list.reduce(
        (acc, c) => {
          const deeper = c.children?.length ? count(c.children) : { selected: 0, total: 0 };
          return {
            selected: acc.selected + (c.selected ? 1 : 0) + deeper.selected,
            total: acc.total + 1 + deeper.total,
          };
        },
        { selected: 0, total: 0 },
      );
    const { selected, total } = count(children);
    return selected > 0 && selected < total;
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
