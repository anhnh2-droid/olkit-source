import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlCard, type CardVariant } from './card.component';

/**
 * Spec khoá NỀN của card theo Figma `ol-card`.
 *
 *   default/flat/outline/interactive  bg-neutral-primary  #FFFFFF
 *   selected                          bg-brand-softer     #F5F8FF
 *   disabled                          bg-neutral-secondary #F9FAFB
 *
 * Ba nhóm này LOẠI TRỪ nhau — mỗi thẻ chỉ được mang đúng MỘT class nền.
 * Trước đây `bg-neutral-primary` nằm trong chuỗi `class` tĩnh còn hai class
 * kia gắn qua `[class.X]`, nên cả hai cùng tồn tại trên thẻ và trình duyệt
 * chọn theo THỨ TỰ LUẬT trong file CSS chứ không theo thứ tự class: biến thể
 * `selected` bị `bg-neutral-primary` đè và mất nền brand. Đo trên DOM thật
 * mới lộ, đọc template thì hoàn toàn hợp lý.
 */
describe('OlCard — nền loại trừ theo biến thể', () => {
  let fixture: ComponentFixture<OlCard>;

  const classes = () =>
    (fixture.nativeElement.firstElementChild?.getAttribute('class') ?? '') as string;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  /** Mọi class nền mà template có thể gắn — dùng để kiểm tính loại trừ. */
  const BACKGROUNDS = ['bg-neutral-primary', 'bg-brand-softer', 'bg-neutral-secondary'] as const;

  const currentBackgrounds = () => {
    const found = classes().split(/\s+/);
    return BACKGROUNDS.filter((n) => found.includes(n));
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlCard] }).compileComponents();
    fixture = TestBed.createComponent(OlCard);
    fixture.detectChanges();
  });

  const EXPECTED: Record<string, string> = {
    default: 'bg-neutral-primary',
    flat: 'bg-neutral-primary',
    outline: 'bg-neutral-primary',
    interactive: 'bg-neutral-primary',
    selected: 'bg-brand-softer',
    disabled: 'bg-neutral-secondary',
  };

  for (const [variants, expected] of Object.entries(EXPECTED)) {
    it(`variant=${variants} mang đúng MỘT class nền: ${expected}`, () => {
      setInputs({ variant: variants as CardVariant });
      expect({ variants, backgrounds: currentBackgrounds() }).toEqual({
        variants,
        backgrounds: [expected],
      });
    });
  }

  it('input selected=true cho nền brand giống variant="selected"', () => {
    setInputs({ selected: true });
    expect({ backgrounds: currentBackgrounds() }).toEqual({ backgrounds: ['bg-brand-softer'] });
  });

  it('input disabled=true cho nền xám giống variant="disabled"', () => {
    setInputs({ disabled: true });
    expect({ backgrounds: currentBackgrounds() }).toEqual({
      backgrounds: ['bg-neutral-secondary'],
    });
  });

  it('không bao giờ có hai class nền cùng lúc ở mọi tổ hợp', () => {
    const variants: CardVariant[] = [
      'default',
      'flat',
      'outline',
      'interactive',
      'selected',
      'disabled',
    ];
    for (const v of variants) {
      for (const selected of [false, true]) {
        for (const off of [false, true]) {
          setInputs({ variant: v, selected: selected, disabled: off });
          const found = currentBackgrounds();
          expect({ v, selected, off, backgroundCount: found.length }).toEqual({
            v,
            selected,
            off,
            backgroundCount: 1,
          });
        }
      }
    }
  });

  it('không còn tên màu thô ở mọi biến thể', () => {
    for (const v of Object.keys(EXPECTED)) {
      setInputs({ variant: v as CardVariant });
      const rawColors = classes().match(
        /(?<![a-z0-9-])(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}(?![a-z0-9-])/g,
      );
      expect({ v, rawColorNames: rawColors ?? [] }).toEqual({ v, rawColorNames: [] });
    }
  });

  /**
   * Sáu giá trị `rounded` phải cho ra sáu class KHÁC NHAU.
   *
   * Template từng khai **ba** `[class.rounded-md]` trùng tên:
   *
   *   [class.rounded-md]="rounded() === 'md'"
   *   [class.rounded-md]="rounded() === 'xl'"    <- đè
   *   [class.rounded-md]="rounded() === '2xl'"   <- đè tiếp, cái cuối thắng
   *
   * Angular gộp binding trùng tên và **cái cuối thắng**, hai cái trước mất im
   * lặng — đúng bẫy [[angular-class-binding-trung-ten-bi-gop]]. Hậu quả đo
   * được trên `/card`: `rounded="xl"` ra **0px**, mà `xl` là **mặc định** của
   * component, nên thẻ mặc định không có bo góc nào.
   *
   * Figma chuẩn là 12px (`rounded-md`), ngoại lệ 16px — nên `xl`/`2xl` vẫn ánh
   * xạ xuống `rounded-md`, nhưng phải là MỘT binding gộp điều kiện bằng `||`,
   * không phải ba binding cùng tên.
   */
  describe('rounded: sáu giá trị, không binding nào bị đè', () => {
    it('mỗi giá trị sinh đúng một class bo góc và không mất giá trị nào', () => {
      const expectedRadii: Record<string, string> = {
        none: 'rounded-none',
        sm: 'rounded-sm',
        md: 'rounded-md',
        lg: 'rounded-lg',
        xl: 'rounded-md',
        '2xl': 'rounded-md',
      };

      // ĐỐI CHỨNG DƯƠNG: phép đo thấy được khác biệt chắc chắn có.
      setInputs({ rounded: 'none' });
      const a = classes();
      setInputs({ rounded: 'sm' });
      expect(classes()).not.toBe(a);

      const missing: string[] = [];
      for (const [value, cls] of Object.entries(expectedRadii)) {
        setInputs({ rounded: value });
        const c = classes().split(/\s+/);
        if (!c.includes(cls)) missing.push(`${value} -> thiếu ${cls}`);
      }
      expect(missing).toEqual([]);
    });

    it('mặc định (xl) vẫn có bo góc', () => {
      setInputs({});
      expect(classes().split(/\s+/)).toContain('rounded-md');
    });
  });
  /**
   * `flat` và `outline` từng là variant CHẾT: khai trong `CardVariant`, bảng
   * API docs mô tả rõ, ma trận trang `/card` trưng bày cả hai — mà template
   * **không đọc chúng lần nào**, chỉ đọc `interactive`/`selected`/`disabled`.
   *
   * Figma `ol-card` #1149:34153 không có trục kiểu tô nào (`Type` là 16 BỐ CỤC:
   * With Image, Login form, Pricing card…), nên hai giá trị này **không có
   * nguồn thiết kế**. Chúng là quy ước của code; đặc tả duy nhất là chữ trong
   * bảng API, và spec này khoá đúng theo đó:
   *
   *   flat    "Không bóng, không viền"
   *   outline "Chỉ viền, không bóng"
   */
  describe('variant flat và outline phải nối dây thật', () => {
    it('flat bỏ cả viền lẫn bóng', () => {
      // ĐỐI CHỨNG DƯƠNG: mặc định có viền và có bóng.
      setInputs({ variant: 'default', shadow: 'md' });
      const md = classes().split(/\s+/);
      expect(md).toContain('border-default');
      expect(md).toContain('shadow-md');

      setInputs({ variant: 'flat', shadow: 'md' });
      const c = classes().split(/\s+/);
      expect(c).toContain('border-0');
      expect(c).not.toContain('shadow-md');
    });

    it('outline giữ viền, bỏ bóng', () => {
      setInputs({ variant: 'outline', shadow: 'md' });
      const c = classes().split(/\s+/);
      expect(c).toContain('border-default');
      expect(c).not.toContain('shadow-md');
      expect(c).not.toContain('border-0');
    });

    it('fullHeight: host và khung cùng cao hết', () => {
      expect(classes().split(/\s+/)).not.toContain('h-full');
      setInputs({ fullHeight: true });
      // `flex` để phần thân (`flex-1`) giãn theo, không chỉ khung ngoài.
      expect(classes().split(/\s+/)).toEqual(
        expect.arrayContaining(['h-full', 'flex', 'flex-col']),
      );
      expect(fixture.nativeElement.className).toContain('h-full');
    });

    it('sáu variant cho ra sáu tập class khác nhau', () => {
      const classSets = ['default', 'flat', 'outline', 'interactive', 'selected', 'disabled'].map(
        (v) => {
          setInputs({ variant: v, shadow: 'md' });
          return classes();
        },
      );
      expect(new Set(classSets).size).toBe(6);
    });
  });
});
