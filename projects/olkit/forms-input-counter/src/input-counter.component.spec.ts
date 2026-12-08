import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlInputCounter, type InputCounterSize } from './input-counter.component';
import { FIELD_TEXT } from '@edmicro/olkit/forms-shared';

/**
 * Spec khoá hành vi đếm của `ol-input-counter`.
 *
 * Figma không có trục Size cho component này nên ba cỡ `sm/md/lg` là mở rộng
 * ngoài Figma — spec chỉ khoá kích thước hiện có để không trôi thêm, phần
 * chính là logic tăng giảm: chặn `disabled`, kẹp `min`/`max`, bước `step`.
 */
describe('OlInputCounter', () => {
  let fixture: ComponentFixture<OlInputCounter>;
  let el: HTMLElement;

  const decrementButton = () => el.querySelectorAll('button')[0] as HTMLButtonElement;
  const incrementButton = () => el.querySelectorAll('button')[1] as HTMLButtonElement;
  const input = () => el.querySelector('input') as HTMLInputElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlInputCounter] }).compileComponents();
    fixture = TestBed.createComponent(OlInputCounter);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  describe('tăng giảm', () => {
    it('tăng theo đúng bước', () => {
      setInputs({ value: 5, step: 3 });
      fixture.componentInstance.increment();

      expect(fixture.componentInstance.value()).toBe(8);
    });

    it('giảm theo đúng bước', () => {
      setInputs({ value: 5, step: 2 });
      fixture.componentInstance.decrement();

      expect(fixture.componentInstance.value()).toBe(3);
    });

    it('không vượt quá max — bước làm tràn thì giữ nguyên', () => {
      setInputs({ value: 9, max: 10, step: 5 });
      fixture.componentInstance.increment();

      expect(fixture.componentInstance.value()).toBe(9);
    });

    it('không xuống dưới min — bước làm tràn thì giữ nguyên', () => {
      setInputs({ value: 2, min: 0, step: 5 });
      fixture.componentInstance.decrement();

      expect(fixture.componentInstance.value()).toBe(2);
    });

    it('disabled thì cả tăng lẫn giảm đều không đổi giá trị', () => {
      setInputs({ value: 5, disabled: true });
      fixture.componentInstance.increment();
      fixture.componentInstance.decrement();

      expect(fixture.componentInstance.value()).toBe(5);
    });
  });

  describe('trạng thái nút', () => {
    it('chạm min thì khoá nút giảm, chạm max thì khoá nút tăng', () => {
      setInputs({ value: 0, min: 0, max: 10 });
      expect(decrementButton().disabled).toBe(true);
      expect(incrementButton().disabled).toBe(false);

      setInputs({ value: 10 });
      expect(decrementButton().disabled).toBe(false);
      expect(incrementButton().disabled).toBe(true);
    });

    it('disabled khoá cả hai nút và ô nhập', () => {
      setInputs({ value: 5, disabled: true });

      expect(decrementButton().disabled).toBe(true);
      expect(incrementButton().disabled).toBe(true);
      expect(input().disabled).toBe(true);
    });
  });

  describe('kích thước', () => {
    /**
     * `base` là cỡ chuẩn theo Figma, `md` là BÍ DANH của nó — hai khoá phải
     * cho cùng lớp. Bảng liệt kê cả hai nên vòng `for` dưới kiểm luôn cả
     * hai, không cần mục riêng. Xem BUG-011.
     *
     * Cỡ CHỮ đọc từ bảng chuẩn (`forms/shared/field-tokens.ts`), không chép
     * tay: bản cũ khai `sm: 'text-xs'` và khi chuẩn hoá họ form đổi `sm` thành
     * 14px thì spec đỏ vì chép giá trị, không phải vì component sai.
     *
     * Bề rộng `w-*` vẫn khai ở đây — nó riêng của component này, không thuộc
     * thang chung.
     */
    const EXPECTED: Record<InputCounterSize, { button: string; input: string; text: string }> = {
      sm: { button: 'w-9', input: 'w-14', text: FIELD_TEXT.sm },
      base: { button: 'w-10', input: 'w-16', text: FIELD_TEXT.base },
      md: { button: 'w-10', input: 'w-16', text: FIELD_TEXT.base },
      lg: { button: 'w-12', input: 'w-20', text: FIELD_TEXT.lg },
      xl: { button: 'w-13', input: 'w-24', text: FIELD_TEXT.xl },
    };

    for (const [size, expected] of Object.entries(EXPECTED) as [
      InputCounterSize,
      (typeof EXPECTED)['sm'],
    ][]) {
      it(`size=${size} — nút ${expected.button}, ô ${expected.input}, chữ ${expected.text}`, () => {
        setInputs({ size });

        expect(decrementButton().classList.contains(expected.button)).toBe(true);
        expect(incrementButton().classList.contains(expected.button)).toBe(true);
        expect(input().classList.contains(expected.input)).toBe(true);
        expect(input().classList.contains(expected.text)).toBe(true);
      });
    }
  });

  it('label nối với ô nhập qua id tự sinh', () => {
    setInputs({ label: 'Số lượng' });

    const label = el.querySelector('label') as HTMLLabelElement;
    expect(label.getAttribute('for')).toBe(input().id);
    expect(input().id).toBeTruthy();
  });

  /**
   * Ba cờ khớp trục `Type` của Figma (13 Type, đọc 2026-09-16). Phần lớn Type
   * chỉ khác BỀ RỘNG nên không cần input — `With buttons` 144px ·
   * `Stacked placeholder` 192px · `With spaced buttons` 320px đều là một ô hai
   * nút. Ba cái dưới đây khác CẤU TRÚC thật, đo từ Figma:
   *
   *   Inline        variant HORIZONTAL, nhãn cạnh khối
   *   Ghost input   ô nhập không nền không viền, gap 0 thay vì -1
   *   One button    một nút thay vì hai
   */
  describe('ba Type của Figma', () => {
    // Khối nút+ô là CHA của <input>, không phải `div > div` — vỏ ngoài cũng
    // khớp selector đó nên bản đầu lấy nhầm và test đỏ trên mã đúng.
    const innerBox = () => (el.querySelector('input') as HTMLElement).parentElement!;

    it('inline: vỏ xếp NGANG, nhãn bỏ margin dưới', () => {
      setInputs({ label: 'Số lượng', inline: true });
      const wrapperEl = el.firstElementChild as HTMLElement;
      expect([...wrapperEl.classList]).toContain('flex');
      expect([...wrapperEl.classList]).toContain('items-center');
      const label = el.querySelector('label') as HTMLElement;
      expect([...label.classList]).toContain('shrink-0');
      expect([...label.classList]).not.toContain('mb-1.5');
    });

    it('mặc định: vỏ xếp DỌC, nhãn có margin dưới', () => {
      setInputs({ label: 'Số lượng' });
      const wrapperEl = el.firstElementChild as HTMLElement;
      expect([...wrapperEl.classList]).toContain('w-full');
      expect([...wrapperEl.classList]).not.toContain('flex');
      expect([...(el.querySelector('label') as HTMLElement).classList]).toContain('mb-1.5');
    });

    it('ghost: khối bỏ nền, viền và đổ bóng', () => {
      setInputs({ ghost: true });
      const cls = [...innerBox().classList];
      expect(cls).not.toContain('border');
      expect(cls).not.toContain('bg-neutral-primary');
      expect(cls).not.toContain('shadow-xs');
    });

    it('mặc định: khối CÓ nền, viền và đổ bóng', () => {
      setInputs({});
      const cls = [...innerBox().classList];
      expect(cls).toContain('border');
      expect(cls).toContain('bg-neutral-primary');
      expect(cls).toContain('shadow-xs');
    });

    it('oneButton: chỉ còn nút tăng', () => {
      setInputs({ oneButton: true });
      const buttons = el.querySelectorAll('button');
      expect(buttons.length).toBe(1);
      expect(buttons[0].getAttribute('aria-label')).toBe('Tăng giá trị');
    });

    it('mặc định: đủ hai nút', () => {
      setInputs({});
      expect(el.querySelectorAll('button').length).toBe(2);
    });

    /**
     * `oneButton` bỏ nút GIẢM nên các helper `decrementButton()` ở đầu file
     * (lấy `buttons[0]`) sẽ trỏ nhầm sang nút tăng. Khoá lại để ai sửa template
     * biết thứ tự nút là hợp đồng.
     */
    it('thứ tự nút: giảm trước, tăng sau', () => {
      setInputs({});
      const buttons = el.querySelectorAll('button');
      expect(buttons[0].getAttribute('aria-label')).toBe('Giảm giá trị');
      expect(buttons[1].getAttribute('aria-label')).toBe('Tăng giá trị');
    });
  });
});
