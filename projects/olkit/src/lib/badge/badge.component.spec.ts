import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BadgeComponent, BadgeTheme } from './badge.component';

/**
 * Bảng khoá theo Figma `ol-badge` (trang ⤷ Badges, 84 variant).
 * Lệch bảng này nghĩa là code đã trôi khỏi thiết kế.
 */
const THEME_CLASSES: Record<string, string[]> = {
  // Theme=Brand: bg-brand-softer #F5F8FF, border-brand-subtle #D2DCFA, text-fg-brand-strong #152147
  brand: ['bg-brand-softer', 'border-brand-subtle', 'text-fg-brand-strong'],
  // Theme=Danger: bg-danger-soft #FEF0F2, border-danger-subtle #FFCCD3, text-fg-danger-strong #8B0836
  danger: ['bg-danger-soft', 'border-danger-subtle', 'text-fg-danger-strong'],
  // Theme=Warning: bg-warning-soft #FFFBEB, border-warning-subtle #FFE79A, text-fg-warning #8F5F00
  warning: ['bg-warning-soft', 'border-warning-subtle', 'text-fg-warning'],
  // Theme=Success: bg-success-soft #ECFDF5, border-success-subtle #A4F4CF, text-fg-success-strong #004F3B
  success: ['bg-success-soft', 'border-success-subtle', 'text-fg-success-strong'],
  // Theme=Gray: bg-neutral-secondary #F9FAFB, border-default-medium #E5E7EB, text-heading #101828
  gray: ['bg-neutral-secondary', 'border-default-medium', 'text-heading'],
  // Theme=White: bg-neutral-primary-soft #FFFFFF, border-default #E5E7EB, text-heading
  white: ['bg-neutral-primary-soft', 'border-default', 'text-heading'],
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
        const classes = fixture.componentInstance.badgeClasses();
        for (const w of wanted) expect(classes).toContain(w);
      });
    }
  });

  describe('kích thước khớp Figma', () => {
    // Figma sm: cao 20px, padding 6/2px, gap 4px, chữ 12px
    it('sm — cao 20px, padding 6/2', () => {
      fixture.componentRef.setInput('size', 'sm');
      fixture.detectChanges();
      const classes = fixture.componentInstance.badgeClasses();
      expect(classes).toContain('h-5');
      expect(classes).toContain('px-1.5');
      expect(classes).toContain('py-0.5');
      expect(classes).toContain('gap-1');
      expect(classes).toContain('text-xs');
    });

    // Figma lg: cao 28px, padding 6/4px, gap 6px, chữ 14px
    it('lg — cao 28px, padding ngang vẫn 6px', () => {
      fixture.componentRef.setInput('size', 'lg');
      fixture.detectChanges();
      const classes = fixture.componentInstance.badgeClasses();
      expect(classes).toContain('h-7');
      expect(classes).toContain('px-1.5');
      expect(classes).toContain('py-1');
      expect(classes).toContain('gap-1.5');
      expect(classes).toContain('text-sm');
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
      expect(fixture.componentInstance.badgeClasses()).toContain('bg-danger-soft');
    });

    it('green quy về success', () => {
      fixture.componentRef.setInput('theme', 'green');
      fixture.detectChanges();
      expect(fixture.componentInstance.badgeClasses()).toContain('bg-success-soft');
    });
  });
});
