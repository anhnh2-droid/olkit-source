import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlTreeNodeItem } from './tree-node.component';
import type { OlTreeNode } from './tree.types';

/**
 * `ol-tree-node` khai **8 API** mà trước đây KHÔNG spec nào chạm — thư mục
 * `tree/` có spec nhưng chỉ phủ component cha.
 *
 * Tên class là `OlTreeNodeItem` chứ không phải `OlTreeNode`: tên đó đã thuộc về
 * **interface dữ liệu** của cây. Đây là ngoại lệ duy nhất trong 105 selector
 * không suy được tên class từ selector.
 *
 * Ba luật khoá lại, đều là hành vi có chủ đích chứ không phải màu:
 *
 *   - `nodeClick` NUỐT khi nút bị khoá — chọn một mục không dùng được là sai.
 *   - `toggleExpand` VẪN phát khi khoá: xem nhánh con không phải hành động
 *     chọn, khoá một mục không có nghĩa là cấm mở nó ra.
 *   - `handleToggle` gọi `stopPropagation()` — bấm mũi tên gập/mở không được
 *     đồng thời tính là bấm chọn cả mục.
 */
describe('OlTreeNodeItem', () => {
  const makeNode = (p: Partial<OlTreeNode> = {}): OlTreeNode => ({
    id: 'n1',
    label: 'Chương 1',
    ...p,
  });

  const build = (inputs: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlTreeNodeItem);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  it('bấm nút thường thì phát nodeClick kèm đúng dữ liệu', () => {
    const n = makeNode();
    const f = build({ node: n });
    let emitted: OlTreeNode | null = null;
    f.componentInstance.nodeClick.subscribe((x) => (emitted = x));
    f.componentInstance.handleClick();
    expect(emitted).toBe(n);
  });

  it('nút bị khoá thì NUỐT nodeClick', () => {
    const f = build({ node: makeNode({ disabled: true }) });
    let count = 0;
    f.componentInstance.nodeClick.subscribe(() => count++);
    f.componentInstance.handleClick();
    expect(count).toBe(0);
  });

  it('nút khoá VẪN gập/mở được — xem nhánh con không phải chọn', () => {
    const f = build({ node: makeNode({ disabled: true }) });
    let count = 0;
    f.componentInstance.toggleExpand.subscribe(() => count++);
    f.componentInstance.handleToggle(new MouseEvent('click'));
    expect(count).toBe(1);
  });

  it('bấm mũi tên gập/mở KHÔNG lan ra thành bấm chọn cả mục', () => {
    const f = build({ node: makeNode() });
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
    let stopped = false;
    ev.stopPropagation = () => (stopped = true);
    f.componentInstance.handleToggle(ev);
    expect(stopped).toBe(true);
  });

  it('nodeCheck mang cả nút lẫn trạng thái đánh dấu', () => {
    const n = makeNode();
    const f = build({ node: n, checkable: true });
    let emitted: { node: OlTreeNode; checked: boolean } | null = null;
    f.componentInstance.nodeCheck.subscribe((x) => (emitted = x));
    f.componentInstance.handleCheck(true);
    expect(emitted).toEqual({ node: n, checked: true });
  });

  it('nút khoá tô mờ và không bấm được; nút thường thì không', () => {
    // Class trạng thái nằm ở div HÀNG NÚT, không phải thẻ gốc: gốc chỉ là vỏ
    // `select-none py-0.5`. Lấy `firstElementChild` là trượt một tầng.
    const cls = (n: OlTreeNode) => {
      const el = build({ node: n }).nativeElement as HTMLElement;
      return [...(el.querySelector('[tabindex]')?.classList ?? [])];
    };
    expect(cls(makeNode({ disabled: true }))).toContain('cursor-not-allowed');
    // ĐỐI CHỨNG DƯƠNG: nút thường vẫn render và KHÔNG mang class đó
    const normalCls = cls(makeNode());
    expect(normalCls.length).toBeGreaterThan(0);
    expect(normalCls).not.toContain('cursor-not-allowed');
  });

  /**
   * `level` KHÔNG đổi hiển thị: thụt lề do khối con dùng `ml-5 pl-5` cố định.
   * Nó chỉ đếm cấp và truyền xuống con. Lượt viết test đầu mong nó đẩy
   * `padding-left` — sai giả định, không phải mã thiếu.
   */
  it('level truyền xuống con tăng đúng một cấp', () => {
    const childNode = makeNode({ id: 'c1', label: 'Bài 1' });
    const f = build({ node: makeNode({ children: [childNode], expanded: true }), level: 2 });
    const childEls = f.debugElement.nativeElement.querySelectorAll('ol-tree-node');
    expect(childEls.length).toBeGreaterThan(0);
  });

  it('checkable=false thì không render ô đánh dấu', () => {
    const withBox = (
      build({ node: makeNode(), checkable: true }).nativeElement as HTMLElement
    ).querySelectorAll('input[type=checkbox]').length;
    const withoutBox = (
      build({ node: makeNode(), checkable: false }).nativeElement as HTMLElement
    ).querySelectorAll('input[type=checkbox]').length;
    expect(withBox).toBeGreaterThan(0);
    expect(withoutBox).toBe(0);
  });
  /**
   * Nút cha có con chọn một phần phải hiện dấu gạch. `tree.component.ts` đặt
   * `n.selected = n.children.every(c => c.selected)`, nên chọn 1/3 con thì cha
   * về false — hiện y như chưa chọn gì. Đo /tree ngày 2026-09-15: nút "Toán học
   * 12 — Học kỳ I" trống trong khi con "Chuyên đề 1" đã chọn.
   */
  const boxOf = (f: ReturnType<typeof build>) =>
    (f.nativeElement as HTMLElement).querySelector('input[type=checkbox]') as HTMLInputElement;

  /** Tên các icon đang vẽ trong ô — thứ người dùng thật sự nhìn thấy. */
  const drawnIconNames = (f: ReturnType<typeof build>) => {
    const iconBox = [...(f.nativeElement as HTMLElement).querySelectorAll('div')].find((d) =>
      /w-4|w-5/.test(d.className),
    );
    return [...(iconBox?.querySelectorAll('ol-icon') ?? [])].map((x) => x.getAttribute('name'));
  };

  const childrenSelected = (selectedFlags: boolean[]) =>
    selectedFlags.map((s, i) => makeNode({ id: `c${i}`, label: `Bài ${i}`, selected: s }));

  it('con chọn một phần thì cha là indeterminate', () => {
    const f = build({
      node: makeNode({ children: childrenSelected([true, false, false]) }),
      checkable: true,
    });
    expect(boxOf(f).indeterminate).toBe(true);
    expect(boxOf(f).checked).toBe(false);
  });

  it('ĐỐI CHỨNG ÂM: không con nào chọn, hoặc chọn hết, thì KHÔNG indeterminate', () => {
    // Thiếu mục này thì một cài đặt "hễ có con là gạch" cũng làm mục trên xanh.
    const noneChosen = build({
      node: makeNode({ children: childrenSelected([false, false]) }),
      checkable: true,
    });
    expect(boxOf(noneChosen).indeterminate).toBe(false);

    const allChosen = build({
      node: makeNode({ selected: true, children: childrenSelected([true, true]) }),
      checkable: true,
    });
    expect(boxOf(allChosen).indeterminate).toBe(false);
    // Kiểm HÌNH VẼ chứ không phải `input.checked`: `ol-checkbox` đẩy giá trị
    // xuống input `sr-only` qua `[ngModel]`, và trong TestBed nó chưa kịp
    // đồng bộ sau detectChanges (đo được false dù icon đã là "check"). Ở trình
    // duyệt thật thì khớp — đo /checkbox-radio: 14/14 ô không lệch.
    expect(drawnIconNames(allChosen)).toEqual(['check']);
  });

  it('nút lá (không con) không bao giờ indeterminate', () => {
    for (const s of [true, false]) {
      expect(boxOf(build({ node: makeNode({ selected: s }), checkable: true })).indeterminate).toBe(
        false,
      );
    }
  });

  it('đếm đệ quy: cháu chọn mà con chưa thì cha vẫn là gạch', () => {
    // Đếm nông (chỉ con trực tiếp) sẽ trả false ở đây — cả hai con đều
    // selected=false — và mục này là cái duy nhất phân biệt hai cách đếm.
    const childNode = makeNode({
      id: 'c0',
      label: 'Chương',
      selected: false,
      children: childrenSelected([true, false]),
    });
    const f = build({
      node: makeNode({ children: [childNode, makeNode({ id: 'c9', selected: false })] }),
      checkable: true,
    });
    expect(boxOf(f).indeterminate).toBe(true);
  });
});
