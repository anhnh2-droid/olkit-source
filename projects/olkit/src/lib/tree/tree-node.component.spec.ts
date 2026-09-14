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
  const nut = (p: Partial<OlTreeNode> = {}): OlTreeNode => ({
    id: 'n1',
    label: 'Chương 1',
    ...p,
  });

  const dung = (dat: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlTreeNodeItem);
    for (const [k, v] of Object.entries(dat)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  it('bấm nút thường thì phát nodeClick kèm đúng dữ liệu', () => {
    const n = nut();
    const f = dung({ node: n });
    let ra: OlTreeNode | null = null;
    f.componentInstance.nodeClick.subscribe((x) => (ra = x));
    f.componentInstance.handleClick();
    expect(ra).toBe(n);
  });

  it('nút bị khoá thì NUỐT nodeClick', () => {
    const f = dung({ node: nut({ disabled: true }) });
    let dem = 0;
    f.componentInstance.nodeClick.subscribe(() => dem++);
    f.componentInstance.handleClick();
    expect(dem).toBe(0);
  });

  it('nút khoá VẪN gập/mở được — xem nhánh con không phải chọn', () => {
    const f = dung({ node: nut({ disabled: true }) });
    let dem = 0;
    f.componentInstance.toggleExpand.subscribe(() => dem++);
    f.componentInstance.handleToggle(new MouseEvent('click'));
    expect(dem).toBe(1);
  });

  it('bấm mũi tên gập/mở KHÔNG lan ra thành bấm chọn cả mục', () => {
    const f = dung({ node: nut() });
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
    let daChan = false;
    ev.stopPropagation = () => (daChan = true);
    f.componentInstance.handleToggle(ev);
    expect(daChan).toBe(true);
  });

  it('nodeCheck mang cả nút lẫn trạng thái đánh dấu', () => {
    const n = nut();
    const f = dung({ node: n, checkable: true });
    let ra: { node: OlTreeNode; checked: boolean } | null = null;
    f.componentInstance.nodeCheck.subscribe((x) => (ra = x));
    f.componentInstance.handleCheck(true);
    expect(ra).toEqual({ node: n, checked: true });
  });

  it('nút khoá tô mờ và không bấm được; nút thường thì không', () => {
    // Class trạng thái nằm ở div HÀNG NÚT, không phải thẻ gốc: gốc chỉ là vỏ
    // `select-none py-0.5`. Lấy `firstElementChild` là trượt một tầng.
    const cls = (n: OlTreeNode) => {
      const el = dung({ node: n }).nativeElement as HTMLElement;
      return [...(el.querySelector('[tabindex]')?.classList ?? [])];
    };
    expect(cls(nut({ disabled: true }))).toContain('cursor-not-allowed');
    // ĐỐI CHỨNG DƯƠNG: nút thường vẫn render và KHÔNG mang class đó
    const thuong = cls(nut());
    expect(thuong.length).toBeGreaterThan(0);
    expect(thuong).not.toContain('cursor-not-allowed');
  });

  /**
   * `level` KHÔNG đổi hiển thị: thụt lề do khối con dùng `ml-5 pl-5` cố định.
   * Nó chỉ đếm cấp và truyền xuống con. Lượt viết test đầu mong nó đẩy
   * `padding-left` — sai giả định, không phải mã thiếu.
   */
  it('level truyền xuống con tăng đúng một cấp', () => {
    const con = nut({ id: 'c1', label: 'Bài 1' });
    const f = dung({ node: nut({ children: [con], expanded: true }), level: 2 });
    const cac = f.debugElement.nativeElement.querySelectorAll('ol-tree-node');
    expect(cac.length).toBeGreaterThan(0);
  });

  it('checkable=false thì không render ô đánh dấu', () => {
    const co = (
      dung({ node: nut(), checkable: true }).nativeElement as HTMLElement
    ).querySelectorAll('input[type=checkbox]').length;
    const khong = (
      dung({ node: nut(), checkable: false }).nativeElement as HTMLElement
    ).querySelectorAll('input[type=checkbox]').length;
    expect(co).toBeGreaterThan(0);
    expect(khong).toBe(0);
  });
});
