import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SeparatorComponent } from './separator.component';

/**
 * `ol-separator` chưa có node Figma — spec khoá quyết định của mã, không khoá
 * thiết kế. Điều đáng khoá nhất: MỘT token `bg-default` cho mọi hướng. Trước
 * khi có component này, kẻ dọc được dựng tay ở bốn chỗ với ba token khác nhau.
 */
describe('SeparatorComponent — ol-separator', () => {
  let fixture: ComponentFixture<SeparatorComponent>;
  let el: HTMLElement;

  const sep = () => el.querySelector('[role=separator]') as HTMLElement;
  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SeparatorComponent] }).compileComponents();
    fixture = TestBed.createComponent(SeparatorComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mặc định nằm ngang, dày 1px, dùng token bg-default', () => {
    expect([...sep().classList]).toEqual(expect.arrayContaining(['h-px', 'w-full', 'bg-default']));
    expect(sep().getAttribute('aria-orientation')).toBe('horizontal');
  });

  it('bản dọc đổi trục nhưng GIỮ NGUYÊN token màu', () => {
    setInputs({ orientation: 'vertical' });

    const classes = [...sep().classList];
    expect(classes).toEqual(expect.arrayContaining(['w-px', 'self-stretch', 'bg-default']));
    expect(classes).not.toContain('h-px');
    expect(sep().getAttribute('aria-orientation')).toBe('vertical');
  });

  it('bản dọc có chiều cao tối thiểu để không biến mất trong khung chưa có cao', () => {
    setInputs({ orientation: 'vertical' });
    expect([...sep().classList]).toContain('min-h-4');
  });

  it('có chữ thì cắt đường kẻ làm đôi, chữ nằm giữa', () => {
    setInputs({ label: 'hoặc' });

    const lines = el.querySelectorAll('.h-px');
    expect(lines.length).toBe(2);

    const text = [...el.querySelectorAll('span')].find((s) => s.textContent?.trim() === 'hoặc');
    expect(text).toBeTruthy();
    expect([...text!.classList]).toEqual(expect.arrayContaining(['text-xs', 'text-body-subtle']));
  });

  it('chữ đổ vào aria-label để bộ đọc màn hình biết đường ngăn này chia cái gì', () => {
    setInputs({ label: 'hoặc' });
    expect(sep().getAttribute('aria-label')).toBe('hoặc');
  });

  /** Figma không có node nào, nhưng chữ chỉ chen được vào đường NGANG. */
  it('bản dọc bỏ qua chữ, không dựng bố cục ba phần', () => {
    setInputs({ orientation: 'vertical', label: 'hoặc' });

    expect(el.textContent?.trim()).toBe('');
    expect(el.querySelectorAll('.h-px').length).toBe(0);
  });

  it('không còn tên màu thô', () => {
    setInputs({ label: 'hoặc' });

    const rawColors = [...el.querySelectorAll('*')]
      .flatMap((n) => [...n.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(rawColors)]).toEqual([]);
  });
});
