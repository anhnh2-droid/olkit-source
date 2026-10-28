import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlOtpInput, type OtpInputSize } from './otp-input.component';

/**
 * Spec khoá `ol-otp-input`.
 *
 * Trục `Size=[sm|base|lg|xl]` của Figma `ol-otp-input` (#1149:49523) nay đã
 * có trong code.
 */
describe('OlOtpInput', () => {
  let fixture: ComponentFixture<OlOtpInput>;
  let el: HTMLElement;

  const control = () => [...el.querySelectorAll('input')] as HTMLInputElement[];

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlOtpInput] }).compileComponents();
    fixture = TestBed.createComponent(OlOtpInput);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mặc định 6 ô', () => {
    expect(control().length).toBe(6);
  });

  it('length đổi thì số ô đổi theo', () => {
    setInputs({ length: 4 });
    expect(control().length).toBe(4);
  });

  it('disabled khoá tất cả các ô', () => {
    setInputs({ disabled: true });
    for (const x of control()) expect(x.disabled).toBe(true);
  });

  it('nền ô khi khoá dùng token, không dùng bậc số', () => {
    const c = [...control()[0].classList];
    expect(c).toContain('disabled:bg-neutral-tertiary');
    expect(c).not.toContain('disabled:bg-gray-100');
  });

  it('không còn tên màu thô', () => {
    const rawColors = control()
      .flatMap((x) => [...x.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus|disabled):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(rawColors)]).toEqual([]);
  });
});

/**
 * Đo Figma #1149:49523: ô vuông 36/40/48/52px, bo góc **12px ở cả bốn size**,
 * chữ số 16px cho sm+base và 24px cho lg+xl. Code trước đây không có trục
 * size, dùng `w-11 h-12 sm:w-12 sm:h-14` và `rounded-xl` (24px).
 */
describe('OlOtpInput — trục Size khớp Figma', () => {
  let fixture: ComponentFixture<OlOtpInput>;

  const SIZE_CLASSES: Record<OtpInputSize, string[]> = {
    sm: ['w-9', 'h-9', 'text-base'],
    base: ['w-10', 'h-10', 'text-base'],
    lg: ['w-12', 'h-12', 'text-2xl'],
    xl: ['w-13', 'h-13', 'text-2xl'],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlOtpInput] }).compileComponents();
    fixture = TestBed.createComponent(OlOtpInput);
  });

  const firstBox = () =>
    (fixture.nativeElement as HTMLElement).querySelector('input') as HTMLInputElement;

  const setInputs = (size: OtpInputSize) => {
    fixture.componentRef.setInput('size', size);
    fixture.detectChanges();
  };

  for (const [size, expected] of Object.entries(SIZE_CLASSES) as [OtpInputSize, string[]][]) {
    it(`size=${size} -> ${expected.join(' ')}`, () => {
      setInputs(size);
      for (const c of expected) expect(firstBox().classList.contains(c)).toBe(true);
    });
  }

  it('ô luôn VUÔNG ở mọi size', () => {
    for (const size of Object.keys(SIZE_CLASSES) as OtpInputSize[]) {
      setInputs(size);
      const classes = [...firstBox().classList];
      const w = classes.find((c) => c.startsWith('w-'));
      const h = classes.find((c) => c.startsWith('h-'));
      expect({ size, w, h }).toEqual({ size, w, h: w?.replace('w-', 'h-') });
    }
  });

  it('bo góc 12px (rounded-md) ở mọi size, không còn rounded-xl', () => {
    for (const size of Object.keys(SIZE_CLASSES) as OtpInputSize[]) {
      setInputs(size);
      const c = firstBox().classList;
      expect({ size, md: c.contains('rounded-md'), xl: c.contains('rounded-xl') }).toEqual({
        size,
        md: true,
        xl: false,
      });
    }
  });

  it('mỗi size chỉ mang đúng MỘT cỡ ô và MỘT cỡ chữ', () => {
    const allWidths = ['w-9', 'w-10', 'w-12', 'w-13'];
    const allTextSizes = ['text-base', 'text-2xl'];
    for (const size of Object.keys(SIZE_CLASSES) as OtpInputSize[]) {
      setInputs(size);
      const c = firstBox().classList;
      expect({
        size,
        widthClassCount: allWidths.filter((x) => c.contains(x)).length,
        textSizeClassCount: allTextSizes.filter((x) => c.contains(x)).length,
      }).toEqual({ size, widthClassCount: 1, textSizeClassCount: 1 });
    }
  });
});

describe('OlOtpInput — length ngoài miền', () => {
  /**
   * `Array.from({length})` KHÔNG ném với số âm hay chuỗi (trả mảng rỗng), nên
   * chỗ này an toàn hơn `Array(n)` của `ol-rating`/`ol-carousel` — đó là lý do
   * nó chưa bao giờ nổ. Nhưng `length = 999999` vẫn dựng gần một triệu ô nhập
   * và treo trang, nên vẫn phải chặn trần.
   */
  const boxCount = (v: unknown) => {
    const f = TestBed.createComponent(OlOtpInput);
    f.componentRef.setInput('length', v);
    f.detectChanges();
    return (f.componentInstance as { lengthArray: number[] }).lengthArray.length;
  };

  it('ĐỐI CHỨNG DƯƠNG: length hợp lệ cho đúng số ô', () => {
    expect(boxCount(6)).toBe(6);
    expect(boxCount(4)).toBe(4);
  });

  it('âm / undefined / chuỗi không ném, ra 0 ô', () => {
    for (const v of [-1, -999999, undefined, null, 'abc']) {
      expect(() => boxCount(v)).not.toThrow();
      expect(boxCount(v)).toBe(0);
    }
  });

  it('quá lớn bị chặn ở 24', () => {
    expect(boxCount(999999)).toBe(24);
  });
});
