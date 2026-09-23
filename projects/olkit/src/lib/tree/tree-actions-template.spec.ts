import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlTree } from './tree.component';
import { OlTreeNode } from './tree.types';

/**
 * Spec cho `#actionsTemplate` — nút/hành động ở CUỐI mỗi hàng cây.
 *
 * Khác `#nodeTemplate` ở một điểm quyết định: nó **cộng thêm**, không thay thế.
 * `#nodeTemplate` là all-or-nothing — bật lên thì icon, nhãn, count, badge mặc
 * định biến mất sạch, nên chỉ muốn gắn một nút ở cuối hàng mà phải dùng nó là
 * chép lại thừa bốn thứ.
 *
 * Ba ràng buộc khoá ở đây, mỗi cái ứng một cách hỏng im lặng:
 *
 *  1. **Nội dung mặc định còn nguyên.** Nếu lỡ đặt slot vào nhánh `@else` cạnh
 *     icon/nhãn thì nó vẫn chạy — chỉ hỏng khi người dùng bật `nodeTemplate`.
 *  2. **Hiện ở MỌI cấp.** Cây đệ quy: quên truyền `actionsTemplate` xuống con
 *     thì cấp 1 có nút, cấp 2 trở đi không — nhìn lướt vẫn tưởng chạy đúng.
 *     Đây đúng là lý do không dùng `<ng-content>` cho việc này.
 *  3. **Dùng chung được với `#nodeTemplate`.** Hai template độc lập, đúng nếp
 *     `ol-select` có `optionTemplate` + `labelTemplate`.
 */
const NODES: OlTreeNode[] = [
  {
    id: 'a',
    label: 'Khối 10',
    icon: 'folder',
    count: 3,
    badge: 'Mới',
    expanded: true,
    children: [
      {
        id: 'a1',
        label: 'Toán',
        expanded: true,
        children: [{ id: 'a1x', label: 'Đại số' }],
      },
    ],
  },
];

@Component({
  standalone: true,
  imports: [OlTree],
  template: `
    <ol-tree [nodes]="nodes">
      <ng-template #actionsTemplate let-node>
        <button type="button" class="action-btn">Sửa {{ node.label }}</button>
      </ng-template>
    </ol-tree>
  `,
})
class ActionsOnly {
  nodes = NODES;
}

/** Cả hai template cùng lúc — trường hợp dễ vỡ nhất. */
@Component({
  standalone: true,
  imports: [OlTree],
  template: `
    <ol-tree [nodes]="nodes">
      <ng-template #nodeTemplate let-node>
        <span class="custom-body">TỰ VẼ:{{ node.label }}</span>
      </ng-template>
      <ng-template #actionsTemplate let-node>
        <button type="button" class="action-btn">Sửa {{ node.label }}</button>
      </ng-template>
    </ol-tree>
  `,
})
class BothTemplates {
  nodes = NODES;
}

@Component({
  standalone: true,
  imports: [OlTree],
  template: `<ol-tree [nodes]="nodes" />`,
})
class WithoutActions {
  nodes = NODES;
}

/** Đọc mọi khoá của ngữ cảnh để kiểm cả năm cái cùng lúc. */
@Component({
  standalone: true,
  imports: [OlTree],
  template: `
    <ol-tree [nodes]="nodes">
      <ng-template
        #actionsTemplate
        let-node
        let-n="node"
        let-level="level"
        let-selected="selected"
        let-expanded="expanded"
      >
        <span class="ctx-dump"
          >{{ node.id }}|{{ n.id }}|{{ level }}|{{ selected }}|{{ expanded }}</span
        >
      </ng-template>
    </ol-tree>
  `,
})
class ReadsContext {
  nodes: OlTreeNode[] = [
    {
      id: 'goc',
      label: 'Gốc',
      expanded: true,
      selected: true,
      children: [{ id: 'con', label: 'Con' }],
    },
  ];
}

