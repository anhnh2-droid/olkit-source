import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlIconShape, type IconShapeColor } from './icon-shape.component';

/**
 * Spec khoá TOKEN màu của icon-shape theo Figma `ol-icon-shape` (#1149:56577,
 * 84 variant, trục Color có đúng 7 giá trị khớp `IconShapeColor`).
 *
 * Sáu màu bám sát Figma:
 *   Brand  bg-brand-softer          · text-fg-brand
 *   Red    bg-danger-soft           · text-fg-danger-strong
 *   Green  bg-success-soft          · text-fg-success-strong
 *   Yellow bg-warning-soft          · text-fg-warning
 *   Gray   bg-neutral-tertiary      · text-body
 *   White  bg-neutral-primary-medium · text-body · border-default-medium
 *
 * Riêng `dark` CỐ Ý LỆCH Figma — xem test cuối.
 */
describe('OlIconShape — token màu theo Figma', () => {
  let fixture: ComponentFixture<OlIconShape>;

  const classes = () =>
    (fixture.nativeElement.firstElementChild?.getAttribute('class') ?? '') as string;

  const setInputs = (color: IconShapeColor) => {
    fixture.componentRef.setInput('color', color);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlIconShape] }).compileComponents();
    fixture = TestBed.createComponent(OlIconShape);
    fixture.detectChanges();
  });

  const EXPECTED: Record<string, string[]> = {
    brand: ['bg-brand-softer', 'text-fg-brand'],
    red: ['bg-danger-soft', 'text-fg-danger-strong'],
    green: ['bg-success-soft', 'text-fg-success-strong'],
    yellow: ['bg-warning-soft', 'text-fg-warning'],
    gray: ['bg-neutral-tertiary', 'text-body'],
    white: ['bg-neutral-primary-medium', 'text-body', 'border-default-medium'],
  };

  for (const [color, expected] of Object.entries(EXPECTED)) {
    it(`color=${color} dùng đúng token Figma`, () => {
      setInputs(color as IconShapeColor);
      for (const m of expected) expect(classes()).toContain(m);
    });
  }

  it('không còn tên màu thô ở bất kỳ màu nào', () => {
    for (const color of Object.keys(EXPECTED).concat('dark')) {
      setInputs(color as IconShapeColor);
      const rawColors = classes().match(
        /(?<![a-z0-9-])(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|brand)-\d{2,3}(?![a-z0-9-])/g,
      );
      expect({ color, rawColorNames: rawColors ?? [] }).toEqual({ color, rawColorNames: [] });
    }
  });

  it('không còn cặp dark: viết tay (token tự đổi theo chế độ)', () => {
    for (const color of Object.keys(EXPECTED).concat('dark')) {
      setInputs(color as IconShapeColor);
      expect({ color, hasDarkVariant: /(?:^|\s)dark:/.test(classes()) }).toEqual({
        color,
        hasDarkVariant: false,
      });
    }
  });

  /**
   * ĐÃ HẾT LỆCH. Trước đây Figma bind `Color=Dark` vào `colors/brand/Onluyen -
   * Prime` (#2B4182) — tức chính màu brand, khiến biến thể `dark` trùng nền với
   * `brand` và mất ý nghĩa riêng, trong khi sáu màu còn lại đều bind vào
   * `colors/background/bg-*`. Đã sửa binding trên Figma (component set
   * #1149:56578, cả 12 variant Color=Dark) sang `colors/background/bg-dark` =
   * `colors/gray/800` = #1E2939, đúng bằng token `bg-dark` code vẫn dùng nên
   * diện mạo không đổi.
   */
  it('color=dark dùng bg-dark, khớp binding Figma', () => {
    setInputs('dark');
    expect(classes()).toContain('bg-dark');
    expect(classes()).not.toContain('bg-brand');
    expect(classes()).toContain('text-white');
  });
  /**
   * Sáu size × hai type phải ra đúng bo góc Figma.
   *
   * Template khai **ba** `[class.rounded-md]` (cho `sm`, `lg`, `xl`). Angular
   * gộp binding trùng tên và chỉ cái CUỐI sống, nên `sm` và `lg` **mất bo góc
   * hoàn toàn** — đo `/icon-shape` ra 0px cho cả hai. Cùng bẫy đã sửa ở
   * `ol-card`, [[angular-class-binding-trung-ten-bi-gop]].
   *
   * Đọc ĐỦ 84 variant Figma `ol-icon-shape` #1149:56578 (không suy từ vài cái):
   *
   *   Square  mọi size (16·24·36·48·64·96px)  ->  bo **12px**
   *   Circle  mọi size                        ->  bo 9999
   *
   * Tức không có thang bo góc nào cả. Thang cũ trong mã (8/16/12/32px tuỳ size)
   * là bịa, không khớp Figma ở bất kỳ size nào.
   */
  describe('bo góc theo Figma: Square luôn 12px, Circle luôn tròn', () => {
    const SIZES = ['xs', 'sm', 'base', 'lg', 'xl', '2xl'] as const;

    const setTypeAndSize = (type: string, size: string) => {
      fixture.componentRef.setInput('type', type);
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      return classes().split(/\s+/);
    };

    it('mọi size Square đều mang rounded-md, không size nào trống', () => {
      // ĐỐI CHỨNG DƯƠNG: type đổi thì class đổi — phép đo thấy được khác biệt.
      expect(setTypeAndSize('circle', 'base').join(' ')).not.toBe(
        setTypeAndSize('square', 'base').join(' '),
      );

      const broken: string[] = [];
      for (const s of SIZES) {
        const c = setTypeAndSize('square', s);
        const radii = c.filter((x) => x.startsWith('rounded'));
        if (radii.length !== 1 || radii[0] !== 'rounded-md')
          broken.push(`${s} -> ${JSON.stringify(radii)}`);
      }
      expect(broken).toEqual([]);
    });

    it('mọi size Circle đều rounded-full', () => {
      const broken: string[] = [];
      for (const s of SIZES) {
        const c = setTypeAndSize('circle', s);
        if (!c.includes('rounded-full')) broken.push(s);
      }
      expect(broken).toEqual([]);
    });
  });
});
