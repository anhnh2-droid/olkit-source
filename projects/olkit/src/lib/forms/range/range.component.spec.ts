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

  const dat = (props: Record<string, unknown>) => {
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
      dat({ value: 50, min: 0, max: 100 });
      expect(c.singlePercentage()).toBe(50);
    });

    it('dải lệch gốc vẫn tính đúng', () => {
      dat({ value: 30, min: 20, max: 40 });
      expect(c.singlePercentage()).toBe(50);
    });

    it('vượt biên bị kẹp trong 0–100', () => {
      dat({ value: 999, min: 0, max: 100 });
      expect(c.singlePercentage()).toBe(100);

      dat({ value: -999 });
      expect(c.singlePercentage()).toBe(0);
    });

    it('dải suy biến (max <= min) cho 0 thay vì chia cho 0', () => {
      dat({ value: 50, min: 100, max: 100 });
      expect(c.singlePercentage()).toBe(0);
      expect(Number.isNaN(c.singlePercentage())).toBe(false);
    });
  });

  describe('chế độ hai đầu', () => {
    it('kéo đầu nhỏ vượt đầu lớn thì bị kẹp, không đảo nhau', () => {
      dat({ dualRange: true, min: 0, max: 100, minValue: 20, maxValue: 80 });
      c.onMinChange(95);

      expect(c.minValue()).toBe(80);
      expect(c.maxValue()).toBe(80);
    });

    it('kéo đầu lớn xuống dưới đầu nhỏ thì bị kẹp, không đảo nhau', () => {
      dat({ dualRange: true, min: 0, max: 100, minValue: 20, maxValue: 80 });
      c.onMaxChange(5);

      expect(c.maxValue()).toBe(20);
      expect(c.minValue()).toBe(20);
    });

    it('dải suy biến cho đầu lớn 100% thay vì chia cho 0', () => {
      dat({ dualRange: true, min: 100, max: 100 });
      expect(c.dualMaxPercentage()).toBe(100);
      expect(c.dualMinPercentage()).toBe(0);
    });
  });

  describe('trạng thái và trợ năng', () => {
    // NgModel đặt thuộc tính disabled qua microtask nên phải chờ whenStable();
    // detectChanges() một lần là chưa đủ (cùng bẫy đã ghi ở input.component.spec).
    it('disabled khoá thanh trượt', async () => {
      dat({ disabled: true });
      await fixture.whenStable();
      fixture.detectChanges();

      const o = el.querySelector('input[type=range]') as HTMLInputElement;
      expect(o.disabled).toBe(true);
    });

    it('label nối với thanh trượt qua id tự sinh', () => {
      dat({ label: 'Âm lượng' });
      const label = el.querySelector('label') as HTMLLabelElement;
      const o = el.querySelector('input[type=range]') as HTMLInputElement;

      expect(label.getAttribute('for')).toBe(o.id);
      expect(o.id).toBeTruthy();
    });

    it('aria-describedby chỉ trỏ tới helper khi có helperText', () => {
      const o = () => el.querySelector('input[type=range]') as HTMLInputElement;
      expect(o().getAttribute('aria-describedby')).toBeNull();

      dat({ helperText: 'Kéo để chỉnh' });
      expect(o().getAttribute('aria-describedby')).toContain('-helper');
    });
  });

  it('viết giá trị từ ngoài vào (ControlValueAccessor)', () => {
    c.writeValue(42);
    expect(c.value()).toBe(42);

    dat({ dualRange: true });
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
    const moiInput = () => [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('input[type=range]'),
    ];

    it('nền dùng bg-neutral-primary-medium, KHÔNG dùng bg-white', () => {
      fixture.detectChanges();
      const ins = moiInput();
      expect(ins.length).toBeGreaterThan(0);
      for (const i of ins) {
        const c = i.className;
        expect(c).toContain('[&::-webkit-slider-thumb]:bg-neutral-primary-medium');
        expect(c).not.toContain('[&::-webkit-slider-thumb]:bg-white');
      }
    });

    it('viền mặc định là border-default-medium, brand chỉ khi hover/focus/active', () => {
      fixture.detectChanges();
      for (const i of moiInput()) {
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
