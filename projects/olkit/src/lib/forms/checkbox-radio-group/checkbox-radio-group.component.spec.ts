import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckboxRadioGroupComponent } from './checkbox-radio-group.component';

/**
 * Spec khoá `ol-checkbox-radio-group` theo Figma #1149:55022 — khung xếp, cách
 * nhau 16px. Figma khai đúng một trục `Type` và không property nào khác, nên
 * spec chỉ khoá phần component hoá được: hướng xếp, số cột, vai trò nhóm.
 */
describe('CheckboxRadioGroupComponent — Figma ol-checkbox-radio-group', () => {
  let fixture: ComponentFixture<CheckboxRadioGroupComponent>;
  let el: HTMLElement;

  const list = () => el.querySelector('[role]') as HTMLElement;
  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckboxRadioGroupComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(CheckboxRadioGroupComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mặc định xếp dọc, cách nhau 16px như Figma', () => {
    expect([...list().classList]).toEqual(expect.arrayContaining(['flex', 'flex-col', 'gap-4']));
  });

  it('layout=row xếp ngang và xuống dòng được', () => {
    setInputs({ layout: 'row' });
    expect([...list().classList]).toEqual(expect.arrayContaining(['flex', 'flex-wrap', 'gap-4']));
  });

  it('layout=grid mặc định 2 cột — Figma Big cards grid', () => {
    setInputs({ layout: 'grid' });
    expect([...list().classList]).toEqual(expect.arrayContaining(['grid', 'grid-cols-2', 'gap-4']));
  });

  /**
   * Tên class phải nguyên văn trong mã. Ghép `grid-cols-${n}` lúc chạy thì
   * Tailwind không sinh luật nào — class có trong DOM mà không có CSS.
   */
  it('columns đổi được, và mọi giá trị hợp lệ đều có class viết nguyên văn', () => {
    for (const n of [1, 2, 3, 4, 5, 6]) {
      setInputs({ layout: 'grid', columns: n });
      expect([...list().classList]).toContain(`grid-cols-${n}`);
    }
  });

  it('số cột ngoài bảng thì lùi về 2 chứ không sinh class rỗng', () => {
    setInputs({ layout: 'grid', columns: 99 });
    const cols = [...list().classList].filter((c) => c.startsWith('grid-cols-'));
    expect(cols).toEqual(['grid-cols-2']);
  });

  it('không có label thì không render tiêu đề, nhưng vẫn giữ vai trò nhóm', () => {
    expect(el.querySelector('p')).toBeNull();
    expect(list().getAttribute('role')).toBe('group');
  });

  it('có label thì render tiêu đề và đổ vào aria-label', () => {
    setInputs({ label: 'Chọn môn học' });
    expect(el.querySelector('p')?.textContent?.trim()).toBe('Chọn môn học');
    expect(list().getAttribute('aria-label')).toBe('Chọn môn học');
  });

  it('role=radiogroup khi chỉ chọn được một', () => {
    setInputs({ role: 'radiogroup' });
    expect(list().getAttribute('role')).toBe('radiogroup');
  });

  it('không còn tên màu thô', () => {
    setInputs({ label: 'x', layout: 'grid' });
    const raw = [...el.querySelectorAll('*')]
      .flatMap((n) => [...n.classList])
      .filter((c) => /^(?:bg|text|border)-(?:gray|red|green|blue|slate|amber)-\d{2,3}$/.test(c));
    expect([...new Set(raw)]).toEqual([]);
  });
});
