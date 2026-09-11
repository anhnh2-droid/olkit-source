import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OtpInputComponent, type OtpInputSize } from './otp-input.component';

/**
 * Spec khoá `ol-otp-input`.
 *
 * Trục `Size=[sm|base|lg|xl]` của Figma `ol-otp-input` (#1149:49523) nay đã
 * có trong code.
 */
describe('OtpInputComponent', () => {
  let fixture: ComponentFixture<OtpInputComponent>;
  let el: HTMLElement;

  const o = () => [...el.querySelectorAll('input')] as HTMLInputElement[];

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OtpInputComponent] }).compileComponents();
    fixture = TestBed.createComponent(OtpInputComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mặc định 6 ô', () => {
    expect(o().length).toBe(6);
  });

  it('length đổi thì số ô đổi theo', () => {
    dat({ length: 4 });
    expect(o().length).toBe(4);
  });

  it('disabled khoá tất cả các ô', () => {
    dat({ disabled: true });
    for (const x of o()) expect(x.disabled).toBe(true);
  });

  it('nền ô khi khoá dùng token, không dùng bậc số', () => {
    const c = [...o()[0].classList];
    expect(c).toContain('disabled:bg-neutral-tertiary');
    expect(c).not.toContain('disabled:bg-gray-100');
  });

  it('không còn tên màu thô', () => {
    const tho = o()
      .flatMap((x) => [...x.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus|disabled):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(tho)]).toEqual([]);
  });
});

/**
 * Đo Figma #1149:49523: ô vuông 36/40/48/52px, bo góc **12px ở cả bốn size**,
 * chữ số 16px cho sm+base và 24px cho lg+xl. Code trước đây không có trục
 * size, dùng `w-11 h-12 sm:w-12 sm:h-14` và `rounded-xl` (24px).
 */
describe('OtpInputComponent — trục Size khớp Figma', () => {
  let fixture: ComponentFixture<OtpInputComponent>;

  const O: Record<OtpInputSize, string[]> = {
    sm: ['w-9', 'h-9', 'text-base'],
    base: ['w-10', 'h-10', 'text-base'],
    lg: ['w-12', 'h-12', 'text-2xl'],
    xl: ['w-13', 'h-13', 'text-2xl'],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OtpInputComponent] }).compileComponents();
    fixture = TestBed.createComponent(OtpInputComponent);
  });

  const oDau = () =>
    (fixture.nativeElement as HTMLElement).querySelector('input') as HTMLInputElement;

  const dat = (size: OtpInputSize) => {
    fixture.componentRef.setInput('size', size);
    fixture.detectChanges();
  };

  for (const [size, mong] of Object.entries(O) as [OtpInputSize, string[]][]) {
    it(`size=${size} -> ${mong.join(' ')}`, () => {
      dat(size);
      for (const c of mong) expect(oDau().classList.contains(c)).toBe(true);
    });
  }

  it('ô luôn VUÔNG ở mọi size', () => {
    for (const size of Object.keys(O) as OtpInputSize[]) {
      dat(size);
      const cls = [...oDau().classList];
      const w = cls.find((c) => c.startsWith('w-'));
      const h = cls.find((c) => c.startsWith('h-'));
      expect({ size, w, h }).toEqual({ size, w, h: w?.replace('w-', 'h-') });
    }
  });

  it('bo góc 12px (rounded-md) ở mọi size, không còn rounded-xl', () => {
    for (const size of Object.keys(O) as OtpInputSize[]) {
      dat(size);
      const c = oDau().classList;
      expect({ size, md: c.contains('rounded-md'), xl: c.contains('rounded-xl') }).toEqual({
        size,
        md: true,
        xl: false,
      });
    }
  });

  it('mỗi size chỉ mang đúng MỘT cỡ ô và MỘT cỡ chữ', () => {
    const moiW = ['w-9', 'w-10', 'w-12', 'w-13'];
    const moiChu = ['text-base', 'text-2xl'];
    for (const size of Object.keys(O) as OtpInputSize[]) {
      dat(size);
      const c = oDau().classList;
      expect({
        size,
        soW: moiW.filter((x) => c.contains(x)).length,
        soChu: moiChu.filter((x) => c.contains(x)).length,
      }).toEqual({ size, soW: 1, soChu: 1 });
    }
  });
});
