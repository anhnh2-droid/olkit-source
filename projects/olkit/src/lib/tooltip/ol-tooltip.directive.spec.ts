import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Component, DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';
import { OlTooltipDirective } from './ol-tooltip.directive';
import { PositioningService } from '../shared/services/positioning.service';
import { provideAnimations } from '@angular/platform-browser/animations';

@Component({
  template: `
    <button
      [olTooltip]="tooltipContent"
      [tooltipPosition]="position"
      [tooltipTheme]="theme"
      [tooltipDelay]="delay"
      [tooltipDisabled]="disabled"
      [tooltipArrow]="arrow"
      data-testid="trigger">
      Trigger
    </button>
  `,
  standalone: true,
  imports: [OlTooltipDirective],
})
class TestHostComponent {
  tooltipContent = 'Test tooltip';
  position: 'top' | 'bottom' | 'left' | 'right' = 'top';
  theme: 'dark' | 'light' | 'brand' = 'dark';
  delay = 150;
  disabled = false;
  arrow = true;
}

describe('OlTooltipDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let component: TestHostComponent;
  let triggerElement: DebugElement;
  let positioningService: jasmine.SpyObj<PositioningService>;

  beforeEach(async () => {
    const positioningSpy = jasmine.createSpyObj('PositioningService', [
      'computeAndApply',
      'autoUpdate',
      'applyPosition',
      'applyArrowPosition',
    ]);

    positioningSpy.computeAndApply.and.returnValue(
      Promise.resolve({
        x: 0,
        y: 0,
        placement: 'top',
        middlewareData: {},
        strategy: 'absolute' as const,
      })
    );

    positioningSpy.autoUpdate.and.returnValue(() => {});

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        provideAnimations(),
        { provide: PositioningService, useValue: positioningSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    component = fixture.componentInstance;
    triggerElement = fixture.debugElement.query(By.css('[data-testid="trigger"]'));
    positioningService = TestBed.inject(
      PositioningService
    ) as jasmine.SpyObj<PositioningService>;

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
    it('should show tooltip on mouseenter after delay', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(100);
      expect(document.querySelector('[role="tooltip"]')).toBeNull();

      tick(50); // Total 150ms
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();
    }));

    it('should hide tooltip on mouseleave', fakeAsync(() => {
      // Show tooltip
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();

      // Hide tooltip
      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      tick(250); // 100ms delay + 150ms animation
      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    }));

    it('should not show tooltip if mouseleave before delay', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(100);
      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      tick(100);

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    }));

    it('should respect custom delay', fakeAsync(() => {
      component.delay = 500;
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(400);
      expect(document.querySelector('[role="tooltip"]')).toBeNull();

      tick(100); // Total 500ms
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();
    }));

    it('should show immediately with zero delay', fakeAsync(() => {
      component.delay = 0;
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(0);
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();
    }));
  });

  describe('Show/Hide with Focus Events', () => {
    it('should show tooltip immediately on focus', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('focus'));
      tick(0);
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();
    }));

    it('should hide tooltip immediately on blur', fakeAsync(() => {
      // Show tooltip
      triggerElement.nativeElement.dispatchEvent(new Event('focus'));
      tick(0);
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();

      // Hide tooltip
      triggerElement.nativeElement.dispatchEvent(new Event('blur'));
      tick(0);
      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    }));
  });

  describe('Touch Events', () => {
    it('should show tooltip on touchstart', fakeAsync(() => {
      const touchEvent = new TouchEvent('touchstart', {
        bubbles: true,
        cancelable: true,
      });

      triggerElement.nativeElement.dispatchEvent(touchEvent);
      tick(0);
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();
    }));

    it('should auto-hide tooltip after 2s on touch', fakeAsync(() => {
      const touchEvent = new TouchEvent('touchstart', {
        bubbles: true,
        cancelable: true,
      });

      triggerElement.nativeElement.dispatchEvent(touchEvent);
      tick(0);
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();

      tick(2000); // Auto-hide after 2s
      tick(150); // Animation
      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    }));

    it('should clear auto-hide on touchend', fakeAsync(() => {
      const touchStartEvent = new TouchEvent('touchstart', {
        bubbles: true,
        cancelable: true,
      });
      const touchEndEvent = new TouchEvent('touchend', {
        bubbles: true,
        cancelable: true,
      });

      triggerElement.nativeElement.dispatchEvent(touchStartEvent);
      tick(0);
      triggerElement.nativeElement.dispatchEvent(touchEndEvent);
      tick(2000);

      // Tooltip should still be visible (no auto-hide)
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();
    }));
  });

  describe('Tooltip Content', () => {
    it('should display correct content', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.textContent?.trim()).toBe('Test tooltip');
    }));

    it('should not show tooltip with empty content', fakeAsync(() => {
      component.tooltipContent = '';
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    }));

    it('should not show tooltip with whitespace-only content', fakeAsync(() => {
      component.tooltipContent = '   ';
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    }));

    it('should update content dynamically', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      let tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.textContent?.trim()).toBe('Test tooltip');

      // Hide and change content
      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      tick(250);

      component.tooltipContent = 'Updated tooltip';
      fixture.detectChanges();

      // Show again
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.textContent?.trim()).toBe('Updated tooltip');
    }));
  });

  describe('Theme Styles', () => {
    it('should apply dark theme classes', fakeAsync(() => {
      component.theme = 'dark';
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-slate-900')).toBe(true);
      expect(tooltip?.classList.contains('text-white')).toBe(true);
    }));

    it('should apply light theme classes', fakeAsync(() => {
      component.theme = 'light';
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-white')).toBe(true);
      expect(tooltip?.classList.contains('text-slate-900')).toBe(true);
      expect(tooltip?.classList.contains('border')).toBe(true);
    }));

    it('should apply brand theme classes', fakeAsync(() => {
      component.theme = 'brand';
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-brand-700')).toBe(true);
      expect(tooltip?.classList.contains('text-white')).toBe(true);
    }));
  });

  describe('Positioning', () => {
    it('should call positioning service with correct placement', fakeAsync(() => {
      component.position = 'bottom';
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      expect(positioningService.computeAndApply).toHaveBeenCalledWith(
        triggerElement.nativeElement,
        jasmine.any(HTMLElement),
        jasmine.objectContaining({
          placement: 'bottom',
          offset: 8,
          flip: true,
          shift: true,
        })
      );
    }));

    it('should setup auto update', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      expect(positioningService.autoUpdate).toHaveBeenCalled();
    }));

    it('should pass arrow element when enabled', fakeAsync(() => {
      component.arrow = true;
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const call = positioningService.computeAndApply.calls.mostRecent();
      expect(call.args[2].arrow).toBeTruthy();
    }));

    it('should not pass arrow element when disabled', fakeAsync(() => {
      component.arrow = false;
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const call = positioningService.computeAndApply.calls.mostRecent();
      expect(call.args[2].arrow).toBeUndefined();
    }));
  });

  describe('Disabled State', () => {
    it('should not show tooltip when disabled', fakeAsync(() => {
      component.disabled = true;
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    }));

    it('should hide existing tooltip when disabled', fakeAsync(() => {
      // Show tooltip
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();

      // Disable
      component.disabled = true;
      fixture.detectChanges();
      tick(0);

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    }));

    it('should not show on focus when disabled', fakeAsync(() => {
      component.disabled = true;
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('focus'));
      tick(0);

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    }));
  });

  describe('ARIA Attributes', () => {
    it('should add aria-describedby when tooltip is shown', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const ariaDescribedBy =
        triggerElement.nativeElement.getAttribute('aria-describedby');
      expect(ariaDescribedBy).toBeTruthy();
      expect(ariaDescribedBy).toContain('ol-tooltip-');
    }));

    it('should remove aria-describedby when tooltip is hidden', fakeAsync(() => {
      // Show
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);
      expect(
        triggerElement.nativeElement.getAttribute('aria-describedby')
      ).toBeTruthy();

      // Hide
      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      tick(250);
      expect(
        triggerElement.nativeElement.getAttribute('aria-describedby')
      ).toBeNull();
    }));

    it('should have matching tooltip ID', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const ariaDescribedBy =
        triggerElement.nativeElement.getAttribute('aria-describedby');
      const tooltip = document.querySelector('[role="tooltip"]');
      const tooltipId = tooltip?.getAttribute('id');

      expect(ariaDescribedBy).toBe(tooltipId);
    }));

    it('should have role="tooltip" on tooltip element', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip).toBeTruthy();
    }));
  });

  describe('Arrow Rendering', () => {
    it('should render arrow when enabled', fakeAsync(() => {
      component.arrow = true;
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const tooltip = document.querySelector('[role="tooltip"]');
      const arrow = tooltip?.querySelector('[class*="rotate-45"]');
      expect(arrow).toBeTruthy();
    }));

    it('should not render arrow when disabled', fakeAsync(() => {
      component.arrow = false;
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const tooltip = document.querySelector('[role="tooltip"]');
      const arrow = tooltip?.querySelector('[class*="rotate-45"]');
      expect(arrow).toBeNull();
    }));
  });

  describe('Cleanup and Memory Management', () => {
    it('should cleanup on directive destroy', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);
      expect(document.querySelector('[role="tooltip"]')).toBeTruthy();

      fixture.destroy();
      tick(0);

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    }));

    it('should clear pending show timeout on destroy', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(100); // Before tooltip shows

      fixture.destroy();
      tick(100);

      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    }));

    it('should cleanup auto update on hide', fakeAsync(() => {
      const cleanupSpy = jasmine.createSpy('cleanup');
      positioningService.autoUpdate.and.returnValue(cleanupSpy);

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      tick(250);

      expect(cleanupSpy).toHaveBeenCalled();
    }));

    it('should remove tooltip from DOM on destroy', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.parentElement).toBe(document.body);

      fixture.destroy();
      tick(0);

      expect(tooltip?.parentElement).toBeNull();
    }));
  });

  describe('Multiple Tooltips', () => {
    it('should not show multiple tooltips on same element', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      // Try to show again
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const tooltips = document.querySelectorAll('[role="tooltip"]');
      expect(tooltips.length).toBe(1);
    }));

    it('should handle rapid hover in/out', fakeAsync(() => {
      // Rapid hover in and out
      for (let i = 0; i < 5; i++) {
        triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
        tick(50);
        triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
        tick(50);
      }

      const tooltips = document.querySelectorAll('[role="tooltip"]');
      expect(tooltips.length).toBeLessThanOrEqual(1);
    }));
  });

  describe('Edge Cases', () => {
    it('should handle tooltip appended to body', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.parentElement).toBe(document.body);
    }));

    it('should handle position changes', fakeAsync(() => {
      component.position = 'top';
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      tick(250);

      component.position = 'bottom';
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      const lastCall = positioningService.computeAndApply.calls.mostRecent();
      expect(lastCall.args[2].placement).toBe('bottom');
    }));

    it('should handle theme changes', fakeAsync(() => {
      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      let tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-slate-900')).toBe(true);

      triggerElement.nativeElement.dispatchEvent(new Event('mouseleave'));
      tick(250);

      component.theme = 'light';
      fixture.detectChanges();

      triggerElement.nativeElement.dispatchEvent(new Event('mouseenter'));
      tick(150);

      tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-white')).toBe(true);
    }));
  });
});
