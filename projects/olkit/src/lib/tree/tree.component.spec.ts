import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TreeComponent } from './tree.component';
import type { OlTreeNode } from './tree.types';

/**
 * Spec khoá `ol-tree`.
 *
 * Cây nhận dữ liệu qua `nodes` (model) và dựng đệ quy `ol-tree-node`. Spec
 * khoá: số nút dựng đúng theo dữ liệu, nhánh con chỉ hiện khi `expanded`,
 * biến thể `bordered` đi qua token, và không còn tên màu thô.
 */
describe('TreeComponent', () => {
  let fixture: ComponentFixture<TreeComponent>;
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
    await TestBed.configureTestingModule({ imports: [TreeComponent] }).compileComponents();
    fixture = TestBed.createComponent(TreeComponent);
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
      expect({ bordered, mauTho: rawColors ?? [] }).toEqual({ bordered, mauTho: [] });
    }
  });
});
