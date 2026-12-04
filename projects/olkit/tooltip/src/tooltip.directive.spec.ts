import type { Mocked } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, DebugElement, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { OlTooltipDirective } from './tooltip.directive';
import { OlPositioningService } from '@edmicro/olkit/core';

@Component({
  template: `
    <button
      [olTooltip]="tooltipContent()"
      [tooltipPosition]="position()"
      [tooltipTheme]="theme()"
      [tooltipDelay]="delay()"
      [tooltipDisabled]="disabled()"
      [tooltipArrow]="arrow()"
      data-testid="trigger"
    >
      Trigger
    </button>
  `,
  standalone: true,
  imports: [OlTooltipDirective],
})
class TestHostComponent {
  tooltipContent = signal('Test tooltip');
  position = signal<'top' | 'bottom' | 'left' | 'right'>('top');
  theme = signal<'dark' | 'light' | 'brand'>('dark');
  delay = signal(150);
  disabled = signal(false);
  arrow = signal(true);
}

describe('OlTooltipDirective', () => {
  // Dự án chạy zoneless nên không có zone.js/testing -> fakeAsync/tick của
  // Angular không dùng được. Thay bằng fake timers của Vitest.
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  let fixture: ComponentFixture<TestHostComponent>;
  let component: TestHostComponent;
  let triggerElement: DebugElement;
  let positioningService: Mocked<OlPositioningService>;

  beforeEach(async () => {
    const positioningSpy = {
      computeAndApply: vi.fn(),
      autoUpdate: vi.fn(),
      applyPosition: vi.fn(),
      applyArrowPosition: vi.fn(),
    };

    positioningSpy.computeAndApply.mockReturnValue(
      Promise.resolve({
        x: 0,
        y: 0,
        placement: 'top',
        middlewareData: {},
        strategy: 'absolute' as const,
      }),
    );

    positioningSpy.autoUpdate.mockReturnValue(() => {});

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [{ provide: OlPositioningService, useValue: positioningSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    component = fixture.componentInstance;
    triggerElement = fixture.debugElement.query(By.css('[data-testid="trigger"]'));
    positioningService = TestBed.inject(
      OlPositioningService,
    ) as unknown as Mocked<OlPositioningService>;

    fixture.detectChanges();
  });

  afterEach(() => {
    // Clean up any tooltips in DOM
    document.querySelectorAll('[role="tooltip"]').forEach((el) => el.remove());
  });

  describe('Directive Creation', () => {
    it('should create directive', () => {
      expect(triggerElement).toBeTruthy();
    });

    it('should not show tooltip initially', () => {
      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip).toBeNull();
    });
  });

  describe('Show/Hide with Mouse Events', () => {
    it('should show tooltip on mouseenter after delay', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(100);
      fixture.detectChanges();
      expect(document.querySelector('[role="tooltip"]')).toBeNull();

      vi.advanceTimersByTime(50); // Total 150ms
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();
    });
    it('should hide tooltip on mouseleave', () => {
      // Show tooltip
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();

      // Hide tooltip
      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      vi.advanceTimersByTime(250); // 100ms delay + 150ms animation
      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    });
    it('should not show tooltip if mouseleave before delay', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(100);
      fixture.detectChanges();
      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      vi.advanceTimersByTime(100);
      fixture.detectChanges();

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    });
    it('should respect custom delay', () => {
      component.delay.set(500);
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(400);
      fixture.detectChanges();
      expect(document.querySelector('[role="tooltip"]')).toBeNull();

      vi.advanceTimersByTime(100); // Total 500ms
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();
    });
    it('should show immediately with zero delay', () => {
      component.delay.set(0);
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(0);
      fixture.detectChanges();
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();
    });
  });

  describe('Show/Hide with Focus Events', () => {
    it('should show tooltip immediately on focus', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('focus'));
      vi.advanceTimersByTime(0);
      fixture.detectChanges();
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();
    });
    it('should hide tooltip immediately on blur', () => {
      // Show tooltip
      triggerElement.nativeElement.dispatchEvent(new Event('focus'));
      vi.advanceTimersByTime(0);
      fixture.detectChanges();
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();

      // Hide tooltip
      triggerElement.nativeElement.dispatchEvent(new Event('blur'));
      vi.advanceTimersByTime(0);
      fixture.detectChanges();
      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    });
  });

  describe('Touch Events', () => {
    const touch = (type: string) => {
      const e = new TouchEvent(type, { bubbles: true, cancelable: true });
      triggerElement.nativeElement.dispatchEvent(e);
      return e;
    };
    const tip = () => document.querySelector('[role="tooltip"]');

    it('chạm NHANH: không preventDefault (click đi qua), không hiện tooltip', () => {
      const start = touch('touchstart');
      expect(start.defaultPrevented).toBe(false);
      vi.advanceTimersByTime(100);
      touch('touchend');
      vi.advanceTimersByTime(1000);
      fixture.detectChanges();
      expect(tip()).toBeNull();
    });

    it('click sau cú chạm vẫn tới nút (bản cũ huỷ click → nút icon không bấm được)', () => {
      const clicked = vi.fn();
      triggerElement.nativeElement.addEventListener('click', clicked);
      const start = touch('touchstart');
      touch('touchend');
      // trình duyệt chỉ sinh click khi touchstart KHÔNG bị preventDefault
      if (!start.defaultPrevented) triggerElement.nativeElement.click();
      expect(clicked).toHaveBeenCalledTimes(1);
    });

    it('NHẤN GIỮ 500ms thì hiện tooltip, tự ẩn sau 2s', () => {
      touch('touchstart');
      vi.advanceTimersByTime(499);
      fixture.detectChanges();
      expect(tip()).toBeNull();
      vi.advanceTimersByTime(1);
      fixture.detectChanges();
      expect(tip()).toBeTruthy();

      touch('touchend');
      vi.advanceTimersByTime(2000);
      vi.advanceTimersByTime(150); // animation
      expect(tip()).toBeNull();
    });

    it('vuốt (touchmove) huỷ nhấn giữ', () => {
      touch('touchstart');
      vi.advanceTimersByTime(200);
      touch('touchmove');
      vi.advanceTimersByTime(1000);
      fixture.detectChanges();
      expect(tip()).toBeNull();
    });

    it('mouseenter / focus trình duyệt tự sinh ngay sau cú chạm không bật tooltip', () => {
      touch('touchstart');
      touch('touchend');
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      triggerElement.nativeElement.dispatchEvent(new Event('focus'));
      vi.advanceTimersByTime(1000);
      fixture.detectChanges();
      expect(tip()).toBeNull();
    });

    it('đối chứng: hết 800ms sau cú chạm thì focus bàn phím vẫn hiện tooltip', () => {
      touch('touchstart');
      touch('touchend');
      vi.advanceTimersByTime(900);
      triggerElement.nativeElement.dispatchEvent(new Event('focus'));
      vi.advanceTimersByTime(0);
      fixture.detectChanges();
      expect(tip()).toBeTruthy();
    });
  });

  describe('Tooltip Content', () => {
    it('should display correct content', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.textContent?.trim()).toBe('Test tooltip');
    });
    it('should not show tooltip with empty content', () => {
      component.tooltipContent.set('');
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    });
    it('should not show tooltip with whitespace-only content', () => {
      component.tooltipContent.set('   ');
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    });
    it('should update content dynamically', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      let tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.textContent?.trim()).toBe('Test tooltip');

      // Hide and change content
      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      vi.advanceTimersByTime(250);
      fixture.detectChanges();

      component.tooltipContent.set('Updated tooltip');
      fixture.detectChanges();

      // Show again
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.textContent?.trim()).toBe('Updated tooltip');
    });
  });

  describe('Theme Styles', () => {
    it('should apply dark theme classes', () => {
      component.theme.set('dark');
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-dark')).toBe(true);
      expect(tooltip?.classList.contains('text-white')).toBe(true);
    });
    it('should apply light theme classes', () => {
      component.theme.set('light');
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-neutral-primary')).toBe(true);
      expect(tooltip?.classList.contains('text-heading')).toBe(true);
      expect(tooltip?.classList.contains('border')).toBe(true);
    });
    it('should apply brand theme classes', () => {
      component.theme.set('brand');
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-brand')).toBe(true);
      expect(tooltip?.classList.contains('text-white')).toBe(true);
    });
  });

  describe('Positioning', () => {
    it('should call positioning service with correct placement', () => {
      component.position.set('bottom');
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      expect(positioningService.computeAndApply).toHaveBeenCalledWith(
        triggerElement.nativeElement,
        expect.any(HTMLElement),
        expect.objectContaining({
          placement: 'bottom',
          offset: 8,
          flip: true,
          shift: true,
        }),
      );
    });
    it('should setup auto update', async () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();
      await vi.runOnlyPendingTimersAsync();

      expect(positioningService.autoUpdate).toHaveBeenCalled();
    });
    it('should pass arrow element when enabled', async () => {
      component.arrow.set(true);
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();
      await vi.runOnlyPendingTimersAsync();

      const call = positioningService.computeAndApply.mock.lastCall;
      expect(call![2]!.arrow).toBeTruthy();
    });
    it('should not pass arrow element when disabled', () => {
      component.arrow.set(false);
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const call = positioningService.computeAndApply.mock.lastCall;
      expect(call![2]!.arrow).toBeUndefined();
    });
  });

  describe('Disabled State', () => {
    it('should not show tooltip when disabled', () => {
      component.disabled.set(true);
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    });
    it('should hide existing tooltip when disabled', () => {
      // Show tooltip
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();

      // Disable
      component.disabled.set(true);
      fixture.detectChanges();
      vi.advanceTimersByTime(0);
      fixture.detectChanges();

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    });
    it('should not show on focus when disabled', () => {
      component.disabled.set(true);
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('focus'));
      vi.advanceTimersByTime(0);
      fixture.detectChanges();

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    });
  });

  describe('ARIA Attributes', () => {
    it('should add aria-describedby when tooltip is shown', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const ariaDescribedBy = triggerElement.nativeElement.getAttribute('aria-describedby');
      expect(ariaDescribedBy).toBeTruthy();
      expect(ariaDescribedBy).toContain('ol-tooltip-');
    });
    it('should remove aria-describedby when tooltip is hidden', () => {
      // Show
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();
      expect(triggerElement.nativeElement.getAttribute('aria-describedby')).toBeTruthy();

      // Hide
      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      vi.advanceTimersByTime(250);
      fixture.detectChanges();
      expect(triggerElement.nativeElement.getAttribute('aria-describedby')).toBeNull();
    });
    it('should have matching tooltip ID', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const ariaDescribedBy = triggerElement.nativeElement.getAttribute('aria-describedby');
      const tooltip = document.querySelector('[role="tooltip"]');
      const tooltipId = tooltip?.getAttribute('id');

      expect(ariaDescribedBy).toBe(tooltipId);
    });
    it('should have role="tooltip" on tooltip element', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip).toBeTruthy();
    });
  });

  describe('Arrow Rendering', () => {
    it('should render arrow when enabled', () => {
      component.arrow.set(true);
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const tooltip = document.querySelector('[role="tooltip"]');
      const arrow = tooltip?.querySelector('[class*="rotate-45"]');
      expect(arrow).toBeTruthy();
    });
    it('should not render arrow when disabled', () => {
      component.arrow.set(false);
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const tooltip = document.querySelector('[role="tooltip"]');
      const arrow = tooltip?.querySelector('[class*="rotate-45"]');
      expect(arrow).toBeNull();
    });
  });

  describe('Cleanup and Memory Management', () => {
    it('should cleanup on directive destroy', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();

      fixture.destroy();
      vi.advanceTimersByTime(0);
      fixture.detectChanges();

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    });
    it('should clear pending show timeout on destroy', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(100); // Before tooltip shows

      fixture.destroy();
      vi.advanceTimersByTime(100);
      fixture.detectChanges();

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    });
    it('should cleanup auto update on hide', async () => {
      const cleanupSpy = vi.fn();
      positioningService.autoUpdate.mockReturnValue(cleanupSpy);

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();
      await vi.runOnlyPendingTimersAsync();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      vi.advanceTimersByTime(250);
      fixture.detectChanges();

      expect(cleanupSpy).toHaveBeenCalled();
    });
    it('should remove tooltip from DOM on destroy', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.parentElement?.classList).toContain('ol-overlay-container');

      fixture.destroy();
      vi.advanceTimersByTime(0);
      fixture.detectChanges();

      expect(tooltip?.parentElement).toBeNull();
    });
  });

  describe('Multiple Tooltips', () => {
    it('should not show multiple tooltips on same element', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      // Try to show again
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const tooltips = document.querySelectorAll('[role="tooltip"]');
      expect(tooltips.length).toBe(1);
    });
    it('should handle rapid hover in/out', () => {
      // Rapid hover in and out
      for (let i = 0; i < 5; i++) {
        triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
        vi.advanceTimersByTime(50);
        fixture.detectChanges();
        triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
        vi.advanceTimersByTime(50);
        fixture.detectChanges();
      }

      const tooltips = document.querySelectorAll('[role="tooltip"]');
      expect(tooltips.length).toBeLessThanOrEqual(1);
    });
  });

  describe('Edge Cases', () => {
    it('should append tooltip to the overlay container on body', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.parentElement?.classList).toContain('ol-overlay-container');
      expect(tooltip?.parentElement?.parentElement).toBe(document.body);
    });
    it('should handle position changes', () => {
      component.position.set('top');
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      vi.advanceTimersByTime(250);
      fixture.detectChanges();

      component.position.set('bottom');
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      const lastCall = positioningService.computeAndApply.mock.lastCall;
      expect(lastCall![2]!.placement).toBe('bottom');
    });
    it('should handle theme changes', () => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      let tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-dark')).toBe(true);

      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      vi.advanceTimersByTime(250);
      fixture.detectChanges();

      component.theme.set('light');
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      vi.advanceTimersByTime(150);
      fixture.detectChanges();

      tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-neutral-primary')).toBe(true);
    });
  });
});
