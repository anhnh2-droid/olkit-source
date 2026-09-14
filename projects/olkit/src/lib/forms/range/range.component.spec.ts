import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RangeComponent } from './range.component';

/**
 * Spec khoá hành vi của `ol-range` (Figma trang ⤷ Range slider).
 *
 * Phần dễ sai lặng lẽ là phép tính phần trăm và chế độ hai đầu: kéo đầu nhỏ
 * vượt qua đầu lớn (hoặc ngược lại) phải bị kẹp chứ không được đảo nhau.
 */
describe('RangeComponent', () => {
  let fixture: ComponentFixture<RangeComponent>;
  let el: HTMLElement;
  let c: RangeComponent;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RangeComponent] }).compileComponents();
    fixture = TestBed.createComponent(RangeComponent);
    el = fixture.nativeElement as HTMLElement;
    c = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('phần trăm một đầu', () => {
    it('giữa dải cho đúng 50%', () => {
      setInputs({ value: 50, min: 0, max: 100 });
      expect(c.singlePercentage()).toBe(50);
    });

    it('dải lệch gốc vẫn tính đúng', () => {
      setInputs({ value: 30, min: 20, max: 40 });
      expect(c.singlePercentage()).toBe(50);
    });

    it('vượt biên bị kẹp trong 0–100', () => {
      setInputs({ value: 999, min: 0, max: 100 });
      expect(c.singlePercentage()).toBe(100);

      setInputs({ value: -999 });
      expect(c.singlePercentage()).toBe(0);
    });

    it('dải suy biến (max <= min) cho 0 thay vì chia cho 0', () => {
      setInputs({ value: 50, min: 100, max: 100 });
      expect(c.singlePercentage()).toBe(0);
      expect(Number.isNaN(c.singlePercentage())).toBe(false);
    });
  });

  describe('chế độ hai đầu', () => {
    it('kéo đầu nhỏ vượt đầu lớn thì bị kẹp, không đảo nhau', () => {
      setInputs({ dualRange: true, min: 0, max: 100, minValue: 20, maxValue: 80 });
      c.onMinChange(95);

      expect(c.minValue()).toBe(80);
      expect(c.maxValue()).toBe(80);
    });

    it('kéo đầu lớn xuống dưới đầu nhỏ thì bị kẹp, không đảo nhau', () => {
      setInputs({ dualRange: true, min: 0, max: 100, minValue: 20, maxValue: 80 });
      c.onMaxChange(5);

      expect(c.maxValue()).toBe(20);
      expect(c.minValue()).toBe(20);
    });

    it('dải suy biến cho đầu lớn 100% thay vì chia cho 0', () => {
      setInputs({ dualRange: true, min: 100, max: 100 });
      expect(c.dualMaxPercentage()).toBe(100);
      expect(c.dualMinPercentage()).toBe(0);
    });
  });

  describe('trạng thái và trợ năng', () => {
    // NgModel đặt thuộc tính disabled qua microtask nên phải chờ whenStable();
    // detectChanges() một lần là chưa đủ (cùng bẫy đã ghi ở input.component.spec).
    it('disabled khoá thanh trượt', async () => {
      setInputs({ disabled: true });
      await fixture.whenStable();
      fixture.detectChanges();

      const control = el.querySelector('input[type=range]') as HTMLInputElement;
      expect(control.disabled).toBe(true);
    });

    it('label nối với thanh trượt qua id tự sinh', () => {
      setInputs({ label: 'Âm lượng' });
      const label = el.querySelector('label') as HTMLLabelElement;
      const control = el.querySelector('input[type=range]') as HTMLInputElement;

      expect(label.getAttribute('for')).toBe(control.id);
      expect(control.id).toBeTruthy();
    });

    it('aria-describedby chỉ trỏ tới helper khi có helperText', () => {
      const control = () => el.querySelector('input[type=range]') as HTMLInputElement;
      expect(control().getAttribute('aria-describedby')).toBeNull();

      setInputs({ helperText: 'Kéo để chỉnh' });
      expect(control().getAttribute('aria-describedby')).toContain('-helper');
    });
  });

  it('viết giá trị từ ngoài vào (ControlValueAccessor)', () => {
    c.writeValue(42);
    expect(c.value()).toBe(42);

    setInputs({ dualRange: true });
    c.writeValue([10, 90]);
    expect(c.minValue()).toBe(10);
    expect(c.maxValue()).toBe(90);
  });

  /**
   * Núm kéo khoá theo Figma `ol-range-thumb` (#1149:54373).
   * `bg-white` giữ nguyên #FFFFFF ở chế độ tối nên núm chói trên rãnh tối;
   * `bg-neutral-primary-medium` đổi sang gray-800. Viền theo trục State:
   * Initial `border-default-medium`, Active `border-brand`.
   */
  describe('núm kéo khớp Figma ol-range-thumb', () => {
    const allInputs = () => [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('input[type=range]'),
    ];

    it('nền dùng bg-neutral-primary-medium, KHÔNG dùng bg-white', () => {
      fixture.detectChanges();
      const inputs = allInputs();
      expect(inputs.length).toBeGreaterThan(0);
      for (const i of inputs) {
        const c = i.className;
        expect(c).toContain('[&::-webkit-slider-thumb]:bg-neutral-primary-medium');
        expect(c).not.toContain('[&::-webkit-slider-thumb]:bg-white');
      }
    });

    it('viền mặc định là border-default-medium, brand chỉ khi hover/focus/active', () => {
      fixture.detectChanges();
      for (const i of allInputs()) {
        const c = i.className;
        expect(c).toContain('[&::-webkit-slider-thumb]:border-default-medium');
        // trạng thái Active của Figma
        expect(c).toContain('[&:hover::-webkit-slider-thumb]:border-brand');
        expect(c).toContain('[&:focus::-webkit-slider-thumb]:border-brand');
        expect(c).toContain('[&:active::-webkit-slider-thumb]:border-brand');
        // không còn viền brand vô điều kiện
        expect(c).not.toContain('[&::-webkit-slider-thumb]:border-brand');
      }
    });
  });
});
