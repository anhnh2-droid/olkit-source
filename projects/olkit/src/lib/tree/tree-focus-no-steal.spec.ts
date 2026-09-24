import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlTree } from './tree.component';
import type { OlTreeNode } from './tree.types';

/**
 * Cập nhật dữ liệu KHÔNG được cướp focus khỏi chỗ người dùng đang đứng.
 *
 * `effect` trong `ol-tree-node` gọi `.focus()` để điều hướng bàn phím chuyển
 * được con trỏ. Bản cũ có hai lỗ hổng, cả hai đo được:
 *
 *   1. Nó đọc `this.node()` — CẢ OBJECT. Nơi dùng thay mảng gốc (tải lại danh
 *      sách từ máy chủ) thì mọi node đổi tham chiếu, effect chạy lại dù nút
 *      này không đổi gì. Nay đọc `nodeId()`, một `computed` trả chuỗi: 100 nút
 *      tải lại với cùng id thì effect không chạy lần nào.
 *
 *   2. Nó gọi `.focus()` kể cả khi focus đang ở NGOÀI cây. Người dùng bấm ra ô
 *      tìm kiếm rồi dữ liệu tự cập nhật thì con trỏ bị kéo về cây.
 *
 * Hệ quả phụ: `.focus()` gọi bằng MÃ làm `:focus-visible` khớp, nên viền brand
 * 2px hiện after mỗi lần cập nhật — trông như "viền đen to" trên nền sẫm.
 */
@Component({
  standalone: true,
  imports: [OlTree],
  template: `<ol-tree [(nodes)]="data" /><button id="outsideBtn">Ô tìm kiếm</button>`,
})
class Host {
  readonly tree = viewChild.required(OlTree);
  readonly data = signal<OlTreeNode[]>([
    {
      id: 'a',
      label: 'A',
      expanded: true,
      children: [
        { id: 'a1', label: 'A1' },
        { id: 'a2', label: 'A2' },
      ],
    },
    { id: 'b', label: 'B' },
  ]);
}

const reloadedData = (hasNewLabel: string): OlTreeNode[] => [
  {
    id: 'a',
    label: 'A',
    expanded: true,
    children: [
      { id: 'a1', label: 'A1' },
      { id: 'a2', label: hasNewLabel },
    ],
  },
  { id: 'b', label: 'B' },
];

describe('OlTree — cập nhật dữ liệu không cướp focus', () => {
  let f: ReturnType<typeof TestBed.createComponent<Host>>;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [Host] });
    f = TestBed.createComponent(Host);
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
  });

  const el = () => f.nativeElement as HTMLElement;
  const rowOf = (id: string) =>
    [...el().querySelectorAll('[role=treeitem]')].find((x) =>
      (x.textContent || '').includes(id),
    ) as HTMLElement;

  it('focus ở NGOÀI cây — tải lại toàn bộ KHÔNG kéo focus về', async () => {
    f.componentInstance.tree().focusedId.set('a1');
    f.detectChanges();
    await f.whenStable();

    const outsideBtn = el().querySelector('#outsideBtn') as HTMLElement;
    outsideBtn.focus();
    expect(document.activeElement).toBe(outsideBtn);

    f.componentInstance.data.set(reloadedData('A2 mới'));
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();

    expect(document.activeElement).toBe(outsideBtn);
  });

  /**
   * ĐỐI CHỨNG DƯƠNG. Thiếu ca này thì một bản vá chặn MỌI lần `.focus()` vẫn
   * làm ca trên xanh, và điều hướng bàn phím mất hẳn tác dụng.
   */
  it('focus đang ở TRONG cây — đổi focusedId vẫn chuyển con trỏ', async () => {
    const a1 = rowOf('A1');
    a1.focus();
    expect(document.activeElement).toBe(a1);

    f.componentInstance.tree().focusedId.set('a2');
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();

    expect(document.activeElement).toBe(rowOf('A2'));
  });

  it('tải lại toàn bộ — nhãn vẫn cập nhật, DOM không dựng lại', async () => {
    const before = [...el().querySelectorAll('[role=treeitem]')];
    before.forEach((x, i) => x.setAttribute('data-moc', String(i)));

    f.componentInstance.data.set(reloadedData('A2 đã đổi'));
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();

    const after = [...el().querySelectorAll('[role=treeitem]')];
    expect({
      total: after.length,
      giuNguyen: after.filter((x) => x.hasAttribute('data-moc')).length,
      hasNewLabel: el().textContent?.includes('A2 đã đổi'),
    }).toEqual({ total: before.length, giuNguyen: before.length, hasNewLabel: true });
  });

  it('focus ở trong cây — tải lại KHÔNG làm mất focus đang có', async () => {
    const a1 = rowOf('A1');
    f.componentInstance.tree().focusedId.set('a1');
    a1.focus();
    f.detectChanges();
    await f.whenStable();

    f.componentInstance.data.set(reloadedData('A2 mới'));
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();

    expect((document.activeElement as HTMLElement)?.getAttribute('role')).toBe('treeitem');
  });
});
