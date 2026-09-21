import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlTree } from './tree.component';
import type { OlTreeNode } from './tree.types';

/**
 * Spec khoá `ol-tree`.
 *
 * Cây nhận dữ liệu qua `nodes` (model) và dựng đệ quy `ol-tree-node`. Spec
 * khoá: số nút dựng đúng theo dữ liệu, nhánh con chỉ hiện khi `expanded`,
 * biến thể `bordered` đi qua token, và không còn tên màu thô.
 */
describe('OlTree', () => {
  let fixture: ComponentFixture<OlTree>;
  let el: HTMLElement;

  const DATA: OlTreeNode[] = [
    {
      id: 'toan',
      label: 'Toán',
      expanded: true,
      children: [
        { id: 'dai-so', label: 'Đại số' },
        { id: 'hinh-hoc', label: 'Hình học' },
      ],
    },
    {
      id: 'ly',
      label: 'Vật lí',
      expanded: false,
      children: [{ id: 'co-hoc', label: 'Cơ học' }],
    },
    { id: 'hoa', label: 'Hoá học', disabled: true },
  ];

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlTree] }).compileComponents();
    fixture = TestBed.createComponent(OlTree);
    el = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('nodes', DATA);
    fixture.detectChanges();
  });

  it('dựng đúng một nút cho mỗi mục gốc', () => {
    const roots = el.querySelectorAll(':scope > div > ol-tree-node');
    expect(roots.length).toBe(3);
  });

  it('nhánh con chỉ dựng khi mục cha đang mở', () => {
    // Toán mở (2 con) + Vật lí đóng (0 con) + Hoá không có con = 3 + 2 = 5
    expect(el.querySelectorAll('ol-tree-node').length).toBe(5);
  });

  it('nhãn của mọi mục đều hiện ra', () => {
    const text = el.textContent ?? '';
    expect(text).toContain('Toán');
    expect(text).toContain('Đại số');
    expect(text).toContain('Hoá học');
    // Cơ học nằm trong nhánh đang đóng
    expect(text).not.toContain('Cơ học');
  });

  it('bordered=true dựng vỏ khung đi qua token', () => {
    setInputs({ bordered: true });
    const wrapper = el.querySelector('div') as HTMLElement;
    const classes = [...wrapper.classList];

    expect(classes).toContain('border-default');
    // Figma `ol-tree` (#…) bo 6px = `--radius-sm`; `rounded-2xl` là 24px.
    expect(classes).toContain('rounded-sm');
  });

  it('bordered=false thì không dựng vỏ khung', () => {
    const classes = [...(el.querySelector('div') as HTMLElement).classList];
    expect(classes).not.toContain('border-default');
  });

  it('không còn tên màu thô', () => {
    for (const bordered of [false, true]) {
      setInputs({ bordered });
      const rawColors = el.innerHTML.match(
        /\b(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}\b/g,
      );
      expect({ bordered, rawColorNames: rawColors ?? [] }).toEqual({ bordered, rawColorNames: [] });
    }
  });

  /**
   * Điều hướng bàn phím theo chuẩn WAI-ARIA Tree View.
   *
   * Trước 2026-09-16 cây KHÔNG có một `keydown` nào, KHÔNG có ARIA, và MỌI
   * node mang `tabindex="0"` — cây 200 node thì người dùng bàn phím phải Tab
   * 200 lần mới qua được. Figma ghi thẳng: "Focus dùng viền 2px border-focus,
   * BẮT BUỘC cho điều hướng bằng bàn phím."
   */
  describe('điều hướng bàn phím và ARIA', () => {
    const items = () => [...el.querySelectorAll('[role=treeitem]')] as HTMLElement[];
    const labelOf = (n: HTMLElement) => (n.querySelector('span.truncate') ?? n).textContent?.trim();
    const pressKey = (key: string) => {
      const treeEl = el.querySelector('[role=tree]') as HTMLElement;
      treeEl.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      fixture.detectChanges();
    };

    it('vỏ có role=tree, mỗi node role=treeitem, nhánh con role=group', () => {
      expect(el.querySelectorAll('[role=tree]').length).toBe(1);
      expect(items().length).toBe(5);
      // Toán đang mở -> đúng một nhóm con dựng ra
      expect(el.querySelectorAll('[role=group]').length).toBe(1);
    });

    it('ROVING TABINDEX: đúng MỘT node mang tabindex=0', () => {
      const t0 = items().filter((n) => n.getAttribute('tabindex') === '0');
      expect(t0.length).toBe(1);
      expect(labelOf(t0[0])).toBe('Toán');
      // mọi node còn lại phải là -1
      expect(items().filter((n) => n.getAttribute('tabindex') === '-1').length).toBe(4);
    });

    it('aria-expanded CHỈ đặt cho node có con', () => {
      const withChildren = items().filter((n) => n.hasAttribute('aria-expanded'));
      expect(withChildren.length).toBe(2); // Toán (mở) + Vật lí (đóng)
      expect(withChildren.map((n) => n.getAttribute('aria-expanded'))).toEqual(['true', 'false']);
    });

    it('aria-level đếm từ 1, con sâu hơn cha một bậc', () => {
      const levels = items().map((n) => n.getAttribute('aria-level'));
      // Toán(1) · Đại số(2) · Hình học(2) · Vật lí(1) · Hoá(1)
      expect(levels).toEqual(['1', '2', '2', '1', '1']);
    });

    it('ArrowDown / ArrowUp chạy theo thứ tự NHÌN THẤY', () => {
      pressKey('ArrowDown');
      expect(fixture.componentInstance.focusedId()).toBe('dai-so');
      pressKey('ArrowDown');
      expect(fixture.componentInstance.focusedId()).toBe('hinh-hoc');
      pressKey('ArrowUp');
      expect(fixture.componentInstance.focusedId()).toBe('dai-so');
    });

    it('Home / End nhảy đầu cuối', () => {
      pressKey('End');
      expect(fixture.componentInstance.focusedId()).toBe('hoa');
      pressKey('Home');
      expect(fixture.componentInstance.focusedId()).toBe('toan');
    });

    it('ArrowLeft đóng node đang mở, ArrowRight mở lại', () => {
      expect(items().length).toBe(5);
      pressKey('ArrowLeft');
      expect(items().length).toBe(3); // hai con của Toán biến mất
      pressKey('ArrowRight');
      expect(items().length).toBe(5);
    });

    it('ArrowLeft ở node con thì lên CHA', () => {
      pressKey('ArrowDown'); // Đại số
      pressKey('ArrowLeft');
      expect(fixture.componentInstance.focusedId()).toBe('toan');
    });

    it('gõ chữ cái nhảy tới node kế bắt đầu bằng chữ đó', () => {
      pressKey('v'); // Vật lí
      expect(fixture.componentInstance.focusedId()).toBe('ly');
      pressKey('h'); // Hoá học — vòng qua Đại số/Hình học trước
      expect(['hinh-hoc', 'hoa']).toContain(fixture.componentInstance.focusedId());
    });

    it('Enter chọn node đang focus', () => {
      pressKey('ArrowDown'); // Đại số
      pressKey('Enter');
      const selected = items().filter((n) => n.getAttribute('aria-selected') === 'true');
      expect(selected.length).toBe(1);
      expect(labelOf(selected[0])).toBe('Đại số');
    });

    it('node đang focus bị đóng lại thì điểm dừng về node đầu', () => {
      pressKey('ArrowDown'); // Đại số (con của Toán)
      expect(fixture.componentInstance.focusedId()).toBe('dai-so');
      // đóng Toán -> Đại số không còn nhìn thấy
      fixture.componentInstance.handleToggleExpand({ id: 'toan', label: 'Toán' } as OlTreeNode);
      fixture.detectChanges();
      expect(fixture.componentInstance.tabbableId()).toBe('toan');
    });
  });
});
