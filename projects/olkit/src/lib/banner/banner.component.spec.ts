import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlBanner } from './banner.component';
import { OlIcon } from '../icon/icon.component';

describe('OlBanner', () => {
  // Dự án chạy zoneless nên không có zone.js/testing -> fakeAsync/tick của
  // Angular không dùng được. Thay bằng fake timers của Vitest.
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  let component: OlBanner;
  let fixture: ComponentFixture<OlBanner>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlBanner],
    }).compileComponents();

    fixture = TestBed.createComponent(OlBanner);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Visibility', () => {
    it('should be visible by default', () => {
      expect(component.visible()).toBe(true);
      const bannerEl = fixture.nativeElement.querySelector('[role="banner"]');
      expect(bannerEl).toBeTruthy();
    });

    it('should hide when dismiss is called', () => {
      component.dismiss();
      fixture.detectChanges();
      vi.advanceTimersByTime(0);

      expect(component.visible()).toBe(false);
    });
    it('should emit onDismiss after animation completes', () => {
      let dismissed = false;
      component.onDismiss.subscribe(() => {
        dismissed = true;
      });

      component.dismiss();
      expect(dismissed).toBe(false);

      vi.advanceTimersByTime(300);
      expect(dismissed).toBe(true);
    });
  });

  /**
   * Figma `ol-banner` (#1146:21254) KHÔNG có trục màu — Type chỉ là bố cục.
   * Nên chỉ `brand` và `subtle` khoá TOKEN; `warning`/`dark`/`gradient` là biến
   * thể ngoài Figma nên CỐ Ý còn khoá bậc số. Nếu thiết kế bổ sung ba biến thể
   * này thì đổi sang token rồi sửa các assert tương ứng bên dưới.
   */
  describe('Variants', () => {
    it('should apply brand variant classes by default', () => {
      const classes = component.bannerClasses();
      expect(classes).toContain('bg-brand');
      expect(classes).toContain('text-white');
    });

    it('should apply gradient variant classes', () => {
      fixture.componentRef.setInput('variant', 'gradient');
      fixture.detectChanges();

      const classes = component.bannerClasses();
      expect(classes).toContain('bg-gradient-to-r');
      expect(classes).toContain('from-brand-600');
      expect(classes).toContain('to-purple-600');
    });

    it('should apply warning variant classes', () => {
      fixture.componentRef.setInput('variant', 'warning');
      fixture.detectChanges();

      const classes = component.bannerClasses();
      expect(classes).toContain('bg-warning-soft');
      expect(classes).toContain('text-fg-warning');
      expect(classes).toContain('border-warning-subtle');
      expect(classes).toContain('border-b');
    });

    it('should apply dark variant classes', () => {
      fixture.componentRef.setInput('variant', 'dark');
      fixture.detectChanges();

      const classes = component.bannerClasses();
      expect(classes).toContain('bg-gray-900');
      expect(classes).toContain('text-white');
    });

    it('should apply subtle variant classes', () => {
      fixture.componentRef.setInput('variant', 'subtle');
      fixture.detectChanges();

      const classes = component.bannerClasses();
      expect(classes).toContain('bg-neutral-tertiary');
      // text-gray-900 + dark:text-gray-100 nay gộp thành token --text-heading
      expect(classes).toContain('text-heading');
      expect(classes).toContain('border-b');
    });
  });

  describe('Positions', () => {
    it('should apply top-sticky position by default', () => {
      const classes = component.bannerClasses();
      expect(classes).toContain('sticky');
      expect(classes).toContain('top-0');
      expect(classes).toContain('z-sticky');
    });

    it('should apply top-fixed position classes', () => {
      fixture.componentRef.setInput('position', 'top-fixed');
      fixture.detectChanges();

      const classes = component.bannerClasses();
      expect(classes).toContain('fixed');
      expect(classes).toContain('top-0');
      expect(classes).toContain('z-sticky');
    });

    it('should apply inline position classes', () => {
      fixture.componentRef.setInput('position', 'inline');
      fixture.detectChanges();

      const classes = component.bannerClasses();
      expect(classes).toContain('relative');
    });

    it('should apply bottom-floating position classes', () => {
      fixture.componentRef.setInput('position', 'bottom-floating');
      fixture.detectChanges();

      const classes = component.bannerClasses();
      expect(classes).toContain('fixed');
      expect(classes).toContain('bottom-4');
      // Figma `ol-banner` bo 12px = `--radius-md`.
      expect(classes).toContain('rounded-md');
      expect(classes).toContain('shadow-lg');
    });
  });

  describe('Badge', () => {
    it('should not show badge by default', () => {
      const badge = fixture.nativeElement.querySelector('span[class*="rounded-full"]');
      expect(badge).toBeNull();
    });

    it('should show badge when showBadge is true', () => {
      fixture.componentRef.setInput('showBadge', true);
      fixture.detectChanges();

      const badge = fixture.nativeElement.querySelector('span[class*="rounded-full"]');
      expect(badge).toBeTruthy();
      expect(badge.textContent.trim()).toBe('Mới');
    });

    it('should show custom badge text', () => {
      fixture.componentRef.setInput('showBadge', true);
      fixture.componentRef.setInput('badgeText', 'Hot');
      fixture.detectChanges();

      const badge = fixture.nativeElement.querySelector('span[class*="rounded-full"]');
      expect(badge.textContent.trim()).toBe('Hot');
    });

    it('should apply variant-specific badge classes', () => {
      fixture.componentRef.setInput('showBadge', true);
      fixture.componentRef.setInput('variant', 'warning');
      fixture.detectChanges();

      const badgeClasses = component.badgeClasses();
      expect(badgeClasses).toContain('bg-warning-medium');
      expect(badgeClasses).toContain('text-fg-warning-strong');
    });
  });

  describe('Icon', () => {
    it('should not show icon by default', () => {
      // Loại trừ icon của nút đóng (luôn render) — chỉ kiểm tra icon nội dung.
      // Tên là `close` từ 2026-09-17: Figma vẽ dấu X TRẦN (ellipse = 0), còn
      // `close-circle` có `<circle r="10">`. Bí danh `close` -> `lucide:x`.
      const icon = fixture.nativeElement.querySelector('ol-icon:not([name="close"])');
      expect(icon).toBeNull();
    });

    it('should show icon when icon input is provided', () => {
      fixture.componentRef.setInput('icon', 'bullhorn');
      fixture.detectChanges();

      const icon = fixture.nativeElement.querySelector('ol-icon');
      expect(icon).toBeTruthy();
    });
  });

  describe('Dismissible', () => {
    it('should show dismiss button by default', () => {
      const dismissBtn = fixture.nativeElement.querySelector('button[aria-label="Đóng banner"]');
      expect(dismissBtn).toBeTruthy();
    });

    it('should not show dismiss button when dismissible is false', () => {
      fixture.componentRef.setInput('dismissible', false);
      fixture.detectChanges();

      const dismissBtn = fixture.nativeElement.querySelector('button[aria-label="Đóng banner"]');
      expect(dismissBtn).toBeNull();
    });

    it('should call dismiss when dismiss button is clicked', () => {
      vi.spyOn(component, 'dismiss');
      const dismissBtn = fixture.nativeElement.querySelector('button[aria-label="Đóng banner"]');
      dismissBtn.click();

      expect(component.dismiss).toHaveBeenCalled();
    });
  });

  describe('LocalStorage Persistence', () => {
    it('should not persist dismiss state without storageKey', () => {
      component.dismiss();
      vi.advanceTimersByTime(300);

      const keys = Object.keys(localStorage);
      expect(keys.length).toBe(0);
    });
    it('should persist dismiss state with storageKey', () => {
      fixture.componentRef.setInput('storageKey', 'test-banner');
      fixture.detectChanges();

      component.dismiss();
      vi.advanceTimersByTime(300);

      const dismissed = localStorage.getItem('ol-banner-dismissed-test-banner');
      expect(dismissed).toBe('true');
    });
    it('should hide banner on init if previously dismissed', () => {
      localStorage.setItem('ol-banner-dismissed-test-banner-2', 'true');

      const newFixture = TestBed.createComponent(OlBanner);
      newFixture.componentRef.setInput('storageKey', 'test-banner-2');
      newFixture.detectChanges();

      expect(newFixture.componentInstance.visible()).toBe(false);
    });

    it('should show banner on init if not previously dismissed', () => {
      const newFixture = TestBed.createComponent(OlBanner);
      newFixture.componentRef.setInput('storageKey', 'new-banner');
      newFixture.detectChanges();

      expect(newFixture.componentInstance.visible()).toBe(true);
    });

    it('should handle localStorage errors gracefully', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceeded');
      });

      fixture.componentRef.setInput('storageKey', 'test-banner');
      fixture.detectChanges();

      expect(() => {
        component.dismiss();
        vi.advanceTimersByTime(300);
      }).not.toThrow();
    });
    it('should handle localStorage read errors gracefully', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });

      const newFixture = TestBed.createComponent(OlBanner);
      newFixture.componentRef.setInput('storageKey', 'error-banner');

      expect(() => {
        newFixture.detectChanges();
      }).not.toThrow();

      expect(newFixture.componentInstance.visible()).toBe(true);
    });
  });

  describe('Content Projection', () => {
    it('should project default content', () => {
      const testFixture = TestBed.createComponent(OlBanner);
      const compiled = testFixture.nativeElement as HTMLElement;
      testFixture.detectChanges();

      const contentSlot = compiled.querySelector('.flex-1.min-w-0');
      expect(contentSlot).toBeTruthy();
    });

    it('should project CTA button content', () => {
      const testFixture = TestBed.createComponent(OlBanner);
      const compiled = testFixture.nativeElement as HTMLElement;
      testFixture.detectChanges();

      const ctaSlot = compiled.querySelector('.flex-shrink-0');
      expect(ctaSlot).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should have role="banner"', () => {
      const banner = fixture.nativeElement.querySelector('[role="banner"]');
      expect(banner).toBeTruthy();
    });

    it('should have aria-live="polite"', () => {
      const banner = fixture.nativeElement.querySelector('[aria-live="polite"]');
      expect(banner).toBeTruthy();
    });

    it('should have aria-label', () => {
      const banner = fixture.nativeElement.querySelector('[aria-label="Thông báo hệ thống"]');
      expect(banner).toBeTruthy();
    });

    it('should have aria-label on dismiss button', () => {
      const dismissBtn = fixture.nativeElement.querySelector('button[aria-label="Đóng banner"]');
      expect(dismissBtn).toBeTruthy();
    });

    it('should have focus styles on dismiss button', () => {
      const dismissBtn = fixture.nativeElement.querySelector('button[aria-label="Đóng banner"]');
      const classes = dismissBtn.className;
      expect(classes).toContain('focus:outline-none');
      expect(classes).toContain('focus:ring-2');
    });
  });

  describe('Dismiss Button Variants', () => {
    it('should apply correct dismiss button classes for brand variant', () => {
      const classes = component.dismissButtonClasses();
      expect(classes).toContain('text-white/70');
      expect(classes).toContain('hover:bg-white/10');
    });

    it('should apply correct dismiss button classes for warning variant', () => {
      fixture.componentRef.setInput('variant', 'warning');
      fixture.detectChanges();

      const classes = component.dismissButtonClasses();
      expect(classes).toContain('text-fg-warning');
      expect(classes).toContain('hover:bg-warning-medium');
    });

    it('should apply correct dismiss button classes for subtle variant', () => {
      fixture.componentRef.setInput('variant', 'subtle');
      fixture.detectChanges();

      const classes = component.dismissButtonClasses();
      expect(classes).toContain('text-body');
      expect(classes).toContain('hover:bg-neutral-quaternary');
    });
  });

  describe('Responsive Behavior', () => {
    it('should have responsive flex direction classes', () => {
      const banner = fixture.nativeElement.querySelector('[role="banner"]');
      const container = banner.querySelector('.flex');
      const classes = container.className;

      expect(classes).toContain('flex-col');
      expect(classes).toContain('sm:flex-row');
    });

    it('should have responsive text size classes', () => {
      const banner = fixture.nativeElement.querySelector('[role="banner"]');
      const contentDiv = banner.querySelector('.text-sm');
      const classes = contentDiv.className;

      expect(classes).toContain('text-sm');
      expect(classes).toContain('sm:text-base');
    });

    it('should have responsive gap classes', () => {
      const banner = fixture.nativeElement.querySelector('[role="banner"]');
      const container = banner.querySelector('.gap-3');
      const classes = container.className;

      expect(classes).toContain('gap-3');
      expect(classes).toContain('sm:gap-4');
    });
  });
});

