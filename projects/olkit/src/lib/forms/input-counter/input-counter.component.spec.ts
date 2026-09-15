import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlInputCounter, type InputCounterSize } from './input-counter.component';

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
     */
    const EXPECTED: Record<InputCounterSize, { button: string; input: string; text: string }> = {
      sm: { button: 'w-9', input: 'w-14', text: 'text-xs' },
      base: { button: 'w-10', input: 'w-16', text: 'text-sm' },
      md: { button: 'w-10', input: 'w-16', text: 'text-sm' },
      lg: { button: 'w-12', input: 'w-20', text: 'text-base' },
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
});
