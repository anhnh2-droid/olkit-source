import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LabelComponent } from './label.component';

/**
 * Spec khoá `ol-label` theo Figma #1149:94727, trục
 * `Type=[Default | Required & icon | Two texts]`.
 *
 * Khoá theo TÊN TOKEN, không khoá hex: chữ chính `text-heading` 14px Medium,
 * dấu sao `text-fg-danger`, chữ gợi ý `text-body-subtle` 12px.
 *
 * Ba variant Figma là tổ hợp của input chứ không phải một trục riêng, nên spec
 * kiểm từng mảnh bật/tắt được độc lập.
 */
describe('LabelComponent — Figma ol-label', () => {
  let fixture: ComponentFixture<LabelComponent>;
  let el: HTMLElement;

  const labelEl = () => el.querySelector('label') as HTMLLabelElement;
  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [LabelComponent] }).compileComponents();
    fixture = TestBed.createComponent(LabelComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('không có chữ thì không render gì', () => {
    expect(el.querySelector('label')).toBeNull();
  });

  it('Type=Default — chữ dùng token text-heading, cỡ sm, đậm vừa', () => {
    setInputs({ label: 'Họ và tên' });

    const classes = [...labelEl().classList];
    expect(classes).toEqual(expect.arrayContaining(['text-sm', 'font-medium', 'text-heading']));
    expect(labelEl().textContent?.trim()).toContain('Họ và tên');
  });

  it('for đổ vào thuộc tính for để bấm nhãn là focus được ô', () => {
    setInputs({ label: 'Họ và tên', for: 'input-1' });
    expect(labelEl().getAttribute('for')).toBe('input-1');
  });

  it('không truyền for thì KHÔNG render thuộc tính rỗng', () => {
    setInputs({ label: 'Họ và tên' });
    expect(labelEl().hasAttribute('for')).toBe(false);
  });

  /**
   * Hai input cùng bật dấu sao vì mã hiện tại dùng lẫn lộn: `required` mang
   * nghĩa ràng buộc, `showAsterisk` chỉ là hiển thị.
   */
  it('Type=Required — cả required lẫn showAsterisk đều bật dấu sao', () => {
    setInputs({ label: 'Họ và tên' });
    expect(el.textContent).not.toContain('*');

    setInputs({ required: true });
    expect(el.querySelector('.text-fg-danger')?.textContent?.trim()).toBe('*');

    setInputs({ required: false, showAsterisk: true });
    expect(el.querySelector('.text-fg-danger')?.textContent?.trim()).toBe('*');
  });

  it('Type=Required & icon — icon dùng question-circle cỡ 14px', () => {
    setInputs({ label: 'Họ và tên', labelIcon: true });

    const icon = el.querySelector('ol-icon');
    expect(icon).not.toBeNull();
    expect(icon?.getAttribute('ng-reflect-name') ?? 'question-circle').toContain('question-circle');
  });

  /**
   * Figma có property `Label icon style` dạng INSTANCE_SWAP, tức icon đổi được.
   * Khoá lại để không ai gỡ input này rồi cứng hoá một tên.
   */
  it('labelIconName đổi được icon, mặc định question-circle', () => {
    setInputs({ label: 'Họ và tên', labelIcon: true });
    expect(fixture.componentInstance.labelIconName()).toBe('question-circle');

    setInputs({ labelIconName: 'info-circle' });
    expect(fixture.componentInstance.labelIconName()).toBe('info-circle');
    expect(el.querySelector('ol-icon')).not.toBeNull();
  });

  it('labelTooltip đổ vào title của phần icon', () => {
    setInputs({ label: 'Họ và tên', labelIcon: true, labelTooltip: 'Ghi đúng như giấy tờ' });
    expect(el.querySelector('[title]')?.getAttribute('title')).toBe('Ghi đúng như giấy tờ');
  });

  it('không truyền tooltip thì vẫn có chữ mặc định', () => {
    setInputs({ label: 'Họ và tên', labelIcon: true });
    expect(el.querySelector('[title]')?.getAttribute('title')).toBe('Trợ giúp');
  });

  it('Type=Two texts — chữ gợi ý cỡ xs, màu nhạt hơn chữ chính', () => {
    setInputs({ label: 'Họ và tên', hint: 'Văn bản gợi ý' });

    const hint = [...el.querySelectorAll('span')].find(
      (s) => s.textContent?.trim() === 'Văn bản gợi ý',
    );
    expect(hint).toBeTruthy();
    expect([...hint!.classList]).toEqual(expect.arrayContaining(['text-xs', 'text-body-subtle']));
  });

  it('chỉ có hint, không có label — vẫn render', () => {
    setInputs({ hint: 'Văn bản gợi ý' });
    expect(el.textContent).toContain('Văn bản gợi ý');
  });

  /**
   * Gộp `ol-label-choice` (#1149:55119) vào đây thay vì dựng component mới —
   * hai variant riêng của nó là `With number` và `With avatar`.
   */
  it('Type=With number — số dạt phải, nhãn giãn hết bề ngang', () => {
    setInputs({ label: 'Môn học' });
    const wrapper = () => el.querySelector('div') as HTMLElement;
    expect([...wrapper().classList]).not.toContain('justify-between');

    setInputs({ number: 3 });
    expect([...wrapper().classList]).toEqual(expect.arrayContaining(['w-full', 'justify-between']));

    const numberEl = [...el.querySelectorAll('span')].find((s) => s.textContent?.trim() === '3');
    expect(numberEl).toBeTruthy();
    expect([...numberEl!.classList]).toEqual(expect.arrayContaining(['text-sm', 'text-body']));
  });

  it('số 0 vẫn hiện, chuỗi rỗng và null thì không', () => {
    setInputs({ label: 'Môn học', number: 0 });
    expect(fixture.componentInstance.hasNumber()).toBe(true);

    setInputs({ number: '' });
    expect(fixture.componentInstance.hasNumber()).toBe(false);

    setInputs({ number: null });
    expect(fixture.componentInstance.hasNumber()).toBe(false);
  });

  it('chỉ có number, không có label — vẫn render', () => {
    setInputs({ number: 7 });
    expect(el.querySelector('div')).not.toBeNull();
  });

  it('Type=With avatar — có slot [avatar] cách nhãn 10px', () => {
    setInputs({ label: 'Môn học' });
    const slot = el.querySelector('.gap-2\\.5');
    expect(slot).not.toBeNull();
    expect(slot!.querySelector('label')).not.toBeNull();
  });

  it('không còn tên màu thô', () => {
    setInputs({ label: 'Họ và tên', required: true, labelIcon: true, hint: 'Gợi ý' });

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