/**
 * `type="warning"` dùng cả thang `yellow-*` bậc số, trong khi token ngữ nghĩa
 * đã có đủ và tự đổi theo chế độ. Đo `getComputedStyle` (sáng / tối):
 *
 *   bg-yellow-50   + dark:bg-yellow-950    #fffbeb / #3d2900  = `bg-warning-soft`
 *   bg-yellow-200  + dark:bg-yellow-900    #ffe79a / #6b4700  = `bg-warning-medium`
 *   border-yellow-200 + dark:border-*-900  #ffe79a / #6b4700  = `border-warning-subtle`
 *   text-yellow-800 + dark:text-yellow-300 #8f5f00 / #ffd666  = `text-fg-warning`
 *   text-yellow-950                        #3d2900            = `text-fg-warning-strong`
 *
 * Bậc số KHÔNG đổi theo chế độ (`bg-yellow-50` ra #fffbeb ở cả hai), nên phải
 * viết tay cặp `dark:`; token thì tự lo.
 */
describe('OlBanner — warning dùng token thay thang yellow', () => {
  const cls = () => {
    const f = TestBed.createComponent(OlBanner);
    f.componentRef.setInput('type', 'warning');
    f.detectChanges();
    // Chỉ đọc DOM. `JSON.stringify(componentInstance)` kéo theo cả bảng class
    // nội bộ của mọi type, nên bắt nhầm màu của type khác.
    return (f.nativeElement as HTMLElement).innerHTML;
  };

  it('không còn bậc số yellow-*', () => {
    const h = cls();
    // ĐỐI CHỨNG DƯƠNG: phải render ra HTML
    expect(h.length).toBeGreaterThan(50);
    expect(h).not.toMatch(/yellow-\d{2,3}/);
  });
});
