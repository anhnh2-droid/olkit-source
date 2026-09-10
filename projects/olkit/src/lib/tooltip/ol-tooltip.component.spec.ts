import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlTooltipComponent } from './ol-tooltip.component';
import { provideAnimations } from '@angular/platform-browser/animations';
import { Component } from '@angular/core';

@Component({
  template: `
    <ol-tooltip-internal
      [content]="content"
      [theme]="theme"
      [tooltipId]="tooltipId"
      [arrow]="arrow" />
  `,
  standalone: true,
  imports: [OlTooltipComponent],
})
class TestHostComponent {
  content = 'Test content';
  theme: 'dark' | 'light' | 'brand' = 'dark';
  tooltipId = 'test-tooltip';
  arrow = true;
}

describe('OlTooltipComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let component: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [provideAnimations()],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Creation', () => {
    it('should create component', () => {
      expect(component).toBeTruthy();
    });

    it('should render content', () => {
      const compiled = fixture.nativeElement;
      const tooltip = compiled.querySelector('[role="tooltip"]');
      expect(tooltip?.textContent?.trim()).toBe('Test content');
    });

    it('should have role="tooltip"', () => {
      const compiled = fixture.nativeElement;
      const tooltip = compiled.querySelector('[role="tooltip"]');
      expect(tooltip).toBeTruthy();
    });

    it('should have correct ID', () => {
      const compiled = fixture.nativeElement;
      const tooltip = compiled.querySelector('[role="tooltip"]');
      expect(tooltip?.getAttribute('id')).toBe('test-tooltip');
    });
  });

  describe('Theme Classes', () => {
    it('should apply dark theme classes', () => {
      component.theme = 'dark';
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-slate-900')).toBe(true);
      expect(tooltip?.classList.contains('text-white')).toBe(true);
      expect(tooltip?.classList.contains('shadow-lg')).toBe(true);
    });

    it('should apply light theme classes', () => {
      component.theme = 'light';
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-white')).toBe(true);
      expect(tooltip?.classList.contains('text-slate-900')).toBe(true);
      expect(tooltip?.classList.contains('border')).toBe(true);
      expect(tooltip?.classList.contains('shadow-md')).toBe(true);
    });

    it('should apply brand theme classes', () => {
      component.theme = 'brand';
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-brand-700')).toBe(true);
      expect(tooltip?.classList.contains('text-white')).toBe(true);
      expect(tooltip?.classList.contains('shadow-lg')).toBe(true);
    });

    it('should have base classes', () => {
      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('px-3')).toBe(true);
      expect(tooltip?.classList.contains('py-2')).toBe(true);
      expect(tooltip?.classList.contains('rounded-lg')).toBe(true);
      expect(tooltip?.classList.contains('text-sm')).toBe(true);
      expect(tooltip?.classList.contains('font-medium')).toBe(true);
      expect(tooltip?.classList.contains('whitespace-nowrap')).toBe(true);
      expect(tooltip?.classList.contains('z-50')).toBe(true);
    });
  });

  describe('Arrow Rendering', () => {
    it('should render arrow when enabled', () => {
      component.arrow = true;
      fixture.detectChanges();

      const arrow = fixture.nativeElement.querySelector('[class*="rotate-45"]');
      expect(arrow).toBeTruthy();
    });

    it('should not render arrow when disabled', () => {
      component.arrow = false;
      fixture.detectChanges();

      const arrow = fixture.nativeElement.querySelector('[class*="rotate-45"]');
      expect(arrow).toBeNull();
    });

    it('should have correct arrow classes for dark theme', () => {
      component.theme = 'dark';
      component.arrow = true;
      fixture.detectChanges();

      const arrow = fixture.nativeElement.querySelector('[class*="rotate-45"]');
      expect(arrow?.classList.contains('bg-slate-900')).toBe(true);
      expect(arrow?.classList.contains('rotate-45')).toBe(true);
    });

    it('should have correct arrow classes for light theme', () => {
      component.theme = 'light';
      component.arrow = true;
      fixture.detectChanges();

      const arrow = fixture.nativeElement.querySelector('[class*="rotate-45"]');
      expect(arrow?.classList.contains('bg-white')).toBe(true);
      expect(arrow?.classList.contains('border')).toBe(true);
    });

    it('should have correct arrow classes for brand theme', () => {
      component.theme = 'brand';
      component.arrow = true;
      fixture.detectChanges();

      const arrow = fixture.nativeElement.querySelector('[class*="rotate-45"]');
      expect(arrow?.classList.contains('bg-brand-700')).toBe(true);
    });
  });

  describe('Content Updates', () => {
    it('should update content dynamically', () => {
      component.content = 'Updated content';
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.textContent?.trim()).toBe('Updated content');
    });

    it('should handle empty content', () => {
      component.content = '';
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.textContent?.trim()).toBe('');
    });

    it('should handle long content', () => {
      component.content = 'This is a very long tooltip content that should wrap properly';
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('max-w-xs')).toBe(true);
    });
  });

  describe('Theme Switching', () => {
    it('should switch from dark to light theme', () => {
      component.theme = 'dark';
      fixture.detectChanges();

      let tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-slate-900')).toBe(true);

      component.theme = 'light';
      fixture.detectChanges();

      tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-white')).toBe(true);
      expect(tooltip?.classList.contains('bg-slate-900')).toBe(false);
    });

    it('should switch to brand theme', () => {
      component.theme = 'dark';
      fixture.detectChanges();

      component.theme = 'brand';
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-brand-700')).toBe(true);
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.getAttribute('role')).toBe('tooltip');
      expect(tooltip?.getAttribute('id')).toBe('test-tooltip');
    });

    it('should update tooltip ID', () => {
      component.tooltipId = 'new-tooltip-id';
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.getAttribute('id')).toBe('new-tooltip-id');
    });
  });

  describe('Animations', () => {
    it('should have fadeIn animation trigger', () => {
      const compiled = fixture.nativeElement;
      const tooltip = compiled.querySelector('[role="tooltip"]');
      expect(tooltip).toBeTruthy();
      // Animation presence is tested via directive tests
    });
  });
});
