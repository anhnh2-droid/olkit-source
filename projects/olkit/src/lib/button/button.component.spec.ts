import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ButtonComponent, ButtonSize } from './button.component';

/** Bảng kích thước icon lấy từ Figma `ol-button` (node 1146:24616). */
const ICON_PX_WITH_TEXT: Record<ButtonSize, number> = {
  xs: 14,
  sm: 16,
  base: 16,
  lg: 16,
  xl: 20,
};

const ICON_PX_ICON_ONLY: Record<ButtonSize, number> = {
  xs: 14,
  sm: 16,
  base: 20,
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
      // Brand: bg-brand #2B4182 / hover bg-brand-strong #203165
      { color: 'brand', expect: ['bg-brand', 'hover:bg-brand-strong'] },
      // Secondary nền #F9FAFB, khác Tertiary (nền trắng)
      { color: 'secondary', expect: ['bg-neutral-secondary', 'hover:bg-neutral-tertiary'] },
      { color: 'tertiary', expect: ['bg-neutral-primary', 'hover:bg-neutral-secondary'] },
      // Success: bg-success #007A55 / hover bg-success-strong #006045
      { color: 'success', expect: ['bg-success', 'hover:bg-success-strong'] },
      // Danger: bg-danger #EC003F / hover bg-danger-strong #A50036.
      // Figma bind bg-danger = rose-600, KHÔNG phải red-700 #C70036 như trước.
      { color: 'danger', expect: ['bg-danger', 'hover:bg-danger-strong'] },
      // Warning: bg-warning-strong #FFB000 / hover bg-warning-strongest #FFA000,
      // chữ tối (nền vàng tươi không dùng chữ trắng được — 1.64:1).
      { color: 'warning', expect: ['bg-warning-strong', 'hover:bg-warning-strongest'] },
      // Dark #1E2939 / hover #101828 — bậc số cũ đúng hex nhưng sai tên token
      { color: 'dark', expect: ['bg-dark', 'hover:bg-dark-strong'] },
      // Ghost: trong suốt, hover #F9FAFB
      { color: 'ghost', expect: ['bg-transparent', 'hover:bg-neutral-secondary'] },
    ];

    for (const { color, expect: wanted } of CASES) {
      it(`color=${color}`, () => {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        const classes = fixture.componentInstance.buttonClasses();
        for (const w of wanted) expect(classes).toContain(w);
      });
    }

    // Bốn màu này phải đi qua token, không dùng bậc primitive.
    // `dark` cũng có trong Figma và đã chuyển sang token (bg-dark/bg-dark-strong)
    // nhưng không nằm trong vòng lặp vì bộ lọc bên dưới chỉ bắt họ màu brand/
    // green/red/yellow. `light` và `purple` Figma KHÔNG có nên vẫn giữ bậc số —
    // xem chú thích trong component.
    for (const color of ['brand', 'success', 'danger', 'warning']) {
      it(`color=${color} — không còn bậc số thô`, () => {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        const classes = fixture.componentInstance.buttonClasses();
        expect(classes).not.toMatch(
          /\b(?:bg|hover:bg|active:bg)-(?:brand|green|red|yellow|emerald|rose)-\d{3}\b/,
        );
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
