import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OlCarousel } from './carousel/carousel.component';
import { OlTree } from './tree/tree.component';
import type { OlTreeNode } from './tree/tree.types';

/**
 * Nút CHỈ CÓ ICON phải có tên trợ năng (BUG-030 §3 · BUG-031 §4).
 *
 * Đo cây trợ năng `/carousel` ra **9/16 nút không tên**, `/tree` ra **22**
 * (18 nút gập + 4 ô chọn). Chúng bấm được, nhìn rõ, nhưng người dùng trình
 * đọc màn hình nghe "button" trống trơn.
 *
 * Nặng hơn ở chỗ NHIỀU NÚT GIỐNG NHAU trên một trang: chín chấm chỉ số của
 * carousel, mười tám nút gập của cây. Một cái tên chung ("Mở rộng") cũng
 * không đủ — phải nói rõ nút này tác động lên MỤC NÀO.
 */
describe('Nút chỉ có icon — tên trợ năng', () => {
  afterEach(() => TestBed.resetTestingModule());

  const render = async (comp: unknown) => {
    await TestBed.configureTestingModule({ imports: [comp as never] }).compileComponents();
    const f = TestBed.createComponent(comp as never);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  describe('ol-carousel', () => {
    @Component({
      standalone: true,
      imports: [OlCarousel],
      template: `<ol-carousel [slideCount]="3" [indicators]="true" [controls]="true" />`,
    })
    class Host {}

    it('mỗi chấm chỉ số nói rõ nó tới ảnh THỨ MẤY', async () => {
      const el = await render(Host);
      const dots = [...el.querySelectorAll('button[aria-label^="Tới ảnh"]')];
      expect(dots.length).toBe(3);
      expect(dots.map((d) => d.getAttribute('aria-label'))).toEqual([
        'Tới ảnh 1 trên 3',
        'Tới ảnh 2 trên 3',
        'Tới ảnh 3 trên 3',
      ]);
    });

    /**
     * Tên phải PHÂN BIỆT được nhau. Chín nút cùng tên "Chuyển ảnh" thì người
     * dùng vẫn không biết mình đang ở đâu — đúng vấn đề mà bản sửa nhắm tới.
     */
    it('không nút nào trùng tên với nút khác', async () => {
      const el = await render(Host);
      const names = [...el.querySelectorAll('button')].map(
        (b) => b.getAttribute('aria-label') || b.textContent!.trim(),
      );
      expect(names.length).toBeGreaterThan(0);
      expect(new Set(names).size).toBe(names.length);
    });

    it('mọi nút đều có tên, không nút nào trống', async () => {
      const el = await render(Host);
      const buttons = [...el.querySelectorAll('button')];
      expect(buttons.length).toBeGreaterThan(0); // đối chứng dương
      const unnamed = buttons.filter(
        (b) => !b.getAttribute('aria-label') && !b.textContent!.trim(),
      );
      expect(unnamed.length).toBe(0);
    });
  });

  describe('ol-tree', () => {
    const NODES: OlTreeNode[] = [
      {
        id: 'toan',
        label: 'Toán',
        expanded: false,
        children: [{ id: 'dai-so', label: 'Đại số' }],
      },
      {
        id: 'ly',
        label: 'Vật lí',
        expanded: true,
        children: [{ id: 'co-hoc', label: 'Cơ học' }],
      },
    ];

    @Component({
      standalone: true,
      imports: [OlTree],
      template: `<ol-tree [nodes]="nodes" [checkable]="true" />`,
    })
    class Host {
      readonly nodes = NODES;
    }

    it('nút gập nói rõ gập/mở NHÁNH NÀO', async () => {
      const el = await render(Host);
      const toggles = [...el.querySelectorAll('button[aria-expanded]')];
      expect(toggles.length).toBe(2); // đối chứng dương
      const names = toggles.map((t) => t.getAttribute('aria-label'));
      expect(names).toContain('Mở rộng Toán');
      expect(names).toContain('Thu gọn Vật lí');
    });

    /** `aria-expanded` phải khớp trạng thái THẬT, không phải hằng số. */
    it('aria-expanded phản ánh đúng trạng thái từng nhánh', async () => {
      const el = await render(Host);
      const toggles = [...el.querySelectorAll('button[aria-expanded]')];
      const byLabel = Object.fromEntries(
        toggles.map((t) => [t.getAttribute('aria-label'), t.getAttribute('aria-expanded')]),
      );
      expect(byLabel['Mở rộng Toán']).toBe('false');
      expect(byLabel['Thu gọn Vật lí']).toBe('true');
    });

    it('ô chọn nói rõ chọn nhánh nào', async () => {
      const el = await render(Host);
      const boxes = [...el.querySelectorAll('input[type="checkbox"]')];
      expect(boxes.length).toBeGreaterThan(0); // đối chứng dương
      const names = boxes.map((b) => b.getAttribute('aria-label'));
      expect(names).toContain('Chọn Toán');
      expect(names).toContain('Chọn Vật lí');
      expect(names.filter((n) => !n).length).toBe(0);
    });
  });
});
