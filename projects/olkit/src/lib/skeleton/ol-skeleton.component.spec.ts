import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlSkeletonComponent } from './ol-skeleton.component';

describe('OlSkeletonComponent', () => {
  let component: OlSkeletonComponent;
  let fixture: ComponentFixture<OlSkeletonComponent>;
  let compiled: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlSkeletonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OlSkeletonComponent);
    component = fixture.componentInstance;
    compiled = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Type variants', () => {
    it('should render text type with default dimensions', () => {
      fixture.componentRef.setInput('type', 'text');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.style.width).toBe('100%');
      expect(div?.style.height).toBe('1rem');
    });

    it('should render avatar type with square dimensions', () => {
      fixture.componentRef.setInput('type', 'avatar');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.style.width).toBe('40px');
      expect(div?.style.height).toBe('40px');
      expect(div?.classList.contains('rounded-full')).toBe(true);
    });

    it('should render card type with preset dimensions', () => {
      fixture.componentRef.setInput('type', 'card');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.style.width).toBe('100%');
      expect(div?.style.height).toBe('200px');
    });

    it('should render button type with preset dimensions', () => {
      fixture.componentRef.setInput('type', 'button');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.style.width).toBe('80px');
      expect(div?.style.height).toBe('36px');
    });

    it('should render image type with aspect ratio', () => {
      fixture.componentRef.setInput('type', 'image');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.style.width).toBe('100%');
      expect(div?.style.aspectRatio).toBe('16 / 9');
    });

    it('should render image type with 4:3 aspect ratio', () => {
      fixture.componentRef.setInput('type', 'image');
      fixture.componentRef.setInput('aspectRatio', '4/3');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.style.aspectRatio).toBe('4 / 3');
    });

    it('should render custom type with specified dimensions', () => {
      fixture.componentRef.setInput('type', 'custom');
      fixture.componentRef.setInput('width', '300px');
      fixture.componentRef.setInput('height', '150px');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.style.width).toBe('300px');
      expect(div?.style.height).toBe('150px');
    });
  });

  describe('Custom dimensions', () => {
    it('should override width for text type', () => {
      fixture.componentRef.setInput('type', 'text');
      fixture.componentRef.setInput('width', '50%');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.style.width).toBe('50%');
    });

    it('should override height for text type', () => {
      fixture.componentRef.setInput('type', 'text');
      fixture.componentRef.setInput('height', '2rem');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.style.height).toBe('2rem');
    });

    it('should override avatar size with custom width', () => {
      fixture.componentRef.setInput('type', 'avatar');
      fixture.componentRef.setInput('width', '64px');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.style.width).toBe('64px');
      expect(div?.style.height).toBe('64px');
    });

    it('should override image height instead of using aspect ratio', () => {
      fixture.componentRef.setInput('type', 'image');
      fixture.componentRef.setInput('height', '300px');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.style.height).toBe('300px');
      expect(div?.style.aspectRatio).toBeFalsy();
    });
  });

  describe('Rounded variants', () => {
    it('should apply rounded-md by default', () => {
      const div = compiled.querySelector('div');
      expect(div?.classList.contains('rounded-md')).toBe(true);
    });

    it('should apply rounded-none', () => {
      fixture.componentRef.setInput('rounded', 'none');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.classList.contains('rounded-none')).toBe(true);
    });

    it('should apply rounded-sm', () => {
      fixture.componentRef.setInput('rounded', 'sm');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.classList.contains('rounded-sm')).toBe(true);
    });

    it('should apply rounded-lg', () => {
      fixture.componentRef.setInput('rounded', 'lg');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.classList.contains('rounded-lg')).toBe(true);
    });

    it('should apply rounded-md (12px theo Figma ol-skeleton)', () => {
      fixture.componentRef.setInput('rounded', 'xl');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.classList.contains('rounded-md')).toBe(true);
    });

    it('should apply rounded-full', () => {
      fixture.componentRef.setInput('rounded', 'full');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.classList.contains('rounded-full')).toBe(true);
    });

    it('should always apply rounded-full for avatar type', () => {
      fixture.componentRef.setInput('type', 'avatar');
      fixture.componentRef.setInput('rounded', 'sm');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.classList.contains('rounded-full')).toBe(true);
      expect(div?.classList.contains('rounded-sm')).toBe(false);
    });
  });

  describe('Animation variants', () => {
    it('should apply pulse animation by default', () => {
      const div = compiled.querySelector('div');
      expect(div?.classList.contains('animate-pulse')).toBe(true);
    });

    it('should apply wave animation classes', () => {
      fixture.componentRef.setInput('animation', 'wave');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.classList.contains('relative')).toBe(true);
      expect(div?.classList.contains('overflow-hidden')).toBe(true);
      expect(div?.classList.contains('before:absolute')).toBe(true);
      expect(div?.classList.contains('before:animate-wave')).toBe(true);
    });

    it('should not apply animation when set to none', () => {
      fixture.componentRef.setInput('animation', 'none');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.classList.contains('animate-pulse')).toBe(false);
      expect(div?.classList.contains('animate-wave')).toBe(false);
    });
  });

  describe('Base classes', () => {
    it('should always have base background classes', () => {
      const div = compiled.querySelector('div');
      // Token `bg-neutral-quaternary` (#E5E7EB sáng) tự đổi theo chế độ tối nên
      // không còn cặp `dark:` viết tay như trước.
      expect(div?.classList.contains('bg-neutral-quaternary')).toBe(true);
      expect(div?.classList.contains('bg-gray-200')).toBe(false);
    });

    it('should have inline-block display', () => {
      const div = compiled.querySelector('div');
      expect(div?.classList.contains('inline-block')).toBe(true);
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      const div = compiled.querySelector('div');
      expect(div?.getAttribute('role')).toBe('status');
      expect(div?.getAttribute('aria-busy')).toBe('true');
      expect(div?.getAttribute('aria-label')).toBe('Đang tải nội dung');
    });

    it('should have screen reader text', () => {
      const span = compiled.querySelector('.sr-only');
      expect(span).toBeTruthy();
      expect(span?.textContent).toBe('Đang tải...');
    });
  });

  describe('Signal reactivity', () => {
    it('should react to type changes', () => {
      fixture.componentRef.setInput('type', 'text');
      fixture.detectChanges();
      let div = compiled.querySelector('div');
      expect(div?.style.height).toBe('1rem');

      fixture.componentRef.setInput('type', 'button');
      fixture.detectChanges();
      div = compiled.querySelector('div');
      expect(div?.style.height).toBe('36px');
    });

    it('should react to animation changes', () => {
      fixture.componentRef.setInput('animation', 'pulse');
      fixture.detectChanges();
      let div = compiled.querySelector('div');
      expect(div?.classList.contains('animate-pulse')).toBe(true);

      fixture.componentRef.setInput('animation', 'wave');
      fixture.detectChanges();
      div = compiled.querySelector('div');
      expect(div?.classList.contains('animate-pulse')).toBe(false);
      expect(div?.classList.contains('before:animate-wave')).toBe(true);
    });

    it('should react to rounded changes', () => {
      fixture.componentRef.setInput('rounded', 'sm');
      fixture.detectChanges();
      let div = compiled.querySelector('div');
      expect(div?.classList.contains('rounded-sm')).toBe(true);

      fixture.componentRef.setInput('rounded', 'lg');
      fixture.detectChanges();
      div = compiled.querySelector('div');
      expect(div?.classList.contains('rounded-sm')).toBe(false);
      expect(div?.classList.contains('rounded-lg')).toBe(true);
    });
  });

  describe('Edge cases', () => {
    it('should handle empty width/height gracefully', () => {
      fixture.componentRef.setInput('type', 'custom');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div).toBeTruthy();
    });

    it('should handle zero dimensions', () => {
      fixture.componentRef.setInput('type', 'custom');
      fixture.componentRef.setInput('width', '0');
      fixture.componentRef.setInput('height', '0');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      // Trinh duyet chuan hoa '0' thanh '0px' khi doc lai tu style
      expect(div?.style.width).toBe('0px');
      expect(div?.style.height).toBe('0px');
    });

    it('should handle percentage values', () => {
      fixture.componentRef.setInput('width', '50%');
      fixture.componentRef.setInput('height', '25%');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.style.width).toBe('50%');
      expect(div?.style.height).toBe('25%');
    });

    it('should handle rem values', () => {
      fixture.componentRef.setInput('width', '10rem');
      fixture.componentRef.setInput('height', '5rem');
      fixture.detectChanges();

      const div = compiled.querySelector('div');
      expect(div?.style.width).toBe('10rem');
      expect(div?.style.height).toBe('5rem');
    });
  });
});