describe('ol-tree — #actionsTemplate', () => {
  const build = async <T>(t: new () => T): Promise<ComponentFixture<T>> => {
    await TestBed.configureTestingModule({ imports: [t as never] }).compileComponents();
    const f = TestBed.createComponent(t);
    f.detectChanges();
    return f;
  };

  const el = (f: ComponentFixture<unknown>) => f.nativeElement as HTMLElement;

  afterEach(() => TestBed.resetTestingModule());

  it('không khai thì KHÔNG dựng gì thêm — đối chứng âm', async () => {
    const f = await build(WithoutActions);

    expect(el(f).querySelectorAll('.action-btn').length).toBe(0);
    // ĐỐI CHỨNG DƯƠNG: cây vẫn dựng bình thường, không phải test đo nhầm chỗ
    expect(el(f).querySelectorAll('[role=treeitem]').length).toBeGreaterThan(0);
  });

  /**
   * Ràng buộc 1: đây chính là lý do `#actionsTemplate` tồn tại. Nếu nó chỉ
   * làm được đúng việc của `#nodeTemplate` thì không đáng thêm một API.
   */
  it('GIỮ NGUYÊN nội dung mặc định: icon · nhãn · count · badge', async () => {
    const f = await build(ActionsOnly);
    const text = el(f).textContent ?? '';

    expect(el(f).querySelectorAll('.action-btn').length).toBeGreaterThan(0);
    expect(text).toContain('Khối 10'); // nhãn
    expect(text).toContain('(3)'); // count
    expect(text).toContain('Mới'); // badge
    expect(el(f).querySelector('ol-icon')).toBeTruthy(); // icon
  });

  /**
   * Ràng buộc 2. Cây có 3 cấp: Khối 10 > Toán > Đại số, cả ba đều đang mở.
   * Thiếu dòng truyền xuống con thì con số này là 1 chứ không phải 3.
   */
  it('hiện ở MỌI cấp của cây đệ quy, kể cả cấp 3', async () => {
    const f = await build(ActionsOnly);

    const rows = el(f).querySelectorAll('[role=treeitem]');
    const buttons = el(f).querySelectorAll('.action-btn');

    expect(rows.length).toBe(3);
    expect(buttons.length).toBe(3);

    // Cấp sâu nhất phải có nút mang đúng nhãn của nó
    expect([...buttons].map((b) => b.textContent?.trim())).toContain('Sửa Đại số');
  });

  /**
   * Ràng buộc 3 — ca dễ vỡ nhất. Đặt slot vào trong nhánh `@else` thì test này
   * đỏ còn hai test trên vẫn xanh.
   */
  it('dùng CHUNG được với #nodeTemplate — nút không bị nuốt', async () => {
    const f = await build(BothTemplates);

    // nội dung do người dùng vẽ
    expect(el(f).querySelectorAll('.custom-body').length).toBe(3);
    // nút vẫn còn, đủ cả ba cấp
    expect(el(f).querySelectorAll('.action-btn').length).toBe(3);
    // và nội dung mặc định đã nhường chỗ, đúng như nodeTemplate quy định
    expect(el(f).textContent).not.toContain('Mới');
  });

  it('ngữ cảnh mang đủ node · level · selected · expanded', async () => {
    const f = await build(ReadsContext);
    const rendered = [...el(f).querySelectorAll('.ctx-dump')].map((s) => s.textContent?.trim());

    // node gốc: cấp 0, đang chọn, đang mở
    expect(rendered).toContain('goc|goc|0|true|true');
    // node con: cấp 1, chưa chọn, chưa mở
    expect(rendered).toContain('con|con|1|false|false');
  });

  /**
   * ARIA là thứ `tree-template.spec.ts` đã khoá cho `nodeTemplate`; khoá lại ở
   * đây vì slot mới nằm TRONG thẻ `role="treeitem"`, chèn sai chỗ là hỏng.
   */
  it('không phá ARIA: role · aria-level còn nguyên', async () => {
    const f = await build(BothTemplates);
    const rows = [...el(f).querySelectorAll('[role=treeitem]')];

    expect(rows.map((r) => r.getAttribute('aria-level'))).toEqual(['1', '2', '3']);
  });
});
