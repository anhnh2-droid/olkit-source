import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RadioComponent } from './radio.component';

/**
 * Khoá theo Figma `ol-checkbox` variant Type=Radio input (16×16px, bo tròn).
 *   Initial   nền bg-white · viền #E5E7EB
 *   Checked   viền border-brand #2B4182
 *   Disabled  nền #F9FAFB  · viền #F3F4F6
 */
describe('RadioComponent', () => {
  let fixture: ComponentFixture<RadioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RadioComponent] }).compileComponents();
    fixture = TestBed.createComponent(RadioComponent);
  });

  /** Vòng tròn chọn (không phải khung bọc ngoài). */
  const o = () =>
    (fixture.nativeElement as HTMLElement).querySelector(
      'div.rounded-full.border.flex.items-center.justify-center',
    ) as HTMLElement;

  it('kích thước 16px và bo tròn hoàn toàn', () => {
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('w-4')).toBe(true);
    expect(cls.contains('h-4')).toBe(true);
    expect(cls.contains('rounded-full')).toBe(true);
  });

  it('chưa chọn — viền token border-default-strong', () => {
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('border-default-strong')).toBe(true);
    expect(cls.contains('border-gray-300')).toBe(false);
  });

  it('chưa chọn gì thì KHÔNG tự hiện như đã chọn', () => {
    // Trước đây isChecked so current === value(); khi cả hai cùng null
    // (vừa dựng, chưa gán value) thì null === null cho ra true.
    fixture.detectChanges();
    expect(fixture.componentInstance.isChecked).toBe(false);
    expect(o().classList.contains('border-brand')).toBe(false);
  });

  it('đã chọn — viền token border-brand', () => {
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    expect(o().classList.contains('border-brand')).toBe(true);
  });

  it('vô hiệu hoá — token bg-neutral-secondary-strong + border-border-light', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('bg-neutral-secondary-strong')).toBe(true);
    expect(cls.contains('border-border-light')).toBe(true);
  });

  /**
   * `text-heading` từng nằm trong chuỗi `class` TĨNH của nhãn còn
   * `text-fg-disabled` gắn qua `[class.X]`, nên khi `disabled` cả hai cùng nằm
   * trên thẻ và trình duyệt chọn theo THỨ TỰ LUẬT trong file CSS — nhãn của
   * nút bị khoá vẫn đen như thường. Hai class phải LOẠI TRỪ nhau.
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
     * cả hai. Nhánh `card` từng bị bỏ sót: nhãn thẻ kiểu card vẫn đen khi nút
     * đã bị khoá, dù nền và viền đều đã chuyển sang trạng thái tắt.
     */
    for (const card of [false, true]) {
      it(`card=${card} · không disabled — nhãn dùng text-heading`, () => {
        fixture.componentRef.setInput('card', card);
        fixture.componentRef.setInput('label', 'Chọn phương án A');
        fixture.detectChanges();

        expect({ card, mau: mauDangCo() }).toEqual({ card, mau: ['text-heading'] });
      });

      it(`card=${card} · disabled — nhãn dùng text-fg-disabled`, () => {
        fixture.componentRef.setInput('card', card);
        fixture.componentRef.setInput('label', 'Chọn phương án A');
        fixture.componentRef.setInput('disabled', true);
        fixture.detectChanges();

        expect({ card, mau: mauDangCo() }).toEqual({ card, mau: ['text-fg-disabled'] });
      });
    }

    it('không bao giờ có hai class màu chữ cùng lúc ở mọi tổ hợp', () => {
      for (const card of [false, true]) {
        for (const tat of [false, true]) {
          fixture.componentRef.setInput('card', card);
          fixture.componentRef.setInput('label', 'Chọn phương án A');
          fixture.componentRef.setInput('disabled', tat);
          fixture.detectChanges();

          expect({ card, tat, soMau: mauDangCo().length }).toEqual({ card, tat, soMau: 1 });
        }
      }
    });
  });
});
