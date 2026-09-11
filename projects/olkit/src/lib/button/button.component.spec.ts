import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ButtonComponent, ButtonSize } from './button.component';

/** Bảng kích thước icon lấy từ Figma `ol-button` (node 1146:24616). */
const ICON_PX_WITH_TEXT: Record<ButtonSize, number> = {
  xs: 14,
  sm: 16,
  md: 16,
  lg: 16,
  xl: 20,
};

const ICON_PX_ICON_ONLY: Record<ButtonSize, number> = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 20,
  xl: 20,
};

describe('ButtonComponent', () => {
  let fixture: ComponentFixture<ButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ButtonComponent] }).compileComponents();
    fixture = TestBed.createComponent(ButtonComponent);
  });

  const sizes = Object.keys(ICON_PX_WITH_TEXT) as ButtonSize[];

  describe('iconPx khớp Figma', () => {
    for (const size of sizes) {
      it(`size=${size} có chữ -> ${ICON_PX_WITH_TEXT[size]}px`, () => {
        fixture.componentRef.setInput('size', size);
        fixture.detectChanges();
        expect(fixture.componentInstance.iconPx()).toBe(ICON_PX_WITH_TEXT[size]);
      });

      it(`size=${size} chỉ icon -> ${ICON_PX_ICON_ONLY[size]}px`, () => {
        fixture.componentRef.setInput('size', size);
        fixture.componentRef.setInput('iconOnly', true);
        fixture.detectChanges();
        expect(fixture.componentInstance.iconPx()).toBe(ICON_PX_ICON_ONLY[size]);
      });
    }
  });


  /**
   * Khoá bảng màu theo Figma ol-button (node 1146:24616), size base, solid.
   * Lệch bảng này nghĩa là code đã trôi khỏi thiết kế.
   */
  describe('bảng màu solid khớp Figma', () => {
    const CASES: { color: string; expect: string[] }[] = [
      // Brand #2B4182 / hover #203165
      { color: 'brand', expect: ['bg-brand-700', 'hover:bg-brand-800'] },
      // Secondary nền #F9FAFB, khác Tertiary (nền trắng)
      { color: 'secondary', expect: ['bg-neutral-secondary', 'hover:bg-neutral-tertiary'] },
      { color: 'tertiary', expect: ['bg-white', 'hover:bg-neutral-secondary'] },
      // Success #007A55 / hover #006045
      { color: 'success', expect: ['bg-green-700', 'hover:bg-green-800'] },
      // Danger #C70036 / hover #A50036
      { color: 'danger', expect: ['bg-red-700', 'hover:bg-red-800'] },
      // Warning nền vàng #FFC022 / hover #FFB000, chữ tối — bậc 700/800, không phải 500/600
      { color: 'warning', expect: ['bg-yellow-400', 'hover:bg-yellow-500'] },
      // Dark #1E2939 / hover #101828
      { color: 'dark', expect: ['bg-gray-800', 'hover:bg-gray-900'] },
      // Ghost: trong suốt, hover #F9FAFB
      { color: 'ghost', expect: ['bg-transparent', 'hover:bg-neutral-secondary'] },
    ];

    for (const { color, expect: wanted } of CASES) {
      it(`color=${color}`, () => {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        const cls = fixture.componentInstance.buttonClasses();
        for (const w of wanted) expect(cls).toContain(w);
      });
    }
  });

  /** Figma dùng colors/border/border-*-subtle cho focus ring, không phải bậc primitive. */
  describe('focus ring dùng token semantic của Figma', () => {
    const RINGS: Record<string, string> = {
      success: 'focus:ring-success-subtle',
      danger: 'focus:ring-danger-subtle',
      warning: 'focus:ring-warning-subtle',
      dark: 'focus:ring-border',
      ghost: 'focus:ring-border-light',
    };

    for (const [color, ring] of Object.entries(RINGS)) {
      it(`${color} -> ${ring}`, () => {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        expect(fixture.componentInstance.buttonClasses()).toContain(ring);
      });
    }
  });

  it('gắn class đánh dấu để CSS áp size cho icon con', () => {
    fixture.componentRef.setInput('size', 'xl');
    fixture.detectChanges();
    expect(fixture.componentInstance.buttonClasses()).toContain('ol-btn-ico-20');
  });

  it('loading gắn class để icon slot nhường chỗ cho spinner', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    expect(fixture.componentInstance.buttonClasses()).toContain('ol-btn-loading');
  });

  it('không loading thì không gắn class ẩn icon', () => {
    fixture.detectChanges();
    expect(fixture.componentInstance.buttonClasses()).not.toContain('ol-btn-loading');
  });

  it('spinner dùng đúng kích thước icon của size', () => {
    fixture.componentRef.setInput('size', 'xs');
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg.animate-spin') as SVGElement;
    expect(svg.style.width).toBe('14px');
    expect(svg.style.height).toBe('14px');
  });
});
