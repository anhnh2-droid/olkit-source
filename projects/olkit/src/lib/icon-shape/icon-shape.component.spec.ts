import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IconShapeComponent, type IconShapeColor } from './icon-shape.component';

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
describe('IconShapeComponent — token màu theo Figma', () => {
  let fixture: ComponentFixture<IconShapeComponent>;

  const cls = () =>
    (fixture.nativeElement.firstElementChild?.getAttribute('class') ?? '') as string;

  const dat = (mau: IconShapeColor) => {
    fixture.componentRef.setInput('color', mau);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [IconShapeComponent] }).compileComponents();
    fixture = TestBed.createComponent(IconShapeComponent);
    fixture.detectChanges();
  });

  const BANG: Record<string, string[]> = {
    brand: ['bg-brand-softer', 'text-fg-brand'],
    red: ['bg-danger-soft', 'text-fg-danger-strong'],
    green: ['bg-success-soft', 'text-fg-success-strong'],
    yellow: ['bg-warning-soft', 'text-fg-warning'],
    gray: ['bg-neutral-tertiary', 'text-body'],
    white: ['bg-neutral-primary-medium', 'text-body', 'border-default-medium'],
  };

  for (const [mau, mong] of Object.entries(BANG)) {
    it(`color=${mau} dùng đúng token Figma`, () => {
      dat(mau as IconShapeColor);
      for (const m of mong) expect(cls()).toContain(m);
    });
  }

  it('không còn tên màu thô ở bất kỳ màu nào', () => {
    for (const mau of Object.keys(BANG).concat('dark')) {
      dat(mau as IconShapeColor);
      const tho = cls().match(
        /(?<![a-z0-9-])(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|brand)-\d{2,3}(?![a-z0-9-])/g,
      );
      expect({ mau, mauTho: tho ?? [] }).toEqual({ mau, mauTho: [] });
    }
  });

  it('không còn cặp dark: viết tay (token tự đổi theo chế độ)', () => {
    for (const mau of Object.keys(BANG).concat('dark')) {
      dat(mau as IconShapeColor);
      expect({ mau, coDark: /(?:^|\s)dark:/.test(cls()) }).toEqual({ mau, coDark: false });
    }
  });

  /**
   * Figma bind `Color=Dark` vào biến `colors/brand/Onluyen - Prime` (#2B4182),
   * tức chính màu brand — khiến biến thể `dark` trùng nền với `brand` và mất ý
   * nghĩa riêng. Đã quyết GIỮ hướng xám đen của code (bg-dark #1E2939, đúng
   * bằng gray-800 cũ nên diện mạo không đổi) và báo lại để Figma sửa binding.
   */
  it('color=dark CỐ Ý lệch Figma: giữ bg-dark, không dùng bg-brand', () => {
    dat('dark');
    expect(cls()).toContain('bg-dark');
    expect(cls()).not.toContain('bg-brand');
    expect(cls()).toContain('text-white');
  });
});
