import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckboxComponent } from './checkbox.component';

/**
 * Khoá theo Figma `ol-checkbox` (13 variant, Type × Size × Status × Checked).
 * Ô đánh dấu: 16×16px, bo góc 4px.
 *   Initial   nền bg-white     · viền border-default-strong #E5E7EB
 *   Checked   nền bg-brand     #2B4182 · viền border-brand
 *   Disabled  nền #F9FAFB      · viền border-light #F3F4F6
 */
describe('CheckboxComponent', () => {
  let fixture: ComponentFixture<CheckboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CheckboxComponent] }).compileComponents();
    fixture = TestBed.createComponent(CheckboxComponent);
  });

  /** Ô vuông đánh dấu (không phải khung bọc ngoài). */
  const o = () =>
    (fixture.nativeElement as HTMLElement).querySelector(
      'div.border.flex.items-center.justify-center',
    ) as HTMLElement;

  it('bo góc 4px — rounded-xs, không phải rounded (8px)', () => {
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('rounded-xs')).toBe(true);
    expect(cls.contains('rounded')).toBe(false);
  });

  it('kích thước 16px ở size mặc định', () => {
    fixture.detectChanges();
    expect(o().classList.contains('w-4')).toBe(true);
    expect(o().classList.contains('h-4')).toBe(true);
  });

  it('chưa chọn — nền trắng, viền token border-default-strong', () => {
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('bg-white')).toBe(true);
    // Figma Initial: strokes = border-default-strong (#E5E7EB sáng / #4A5565 tối)
    expect(cls.contains('border-default-strong')).toBe(true);
    expect(cls.contains('border-gray-300')).toBe(false);
  });

  it('đã chọn — nền và viền token brand', () => {
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    const cls = o().classList;
    // Figma Checked: fills = bg-brand, strokes = border-brand
    expect(cls.contains('bg-brand')).toBe(true);
    expect(cls.contains('border-brand')).toBe(true);
  });

  it('vô hiệu hoá — token bg-neutral-secondary-strong + border-border-light', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('bg-neutral-secondary-strong')).toBe(true);
    // tên class của --border-light là border-border-light (theme.css khai
    // --color-border-light); 'border-light' KHÔNG sinh CSS.
    expect(cls.contains('border-border-light')).toBe(true);
  });

  it('trạng thái nửa chọn cũng tô nền brand', () => {
    fixture.componentRef.setInput('indeterminate', true);
    fixture.detectChanges();
    expect(o().classList.contains('bg-brand')).toBe(true);
  });

  /**
   * `text-heading` từng nằm trong chuỗi `class` TĨNH của nhãn còn
   * `text-fg-disabled` gắn qua `[class.X]`, nên khi `disabled` cả hai cùng nằm
   * trên thẻ và trình duyệt chọn theo THỨ TỰ LUẬT trong file CSS — nhãn của ô
   * bị khoá vẫn đen như thường. Hai class phải LOẠI TRỪ nhau.
   */
  describe('màu chữ nhãn loại trừ theo disabled', () => {
    const MAU = ['text-heading', 'text-fg-disabled'] as const;

    const nhan = () =>
      (fixture.nativeElement as HTMLElement).querySelector('span.font-medium') as HTMLElement;

    const mauDangCo = () => {
      const co = [...nhan().classList];
      return MAU.filter((m) => co.includes(m));
    };

    /**
     * Template có HAI nhánh nhãn — `card()` và nhánh mặc định — nên phải kiểm
     * cả hai. Nhánh `card` từng bị bỏ sót: nhãn thẻ kiểu card vẫn đen khi ô đã
     * bị khoá, dù nền và viền đều đã chuyển sang trạng thái tắt.
     */
    for (const card of [false, true]) {
      it(`card=${card} · không disabled — nhãn dùng text-heading`, () => {
        fixture.componentRef.setInput('card', card);
        fixture.componentRef.setInput('label', 'Đồng ý điều khoản');
        fixture.detectChanges();

        expect({ card, mau: mauDangCo() }).toEqual({ card, mau: ['text-heading'] });
      });

      it(`card=${card} · disabled — nhãn dùng text-fg-disabled`, () => {
        fixture.componentRef.setInput('card', card);
        fixture.componentRef.setInput('label', 'Đồng ý điều khoản');
        fixture.componentRef.setInput('disabled', true);
        fixture.detectChanges();

        expect({ card, mau: mauDangCo() }).toEqual({ card, mau: ['text-fg-disabled'] });
      });
    }

    it('không bao giờ có hai class màu chữ cùng lúc ở mọi tổ hợp', () => {
      for (const card of [false, true]) {
        for (const tat of [false, true]) {
          fixture.componentRef.setInput('card', card);
          fixture.componentRef.setInput('label', 'Đồng ý điều khoản');
          fixture.componentRef.setInput('disabled', tat);
          fixture.detectChanges();

          expect({ card, tat, soMau: mauDangCo().length }).toEqual({ card, tat, soMau: 1 });
        }
      }
    });
  });
});
