import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlTree } from './tree.component';
import { OlTreeNode } from './tree.types';

/**
 * Spec cho `#nodeTemplate` của `ol-tree` (BUG-019 mục 5).
 *
 * Ba ràng buộc mà tài liệu nêu, khoá cả ba:
 *
 *  1. Template khai ở `ol-tree` nhưng dùng ở `ol-tree-node` — component con.
 *  2. **Đệ quy nhiều cấp** — mỗi cấp phải nhận lại cùng template. Quên truyền
 *     xuống thì cấp 1 đúng còn cấp 2 trở đi âm thầm rơi về giao diện mặc định.
 *  3. **Giữ nguyên ARIA** — `role="treeitem"`, `aria-level`, roving tabindex
 *     vừa được làm đúng chuẩn ở BUG-017. Template chỉ thay phần NỘI DUNG, thẻ
 *     có ARIA vẫn do lib giữ.
 *
 * Điểm (3) là rủi ro lớn nhất: người dùng tự vẽ hàng thì không có cách nào biết
 * phải khai lại `aria-level`.
 */
const NODES: OlTreeNode[] = [
  {
    id: 'a',
    label: 'Khối 10',
    icon: 'folder',
    count: 3,
    expanded: true,
    children: [
      {
        id: 'a1',
        label: 'Toán',
        expanded: true,
        children: [{ id: 'a1x', label: 'Đại số' }],
      },
      { id: 'a2', label: 'Văn' },
    ],
  },
];

@Component({
  standalone: true,
  imports: [OlTree],
  template: `
    <ol-tree [nodes]="nodes">
      <ng-template #nodeTemplate let-node>
        <span class="tuy-bien">TUỲ BIẾN:{{ node.label }}</span>
      </ng-template>
    </ol-tree>
  `,
})
class CoTemplate {
  nodes = NODES;
}

@Component({
  standalone: true,
  imports: [OlTree],
  template: `<ol-tree [nodes]="nodes" />`,
})
class KhongTemplate {
  nodes = NODES;
}

describe('ol-tree — #nodeTemplate', () => {
  const dung = async <T>(t: new () => T): Promise<ComponentFixture<T>> => {
    await TestBed.configureTestingModule({ imports: [t as never] }).compileComponents();
    const f = TestBed.createComponent(t);
    f.detectChanges();
    return f;
  };

  afterEach(() => TestBed.resetTestingModule());

  it('không khai template thì giữ nguyên giao diện mặc định', async () => {
    const f = await dung(KhongTemplate);
    const el = f.nativeElement as HTMLElement;

    expect(el.querySelectorAll('.tuy-bien').length).toBe(0);
    // nhãn mặc định vẫn hiện
    expect(el.textContent).toContain('Khối 10');
    expect(el.textContent).toContain('Đại số');
  });

  it('khai template thì MỌI cấp đều dùng nó — kể cả cấp 3', async () => {
    const f = await dung(CoTemplate);
    const el = f.nativeElement as HTMLElement;

    const tuyBien = [...el.querySelectorAll('.tuy-bien')].map((e) => e.textContent?.trim());
    // 4 node: Khối 10 (cấp 1) · Toán, Văn (cấp 2) · Đại số (cấp 3)
    expect(tuyBien.length).toBe(4);
    expect(tuyBien).toContain('TUỲ BIẾN:Khối 10');
    expect(tuyBien).toContain('TUỲ BIẾN:Toán');
    expect(tuyBien).toContain('TUỲ BIẾN:Đại số');
  });

  /**
   * ĐỐI CHỨNG cho ràng buộc (2). Không có phép kiểm này thì một bản sửa quên
   * truyền `nodeTemplate` xuống nhánh đệ quy vẫn xanh — cấp 1 đúng, cấp sâu
   * âm thầm rơi về mặc định.
   */
  it('cấp SÂU NHẤT không còn sót giao diện mặc định', async () => {
    const f = await dung(CoTemplate);
    const el = f.nativeElement as HTMLElement;

    // 'Đại số' là cấp 3; nếu template không xuống tới nơi thì nhãn trần còn đó
    const nhanTran = [...el.querySelectorAll('span.truncate')].map((e) => e.textContent?.trim());
    expect(nhanTran).not.toContain('Đại số');
    expect(el.textContent).toContain('TUỲ BIẾN:Đại số');
  });

  it('template nhận node qua cả $implicit lẫn biến `node`', async () => {
    @Component({
      standalone: true,
      imports: [OlTree],
      template: `
        <ol-tree [nodes]="nodes">
          <ng-template #nodeTemplate let-n let-alias="node">
            <span class="hai-cach">{{ n.label }}|{{ alias.label }}</span>
          </ng-template>
        </ol-tree>
      `,
    })
    class HaiCach {
      nodes = NODES;
    }

    const f = await dung(HaiCach);
    const el = f.nativeElement as HTMLElement;
    const dau = el.querySelector('.hai-cach')?.textContent?.trim();
    expect(dau).toBe('Khối 10|Khối 10');
  });

  /**
   * Ràng buộc (3) — thứ dễ mất nhất khi cho tuỳ biến giao diện.
   */
  describe('ARIA và điều khiển vẫn do lib giữ', () => {
    it('role/aria-level/tabindex còn nguyên khi dùng template', async () => {
      const f = await dung(CoTemplate);
      const el = f.nativeElement as HTMLElement;

      const items = [...el.querySelectorAll('[role="treeitem"]')];
      expect(items.length).toBe(4);
      // aria-level tăng dần theo cấp
      expect(items.map((e) => e.getAttribute('aria-level')).sort()).toEqual(['1', '2', '2', '3']);
      // roving tabindex: đúng MỘT node tabbable
      expect(items.filter((e) => e.getAttribute('tabindex') === '0').length).toBe(1);
    });

    it('nút mở rộng vẫn do lib vẽ, không bị template nuốt', async () => {
      const f = await dung(CoTemplate);
      const el = f.nativeElement as HTMLElement;

      // 'Khối 10' và 'Toán' có con -> mỗi cái một nút mở rộng
      expect(el.querySelectorAll('[role="treeitem"] > button').length).toBe(2);
      expect(el.querySelectorAll('[role="group"]').length).toBe(2);
    });

    /** ĐỐI CHỨNG: bản KHÔNG template phải cho cùng ARIA — template không đổi khung. */
    it('ARIA giống hệt bản không dùng template', async () => {
      const coTpl = await dung(CoTemplate);
      const docCoTpl = [
        ...(coTpl.nativeElement as HTMLElement).querySelectorAll('[role="treeitem"]'),
      ]
        .map((e) => e.getAttribute('aria-level'))
        .sort();
      TestBed.resetTestingModule();

      const khongTpl = await dung(KhongTemplate);
      const docKhong = [
        ...(khongTpl.nativeElement as HTMLElement).querySelectorAll('[role="treeitem"]'),
      ]
        .map((e) => e.getAttribute('aria-level'))
        .sort();

      expect(docCoTpl).toEqual(docKhong);
    });
  });
});
