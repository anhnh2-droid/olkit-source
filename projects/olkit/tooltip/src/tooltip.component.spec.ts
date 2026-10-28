import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlTooltip } from './tooltip.component';
import { Component, signal } from '@angular/core';

@Component({
  template: `
    <ol-tooltip-internal
      [content]="content()"
      [theme]="theme()"
      [tooltipId]="tooltipId()"
      [arrow]="arrow()"
    />
  `,
  standalone: true,
  imports: [OlTooltip],
})
class TestHostComponent {
  content = signal('Test content');
  theme = signal<'dark' | 'light' | 'brand'>('dark');
  tooltipId = signal('test-tooltip');
  arrow = signal(true);
}

describe('OlTooltip', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let component: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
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
      component.theme.set('dark');
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-dark')).toBe(true);
      expect(tooltip?.classList.contains('text-white')).toBe(true);
      expect(tooltip?.classList.contains('shadow-lg')).toBe(true);
    });

    it('should apply light theme classes', () => {
      component.theme.set('light');
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-neutral-primary')).toBe(true);
      expect(tooltip?.classList.contains('text-heading')).toBe(true);
      expect(tooltip?.classList.contains('border')).toBe(true);
      expect(tooltip?.classList.contains('shadow-md')).toBe(true);
    });

    it('should apply brand theme classes', () => {
      component.theme.set('brand');
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-brand')).toBe(true);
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
      expect(tooltip?.classList.contains('z-tooltip')).toBe(true);
    });

    /**
     * Nội dung dài phải XUỐNG DÒNG trong `max-w-xs`, không tràn ra ngoài.
     *
     * Bản cũ khai CẢ `whitespace-nowrap` lẫn `max-w-xs`. Hai class mâu thuẫn
     * nhau và `nowrap` thắng: `max-width` chỉ bó cái HỘP, còn chữ chạy thẳng
     * ra ngoài. Đo /tooltip 2026-09-25 với nội dung 160 ký tự — hộp đúng
     * 320px nhưng `scrollWidth` lên **1070px**, chữ tràn khỏi nền tối ra cả
     * hai phía.
     *
     * Khoá CẢ HAI CHIỀU: phải có `break-words` + `max-w-xs`, và phải KHÔNG
     * còn `whitespace-nowrap` — thiếu chiều sau thì ai thêm lại nó vẫn xanh.
     */
    it('nội dung dài xuống dòng trong max-w-xs, không dùng whitespace-nowrap', () => {
      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('max-w-xs')).toBe(true);
      expect(tooltip?.classList.contains('break-words')).toBe(true);
      expect(tooltip?.classList.contains('whitespace-nowrap')).toBe(false);
    });
  });

  describe('Arrow Rendering', () => {
    it('should render arrow when enabled', () => {
      component.arrow.set(true);
      fixture.detectChanges();

      const arrow = fixture.nativeElement.querySelector('[class*="rotate-45"]');
      expect(arrow).toBeTruthy();
    });

    it('should not render arrow when disabled', () => {
      component.arrow.set(false);
      fixture.detectChanges();

      const arrow = fixture.nativeElement.querySelector('[class*="rotate-45"]');
      expect(arrow).toBeNull();
    });

    it('should have correct arrow classes for dark theme', () => {
      component.theme.set('dark');
      component.arrow.set(true);
      fixture.detectChanges();

      const arrow = fixture.nativeElement.querySelector('[class*="rotate-45"]');
      expect(arrow?.classList.contains('bg-dark')).toBe(true);
      expect(arrow?.classList.contains('rotate-45')).toBe(true);
    });

    it('should have correct arrow classes for light theme', () => {
      component.theme.set('light');
      component.arrow.set(true);
      fixture.detectChanges();

      const arrow = fixture.nativeElement.querySelector('[class*="rotate-45"]');
      expect(arrow?.classList.contains('bg-neutral-primary')).toBe(true);
      expect(arrow?.classList.contains('border')).toBe(true);
    });

    it('should have correct arrow classes for brand theme', () => {
      component.theme.set('brand');
      component.arrow.set(true);
      fixture.detectChanges();

      const arrow = fixture.nativeElement.querySelector('[class*="rotate-45"]');
      expect(arrow?.classList.contains('bg-brand')).toBe(true);
    });
  });

  describe('Content Updates', () => {
    it('should update content dynamically', () => {
      component.content.set('Updated content');
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.textContent?.trim()).toBe('Updated content');
    });

    it('should handle empty content', () => {
      component.content.set('');
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.textContent?.trim()).toBe('');
    });

    it('should handle long content', () => {
      component.content.set('This is a very long tooltip content that should wrap properly');
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('max-w-xs')).toBe(true);
    });
  });

  describe('Theme Switching', () => {
    it('should switch from dark to light theme', () => {
      component.theme.set('dark');
      fixture.detectChanges();

      let tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-dark')).toBe(true);

      component.theme.set('light');
      fixture.detectChanges();

      tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-neutral-primary')).toBe(true);
      expect(tooltip?.classList.contains('bg-dark')).toBe(false);
    });

    it('should switch to brand theme', () => {
      component.theme.set('dark');
      fixture.detectChanges();

      component.theme.set('brand');
      fixture.detectChanges();

      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.classList.contains('bg-brand')).toBe(true);
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      const tooltip = fixture.nativeElement.querySelector('[role="tooltip"]');
      expect(tooltip?.getAttribute('role')).toBe('tooltip');
      expect(tooltip?.getAttribute('id')).toBe('test-tooltip');
    });

    it('should update tooltip ID', () => {
      component.tooltipId.set('new-tooltip-id');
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
