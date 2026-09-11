import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BadgeComponent, BadgeTheme } from './badge.component';

/**
 * Bảng khoá theo Figma `ol-badge` (trang ⤷ Badges, 84 variant).
 * Lệch bảng này nghĩa là code đã trôi khỏi thiết kế.
 */
const THEME_CLASSES: Record<string, string[]> = {
  // Theme=Brand: bg-brand-softer #F5F8FF, border-brand-subtle #D2DCFA, text-fg-brand-strong #152147
  brand: ['bg-brand-50', 'border-brand-200', 'text-brand-900'],
  // Theme=Danger: bg-danger-soft #FEF0F2, border-danger-subtle #FFCCD3, text-fg-danger-strong #8B0836
  danger: ['bg-red-50', 'border-red-200', 'text-red-900'],
  // Theme=Warning dùng thang yellow: nền vàng nhạt, chữ vàng đậm (5.52:1)
  warning: ['bg-yellow-50', 'border-yellow-200', 'text-yellow-800'],
  // Theme=Success: bg-success-soft #ECFDF5, border-success-subtle #A4F4CF
  success: ['bg-green-50', 'border-green-200', 'text-green-900'],
  // Theme=Gray: chữ dùng text-heading #101828 (không phải gray-600 #4A5565)
  gray: ['bg-gray-50', 'border-default', 'text-heading'],
  // Theme=White: nền trắng, viền border-default
  white: ['bg-white', 'border-default', 'text-heading'],
};

describe('BadgeComponent', () => {
  let fixture: ComponentFixture<BadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [BadgeComponent] }).compileComponents();
    fixture = TestBed.createComponent(BadgeComponent);
  });

  describe('bảng màu khớp Figma', () => {
    for (const [theme, wanted] of Object.entries(THEME_CLASSES)) {
      it(`theme=${theme}`, () => {
        fixture.componentRef.setInput('theme', theme as BadgeTheme);
        fixture.detectChanges();
        const cls = fixture.componentInstance.badgeClasses();
        for (const w of wanted) expect(cls).toContain(w);
      });
    }
  });

  describe('kích thước khớp Figma', () => {
    // Figma sm: cao 20px, padding 6/2px, gap 4px, chữ 12px
    it('sm — cao 20px, padding 6/2', () => {
      fixture.componentRef.setInput('size', 'sm');
      fixture.detectChanges();
      const cls = fixture.componentInstance.badgeClasses();
      expect(cls).toContain('h-5');
      expect(cls).toContain('px-1.5');
      expect(cls).toContain('py-0.5');
      expect(cls).toContain('gap-1');
      expect(cls).toContain('text-xs');
    });

    // Figma lg: cao 28px, padding 6/4px, gap 6px, chữ 14px
    it('lg — cao 28px, padding ngang vẫn 6px', () => {
      fixture.componentRef.setInput('size', 'lg');
      fixture.detectChanges();
      const cls = fixture.componentInstance.badgeClasses();
      expect(cls).toContain('h-7');
      expect(cls).toContain('px-1.5');
      expect(cls).toContain('py-1');
      expect(cls).toContain('gap-1.5');
      expect(cls).toContain('text-sm');
    });
  });

  describe('bo góc khớp Figma', () => {
    it('mặc định 6px = rounded-sm', () => {
      fixture.detectChanges();
      expect(fixture.componentInstance.badgeClasses()).toContain('rounded-sm');
    });

    it('shape=pill -> rounded-full', () => {
      fixture.componentRef.setInput('shape', 'pill');
      fixture.detectChanges();
      expect(fixture.componentInstance.badgeClasses()).toContain('rounded-full');
    });
  });

  describe('bí danh theme', () => {
    it('red quy về danger', () => {
      fixture.componentRef.setInput('theme', 'red');
      fixture.detectChanges();
      expect(fixture.componentInstance.badgeClasses()).toContain('bg-red-50');
    });

    it('green quy về success', () => {
      fixture.componentRef.setInput('theme', 'green');
      fixture.detectChanges();
      expect(fixture.componentInstance.badgeClasses()).toContain('bg-green-50');
    });
  });
});
