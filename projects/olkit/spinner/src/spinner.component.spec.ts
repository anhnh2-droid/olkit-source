import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlSpinner } from './spinner.component';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('OlSpinner', () => {
  let component: OlSpinner;
  let fixture: ComponentFixture<OlSpinner>;
  let compiled: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlSpinner],
    }).compileComponents();

    fixture = TestBed.createComponent(OlSpinner);
    component = fixture.componentInstance;
    compiled = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Default Props', () => {
    it('should have default variant as circle', () => {
      expect(component.variant()).toBe('circle');
    });

    it('should have default size as base', () => {
      expect(component.size()).toBe('base');
    });

    it('should have default color as brand', () => {
      expect(component.color()).toBe('brand');
    });

    it('should have default aria label', () => {
      expect(component.ariaLabel()).toBe('Đang tải');
    });
  });

  describe('ARIA Attributes', () => {
    it('should have role="status"', () => {
      const container = compiled.querySelector('[role="status"]');
      expect(container).toBeTruthy();
    });

    it('should have aria-live="polite"', () => {
      const container = compiled.querySelector('[aria-live="polite"]');
      expect(container).toBeTruthy();
    });

    it('should have aria-label attribute', () => {
      const container = compiled.querySelector('[aria-label]');
      expect(container).toBeTruthy();
      expect(container?.getAttribute('aria-label')).toBe('Đang tải');
    });

    it('should have sr-only text', () => {
      const srOnly = compiled.querySelector('.sr-only');
      expect(srOnly).toBeTruthy();
      expect(srOnly?.textContent).toBe('Đang tải...');
    });

    it('should accept custom aria label', () => {
      fixture.componentRef.setInput('ariaLabel', 'Loading data');
      fixture.detectChanges();

      const container = compiled.querySelector('[aria-label]');
      expect(container?.getAttribute('aria-label')).toBe('Loading data');
    });
  });

  describe('Variant Rendering', () => {
    it('should render circle variant by default', () => {
      const svg = compiled.querySelector('svg');
      expect(svg).toBeTruthy();
      expect(svg?.classList.contains('animate-spin')).toBe(true);
    });

    it('should render dots variant', () => {
      fixture.componentRef.setInput('variant', 'dots');
      fixture.detectChanges();

      const dots = compiled.querySelectorAll('.animate-bounce');
      expect(dots.length).toBe(3);
    });

    it('should render pulse variant', () => {
      fixture.componentRef.setInput('variant', 'pulse');
      fixture.detectChanges();

      const pulse = compiled.querySelector('.animate-ping');
      expect(pulse).toBeTruthy();
    });

    it('should render circle with correct SVG structure', () => {
      fixture.componentRef.setInput('variant', 'circle');
      fixture.detectChanges();

      const svg = compiled.querySelector('svg');
      const circle = svg?.querySelector('circle');
      const path = svg?.querySelector('path');

      expect(circle).toBeTruthy();
      expect(path).toBeTruthy();
    });
  });

  describe('Size Classes', () => {
    it('should apply xs size classes (w-3 h-3)', () => {
      fixture.componentRef.setInput('size', 'xs');
      fixture.detectChanges();

      const svg = compiled.querySelector('svg');
      expect(svg?.classList.contains('w-3')).toBe(true);
      expect(svg?.classList.contains('h-3')).toBe(true);
    });

    it('should apply sm size classes (w-4 h-4)', () => {
      fixture.componentRef.setInput('size', 'sm');
      fixture.detectChanges();

      const svg = compiled.querySelector('svg');
      expect(svg?.classList.contains('w-4')).toBe(true);
      expect(svg?.classList.contains('h-4')).toBe(true);
    });

    it('should apply md size classes (w-6 h-6)', () => {
      fixture.componentRef.setInput('size', 'md');
      fixture.detectChanges();

      const svg = compiled.querySelector('svg');
      expect(svg?.classList.contains('w-6')).toBe(true);
      expect(svg?.classList.contains('h-6')).toBe(true);
    });

    it('should apply lg size classes (w-9 h-9)', () => {
      fixture.componentRef.setInput('size', 'lg');
      fixture.detectChanges();

      const svg = compiled.querySelector('svg');
      expect(svg?.classList.contains('w-9')).toBe(true);
      expect(svg?.classList.contains('h-9')).toBe(true);
    });

    it('should apply xl size classes (w-12 h-12)', () => {
      fixture.componentRef.setInput('size', 'xl');
      fixture.detectChanges();

      const svg = compiled.querySelector('svg');
      expect(svg?.classList.contains('w-12')).toBe(true);
      expect(svg?.classList.contains('h-12')).toBe(true);
    });

    it('should apply correct dot sizes for dots variant', () => {
      fixture.componentRef.setInput('variant', 'dots');
      fixture.componentRef.setInput('size', 'xs');
      fixture.detectChanges();

      const dot = compiled.querySelector('.animate-bounce');
      expect(dot?.classList.contains('w-1')).toBe(true);
      expect(dot?.classList.contains('h-1')).toBe(true);
    });

    it('should apply correct pulse size for pulse variant', () => {
      fixture.componentRef.setInput('variant', 'pulse');
      fixture.componentRef.setInput('size', 'lg');
      fixture.detectChanges();

      const pulse = compiled.querySelector('.animate-ping');
      expect(pulse?.classList.contains('w-9')).toBe(true);
      expect(pulse?.classList.contains('h-9')).toBe(true);
    });
  });

  describe('Color Classes', () => {
    it('should apply brand color (text-fg-brand)', () => {
      fixture.componentRef.setInput('color', 'brand');
      fixture.detectChanges();

      const container = compiled.querySelector('[role="status"]');
      expect(container?.classList.contains('text-fg-brand')).toBe(true);
    });

    it('should apply white color (text-white)', () => {
      fixture.componentRef.setInput('color', 'white');
      fixture.detectChanges();

      const container = compiled.querySelector('[role="status"]');
      expect(container?.classList.contains('text-white')).toBe(true);
    });

    it('should apply success color (text-emerald-600)', () => {
      fixture.componentRef.setInput('color', 'success');
      fixture.detectChanges();

      const container = compiled.querySelector('[role="status"]');
      expect(container?.classList.contains('text-emerald-600')).toBe(true);
    });

    it('should apply warning color (text-yellow-500)', () => {
      fixture.componentRef.setInput('color', 'warning');
      fixture.detectChanges();

      const container = compiled.querySelector('[role="status"]');
      expect(container?.classList.contains('text-yellow-500')).toBe(true);
    });

    it('should apply danger color (text-fg-danger)', () => {
      fixture.componentRef.setInput('color', 'danger');
      fixture.detectChanges();

      const container = compiled.querySelector('[role="status"]');
      expect(container?.classList.contains('text-fg-danger')).toBe(true);
      // ĐỐI CHỨNG: màu thô cũ phải BIẾN MẤT, không tồn tại song song
      expect(container?.classList.contains('text-rose-600')).toBe(false);
    });

    it('should apply gray color (text-fg-disabled)', () => {
      fixture.componentRef.setInput('color', 'gray');
      fixture.detectChanges();

      const container = compiled.querySelector('[role="status"]');
      expect(container?.classList.contains('text-fg-disabled')).toBe(true);
    });
  });

  describe('Computed Classes', () => {
    it('should compute spinnerClasses correctly', () => {
      const classes = component.spinnerClasses();
      expect(classes).toContain('inline-flex');
      expect(classes).toContain('items-center');
      expect(classes).toContain('justify-center');
      expect(classes).toContain('text-fg-brand');
    });

    it('should compute sizeClasses correctly for md', () => {
      const classes = component.sizeClasses();
      expect(classes).toBe('w-6 h-6');
    });

    it('should compute sizeClasses correctly for xl', () => {
      fixture.componentRef.setInput('size', 'xl');
      fixture.detectChanges();

      const classes = component.sizeClasses();
      expect(classes).toBe('w-12 h-12');
    });

    it('should compute dotClasses with rounded-full', () => {
      const classes = component.dotClasses();
      expect(classes).toContain('rounded-full');
      expect(classes).toContain('bg-current');
    });

    it('should compute pulseClasses with rounded-full and opacity', () => {
      const classes = component.pulseClasses();
      expect(classes).toContain('rounded-full');
      expect(classes).toContain('bg-current');
      expect(classes).toContain('opacity-75');
    });
  });

  describe('Animation Classes', () => {
    it('should have animate-spin for circle variant', () => {
      fixture.componentRef.setInput('variant', 'circle');
      fixture.detectChanges();

      const svg = compiled.querySelector('.animate-spin');
      expect(svg).toBeTruthy();
    });

    it('should have animate-bounce for dots variant', () => {
      fixture.componentRef.setInput('variant', 'dots');
      fixture.detectChanges();

      const dots = compiled.querySelectorAll('.animate-bounce');
      expect(dots.length).toBe(3);
    });

    it('should have staggered animation delays for dots', () => {
      fixture.componentRef.setInput('variant', 'dots');
      fixture.detectChanges();

      const dots = compiled.querySelectorAll('.animate-bounce');
      const firstDot = dots[0] as HTMLElement;
      const secondDot = dots[1] as HTMLElement;
      const thirdDot = dots[2] as HTMLElement;

      expect(firstDot.style.animationDelay).toBe('0ms');
      expect(secondDot.style.animationDelay).toBe('150ms');
      expect(thirdDot.style.animationDelay).toBe('300ms');
    });

    it('should have animate-ping for pulse variant', () => {
      fixture.componentRef.setInput('variant', 'pulse');
      fixture.detectChanges();

      const pulse = compiled.querySelector('.animate-ping');
      expect(pulse).toBeTruthy();
    });
  });

  describe('Container Structure', () => {
    it('should have inline-flex container', () => {
      const container = compiled.querySelector('.inline-flex');
      expect(container).toBeTruthy();
    });

    it('should have items-center and justify-center', () => {
      const container = compiled.querySelector('[role="status"]');
      expect(container?.classList.contains('items-center')).toBe(true);
      expect(container?.classList.contains('justify-center')).toBe(true);
    });
  });

  describe('Integration Tests', () => {
    it('should render dots variant with lg size and success color', () => {
      fixture.componentRef.setInput('variant', 'dots');
      fixture.componentRef.setInput('size', 'lg');
      fixture.componentRef.setInput('color', 'success');
      fixture.detectChanges();

      const container = compiled.querySelector('[role="status"]');
      const dots = compiled.querySelectorAll('.animate-bounce');

      expect(container?.classList.contains('text-emerald-600')).toBe(true);
      expect(dots.length).toBe(3);

      const firstDot = dots[0] as HTMLElement;
      expect(firstDot.classList.contains('w-3')).toBe(true);
      expect(firstDot.classList.contains('h-3')).toBe(true);
    });

    it('should render pulse variant with xs size and danger color', () => {
      fixture.componentRef.setInput('variant', 'pulse');
      fixture.componentRef.setInput('size', 'xs');
      fixture.componentRef.setInput('color', 'danger');
      fixture.detectChanges();

      const container = compiled.querySelector('[role="status"]');
      const pulse = compiled.querySelector('.animate-ping');

      expect(container?.classList.contains('text-fg-danger')).toBe(true);
      expect(pulse?.classList.contains('w-3')).toBe(true);
      expect(pulse?.classList.contains('h-3')).toBe(true);
    });

    it('should render circle variant with xl size and white color', () => {
      fixture.componentRef.setInput('variant', 'circle');
      fixture.componentRef.setInput('size', 'xl');
      fixture.componentRef.setInput('color', 'white');
      fixture.detectChanges();

      const container = compiled.querySelector('[role="status"]');
      const svg = compiled.querySelector('svg');

      expect(container?.classList.contains('text-white')).toBe(true);
      expect(svg?.classList.contains('w-12')).toBe(true);
      expect(svg?.classList.contains('h-12')).toBe(true);
      expect(svg?.classList.contains('animate-spin')).toBe(true);
    });
  });

  describe('Reactive Updates', () => {
    it('should update variant reactively', () => {
      let svg = compiled.querySelector('svg');
      expect(svg).toBeTruthy();

      fixture.componentRef.setInput('variant', 'dots');
      fixture.detectChanges();

      svg = compiled.querySelector('svg');
      const dots = compiled.querySelectorAll('.animate-bounce');
      expect(svg).toBeFalsy();
      expect(dots.length).toBe(3);
    });

    it('should update size reactively', () => {
      let svg = compiled.querySelector('svg');
      expect(svg?.classList.contains('w-6')).toBe(true);

      fixture.componentRef.setInput('size', 'xl');
      fixture.detectChanges();

      svg = compiled.querySelector('svg');
      expect(svg?.classList.contains('w-12')).toBe(true);
      expect(svg?.classList.contains('w-6')).toBe(false);
    });

    it('should update color reactively', () => {
      let container = compiled.querySelector('[role="status"]');
      expect(container?.classList.contains('text-fg-brand')).toBe(true);

      fixture.componentRef.setInput('color', 'success');
      fixture.detectChanges();

      container = compiled.querySelector('[role="status"]');
      expect(container?.classList.contains('text-emerald-600')).toBe(true);
      expect(container?.classList.contains('text-fg-brand')).toBe(false);
    });
  });
});
