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
