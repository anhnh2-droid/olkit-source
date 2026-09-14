import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToggleInputComponent } from './toggle-input.component';

/**
 * Spec khoá `ol-toggle-input` theo Figma #1149:54457.
 *
 * Khoá theo TÊN TOKEN và khoảng cách đo được, không khoá hex: thẻ đệm 16px
 * (`p-4`), bo 12px (`rounded-md`), nền `bg-neutral-primary-soft`, viền
 * `border-default`. Công tắc cách chữ 10px (`gap-2.5`) khi đứng trái, 64px
 * (`gap-16`) khi đứng phải.
 */
describe('ToggleInputComponent — Figma ol-toggle-input', () => {
  let fixture: ComponentFixture<ToggleInputComponent>;
  let el: HTMLElement;

  const card = () => el.querySelector('div') as HTMLElement;
  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ToggleInputComponent] }).compileComponents();
    fixture = TestBed.createComponent(ToggleInputComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('thẻ dùng đúng token nền, viền, bo và đệm của Figma', () => {
    expect([...card().classList]).toEqual(
      expect.arrayContaining([
        'rounded-md',
        'border',
        'border-default',
        'bg-neutral-primary-soft',
        'p-4',
      ]),
    );
  });

  it('Type=Default — công tắc bên trái, cách chữ 10px', () => {
    const classes = [...card().classList];
    expect(classes).toContain('gap-2.5');
    expect(classes).toContain('items-start');

    const first = card().firstElementChild as HTMLElement;
    expect(first.tagName.toLowerCase()).toBe('ol-toggle');
  });

  it('togglePosition=end — công tắc sang phải, cách chữ 64px', () => {
    setInputs({ togglePosition: 'end' });

    expect([...card().classList]).toContain('gap-16');
    expect([...card().classList]).not.toContain('gap-2.5');

    const last = card().lastElementChild as HTMLElement;
    expect(last.tagName.toLowerCase()).toBe('ol-toggle');
    expect((card().firstElementChild as HTMLElement).tagName.toLowerCase()).not.toBe('ol-toggle');
  });

  it('align=center — Figma variant Settings canh giữa theo chiều dọc', () => {
    setInputs({ align: 'center' });

    expect([...card().classList]).toContain('items-center');
    expect([...card().classList]).not.toContain('items-start');
  });

  /** Nhãn và gợi ý dùng lại ol-label/ol-helper chứ không dựng khối chữ thứ tư. */
  it('nhãn và gợi ý đi qua ol-label và ol-helper', () => {
    setInputs({ label: 'Bản tin hàng tuần', helper: 'Bật công tắc để nhận thông báo' });

    expect(el.querySelector('ol-label')?.textContent).toContain('Bản tin hàng tuần');
    expect(el.querySelector('ol-helper')?.textContent).toContain('Bật công tắc để nhận thông báo');
  });

  it('gợi ý dùng cỡ base (14px) như Figma, không phải 12px của biểu mẫu', () => {
    setInputs({ helper: 'Bật công tắc để nhận thông báo' });

    const p = el.querySelector('ol-helper p') as HTMLElement;
    expect([...p.classList]).toContain('text-sm');
    expect([...p.classList]).not.toContain('text-xs');
  });

  /**
   * Phải khoanh vùng trong `ol-label`: `ol-toggle` bọc toàn bộ nội dung của nó
   * trong một `<label>` không mang `for`, nên `querySelector('label')` trần sẽ
   * bắt trúng thẻ đó và bài kiểm luôn sai.
   */
  it('inputId nối nhãn với ô đánh dấu', () => {
    setInputs({ label: 'Bản tin', inputId: 'tg-1' });
    expect(el.querySelector('ol-label label')?.getAttribute('for')).toBe('tg-1');
  });

  it('icon rỗng thì không render ol-icon-shape', () => {
    expect(el.querySelector('ol-icon-shape')).toBeNull();

    setInputs({ icon: 'document-text' });
    expect(el.querySelector('ol-icon-shape')).not.toBeNull();
  });

  /**
   * `ol-toggle` lái ô đánh dấu bằng `ngModel`, mà `ngModel` ghi xuống DOM ở
   * vòng microtask sau — `detectChanges()` không đủ, phải chờ `whenStable`.
   */
  it('checked là model hai chiều', async () => {
    expect(fixture.componentInstance.checked()).toBe(false);
    expect((el.querySelector('input[type=checkbox]') as HTMLInputElement).checked).toBe(false);

    setInputs({ checked: true });
    await fixture.whenStable();
    expect((el.querySelector('input[type=checkbox]') as HTMLInputElement).checked).toBe(true);
  });

  it('disabled truyền xuống ô đánh dấu', async () => {
    setInputs({ disabled: true });
    await fixture.whenStable();
    expect((el.querySelector('input[type=checkbox]') as HTMLInputElement).disabled).toBe(true);
  });

  it('không còn tên màu thô', () => {
    setInputs({ label: 'Bản tin', helper: 'Mô tả', icon: 'document-text' });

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
