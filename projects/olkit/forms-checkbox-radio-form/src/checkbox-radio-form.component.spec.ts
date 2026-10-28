import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlCheckboxRadioForm } from './checkbox-radio-form.component';

/**
 * Spec khoá `ol-checkbox-radio-form` theo Figma #1149:54726.
 *
 * Khoá theo TÊN TOKEN, không khoá hex: 53 variant Figma là 18 `Type` × 3
 * `Status`, mà `Status` chỉ là ba trạng thái CSS. Spec kiểm từng trục bật/tắt
 * được độc lập, cộng ba trạng thái nền/viền.
 */
describe('OlCheckboxRadioForm — Figma ol-checkbox-radio-form', () => {
  let fixture: ComponentFixture<OlCheckboxRadioForm>;
  let el: HTMLElement;

  const card = () => el.firstElementChild as HTMLElement;
  const nativeInput = () => el.querySelector('input') as HTMLInputElement;
  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlCheckboxRadioForm],
    }).compileComponents();
    fixture = TestBed.createComponent(OlCheckboxRadioForm);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('shape=card — đệm 16px, bo 12px, viền 1px theo Figma', () => {
    setInputs({ label: 'Bản tin hằng tuần' });
    const classes = [...card().classList];
    expect(classes).toEqual(expect.arrayContaining(['p-4', 'rounded-md', 'border', 'gap-2.5']));
  });

  /** Figma bo 12px = `--radius-md`. `rounded-xl` là 24px, gấp đôi. */
  it('KHÔNG dùng rounded-xl — 24px, sai gấp đôi so với Figma', () => {
    setInputs({ label: 'x' });
    expect([...card().classList]).not.toContain('rounded-xl');
  });

  it('Status=Initial — nền bg-neutral-primary-soft, viền border-default', () => {
    setInputs({ label: 'x' });
    const classes = [...card().classList];
    expect(classes).toContain('bg-neutral-primary-soft');
    expect(classes).toContain('border-default');
  });

  it('Status=Hover — đổi nền/viền qua biến thể hover, không phải class tĩnh', () => {
    setInputs({ label: 'x' });
    const classes = [...card().classList];
    expect(classes).toContain('hover:bg-neutral-secondary-medium');
    expect(classes).toContain('hover:border-default-medium');
  });

  it('Status=Checked — nền bg-brand-softer, viền border-brand-subtle', () => {
    setInputs({ label: 'x', checked: true });
    const classes = [...card().classList];
    expect(classes).toContain('bg-brand-softer');
    expect(classes).toContain('border-brand-subtle');
    expect(classes).not.toContain('bg-neutral-primary-soft');
  });

  /**
   * Đã chọn thì KHÔNG được còn biến thể hover đổi nền — hai luật cùng đặt
   * `background-color`, thắng thua theo thứ tự luật CSS chứ không theo thứ tự
   * class, nên rê chuột lên thẻ đã chọn sẽ nhấp nháy về màu trung tính.
   */
  it('đã chọn thì gỡ hết biến thể hover đổi nền', () => {
    setInputs({ label: 'x', checked: true });
    const hoverBg = [...card().classList].filter((c) => c.startsWith('hover:bg-'));
    expect(hoverBg).toEqual([]);
  });

  it('shape=bare — không viền, không đệm, không nền', () => {
    setInputs({ label: 'x', shape: 'bare' });
    const classes = [...card().classList];
    expect(classes).not.toContain('border');
    expect(classes).not.toContain('p-4');
    expect(classes).not.toContain('bg-neutral-primary-soft');
  });

  /** Figma `Type=Simple` là 80x36, đệm 8/12 — không phải đệm 16px của thẻ lớn. */
  it('shape=chip — đệm 8/12, canh giữa, KHÔNG dùng p-4 của thẻ lớn', () => {
    setInputs({ label: 'Ngữ văn', control: 'none', shape: 'chip' });
    const classes = [...card().classList];
    expect(classes).toEqual(
      expect.arrayContaining(['px-3', 'py-2', 'justify-center', 'rounded-md']),
    );
    expect(classes).not.toContain('p-4');
  });

  it('shape=pill — ô tròn 36px, Figma Only Icon / Only text', () => {
    setInputs({ icon: 'star', shape: 'pill' });
    const classes = [...card().classList];
    expect(classes).toEqual(expect.arrayContaining(['size-9', 'rounded-full', 'justify-center']));
  });

  it('control=checkbox dựng input type=checkbox, control=radio dựng type=radio', () => {
    setInputs({ label: 'x' });
    expect(nativeInput().type).toBe('checkbox');

    setInputs({ control: 'radio' });
    expect(nativeInput().type).toBe('radio');
  });

  it('control=radio — ô là hình tròn, checkbox — ô vuông bo nhẹ', () => {
    setInputs({ label: 'x', control: 'radio' });
    let box = el.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect([...box.classList]).toContain('rounded-full');

    setInputs({ control: 'checkbox' });
    box = el.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect([...box.classList]).toContain('rounded-xs');
  });

  it('control=none — vẫn có input để biểu mẫu thấy, nhưng không vẽ ô', () => {
    setInputs({ label: 'Ngữ văn', control: 'none' });
    expect(nativeInput()).not.toBeNull();
    expect(el.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it('controlPosition đổi chỗ ô so với phần nội dung', () => {
    setInputs({ label: 'x', controlPosition: 'start' });
    let kids = [...card().children].map((n) => n.tagName.toLowerCase());
    expect(kids.indexOf('span')).toBeLessThan(kids.indexOf('div'));

    setInputs({ controlPosition: 'end' });
    kids = [...card().children].map((n) => n.tagName.toLowerCase());
    expect(kids.indexOf('span')).toBeGreaterThan(kids.indexOf('div'));
  });

  it('layout=vertical xếp phần dẫn đầu TRÊN chữ, horizontal xếp BÊN chữ', () => {
    setInputs({ label: 'x', icon: 'star', layout: 'vertical' });
    let body = card().querySelector('div') as HTMLElement;
    expect([...body.classList]).toContain('flex-col');

    setInputs({ layout: 'horizontal' });
    body = card().querySelector('div') as HTMLElement;
    expect([...body.classList]).toContain('flex-row');
  });

  it('iconBoxed bọc icon trong ol-icon-shape, không bọc thì là ol-icon trần', () => {
    setInputs({ label: 'x', icon: 'star', iconBoxed: true });
    expect(el.querySelector('ol-icon-shape')).not.toBeNull();

    setInputs({ iconBoxed: false });
    expect(el.querySelector('ol-icon-shape')).toBeNull();
    expect(el.querySelector('ol-icon')).not.toBeNull();
  });

  it('không truyền icon thì không render phần dẫn đầu', () => {
    setInputs({ label: 'x' });
    expect(el.querySelector('ol-icon')).toBeNull();
    expect(el.querySelector('ol-icon-shape')).toBeNull();
  });

  it('dùng lại ol-label và ol-helper, không dựng nhãn riêng', () => {
    setInputs({ label: 'Ghi nhớ đăng nhập', helper: 'Lưu thông tin cho lần sau' });
    expect(el.querySelector('ol-label')).not.toBeNull();
    expect(el.querySelector('ol-helper')).not.toBeNull();
  });

  /** Figma `ol-label-choice` variant `With number` — số đếm cuối nhãn. */
  it('number đổ xuống ol-label', () => {
    setInputs({ label: 'Sản phẩm', number: 3 });
    expect(el.querySelector('ol-label')?.textContent).toContain('3');
  });

  it('bấm thẻ thì chọn/bỏ chọn và bắn changed', () => {
    setInputs({ label: 'x' });
    const changes: boolean[] = [];
    fixture.componentInstance.changed.subscribe((v) => changes.push(v));

    card().click();
    fixture.detectChanges();
    expect(fixture.componentInstance.checked()).toBe(true);

    card().click();
    fixture.detectChanges();
    expect(fixture.componentInstance.checked()).toBe(false);
    expect(changes).toEqual([true, false]);
  });

  /** Ô tròn đã chọn thì bấm lại không bỏ chọn — đúng lối radio của trình duyệt. */
  it('radio đã chọn thì bấm lại không bỏ chọn', () => {
    setInputs({ label: 'x', control: 'radio', checked: true });
    card().click();
    fixture.detectChanges();
    expect(fixture.componentInstance.checked()).toBe(true);
  });

  it('disabled thì bấm không ăn và con trỏ báo khoá', () => {
    setInputs({ label: 'x', disabled: true });
    card().click();
    fixture.detectChanges();
    expect(fixture.componentInstance.checked()).toBe(false);
    expect([...card().classList]).toEqual(
      expect.arrayContaining(['cursor-not-allowed', 'opacity-60']),
    );
  });

  it('disabled thì KHÔNG có biến thể hover — thẻ khoá mà vẫn đổi màu là sai', () => {
    setInputs({ label: 'x', disabled: true });
    expect([...card().classList].filter((c) => c.startsWith('hover:'))).toEqual([]);
  });

  it('inputId đổ vào id của ô nhập và vào for của nhãn', () => {
    setInputs({ label: 'x', inputId: 'chon-1' });
    expect(nativeInput().id).toBe('chon-1');
    expect(el.querySelector('label')?.getAttribute('for')).toBe('chon-1');
  });

  it('name và value đổ xuống ô nhập để nhóm radio hoạt động', () => {
    setInputs({ label: 'x', control: 'radio', name: 'mon', value: 'toan' });
    expect(nativeInput().name).toBe('mon');
    expect(nativeInput().value).toBe('toan');
  });

  it('không còn tên màu thô', () => {
    setInputs({ label: 'x', helper: 'y', icon: 'star', checked: true });
    const raw = [...el.querySelectorAll('*')]
      .flatMap((n) => [...n.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(raw)]).toEqual([]);
  });
});

/**
 * Dấu tích dùng chung (`#mark`) chỉ render khi `checked`, và nền ô lúc đó là
 * `bg-brand` ĐẶC. Không khai `color` thì `ol-icon` lấy mặc định `"current"` →
 * kế thừa `text-body` (#4A5565) → tương phản **1.27**, icon tàng hình.
 *
 * Đo `/checkbox-radio`: 13 icon của component này dính lỗi, cùng họ với 6 chỗ
 * trong `ol-checkbox`.
 */
describe('OlCheckboxRadioForm — dấu tích trên nền brand phải trắng', () => {
  it('checked + control=checkbox: icon khai color="white"', () => {
    const f = TestBed.createComponent(OlCheckboxRadioForm);
    f.componentRef.setInput('checked', true);
    f.componentRef.setInput('control', 'checkbox');
    f.detectChanges();
    const ic = f.debugElement
      .queryAll(By.css('ol-icon'))
      .map((d) => (d.componentInstance as { color: () => string }).color());
    // ĐỐI CHỨNG DƯƠNG: phải có icon để đo
    expect(ic.length).toBeGreaterThan(0);
    expect(ic).toContain('white');
    expect(ic.filter((c) => c === 'current')).toEqual([]);
  });
});
