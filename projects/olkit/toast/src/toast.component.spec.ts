import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlToast } from './toast.component';
import { Toast } from './toast.interface';
import { signal } from '@angular/core';

describe('OlToast', () => {
  // Dự án chạy zoneless nên không có zone.js/testing -> fakeAsync/tick của
  // Angular không dùng được. Thay bằng fake timers của Vitest.
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  let component: OlToast;
  let fixture: ComponentFixture<OlToast>;

  const createToast = (overrides?: Partial<Toast>): Toast => ({
    id: 'test-1',
    type: 'success',
    message: 'Test message',
    title: undefined,
    duration: 5000,
    position: 'top-right',
    showProgress: true,
    dismissible: true,
    icon: true,
    createdAt: Date.now(),
    ...overrides,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlToast],
    }).compileComponents();

    fixture = TestBed.createComponent(OlToast);
    component = fixture.componentInstance;
  });

  it.each([
    ['top-center', 'translateY(-120%)'],
    ['bottom-center', 'translateY(120%)'],
    ['top-left', 'translateX(-100%)'],
    ['bottom-right', 'translateX(100%)'],
  ] as const)('vị trí %s bay từ mép gần nhất', (position, from) => {
    fixture.componentRef.setInput('config', createToast({ position }));
    fixture.detectChanges();
    const box = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(box.style.getPropertyValue('--toast-from')).toBe(from);
  });

  it('should create', () => {
    fixture.componentRef.setInput('config', createToast());
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('Rendering', () => {
    it('should render message', () => {
      fixture.componentRef.setInput('config', createToast({ message: 'Hello World' }));
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      expect(compiled.textContent).toContain('Hello World');
    });

    it('should render title when provided', () => {
      fixture.componentRef.setInput(
        'config',
        createToast({ title: 'Success!', message: 'Operation completed' }),
      );
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const title = compiled.querySelector('h4');
      expect(title).toBeTruthy();
      expect(title.textContent).toContain('Success!');
    });

    it('should not render title when not provided', () => {
      fixture.componentRef.setInput('config', createToast({ title: undefined }));
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const title = compiled.querySelector('h4');
      expect(title).toBeFalsy();
    });

    it('should render action button when actionLabel provided', () => {
      fixture.componentRef.setInput(
        'config',
        createToast({
          actionLabel: 'Undo',
          onAction: () => {},
        }),
      );
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const actionButton = compiled.querySelector('button[type="button"]');
      expect(actionButton.textContent).toContain('Undo');
    });

    it('should not render action button when actionLabel not provided', () => {
      fixture.componentRef.setInput('config', createToast({ actionLabel: undefined }));
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const buttons = compiled.querySelectorAll('button');
      // Only dismiss button should be present
      expect(buttons.length).toBe(1);
    });

    it('should render dismiss button when dismissible is true', () => {
      fixture.componentRef.setInput('config', createToast({ dismissible: true }));
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const dismissButton = compiled.querySelector('button[aria-label="Đóng thông báo"]');
      expect(dismissButton).toBeTruthy();
    });

    it('should not render dismiss button when dismissible is false', () => {
      fixture.componentRef.setInput('config', createToast({ dismissible: false }));
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const dismissButton = compiled.querySelector('button[aria-label="Đóng thông báo"]');
      expect(dismissButton).toBeFalsy();
    });
  });

  describe('Icon rendering', () => {
    it('should render auto icon for success type', () => {
      fixture.componentRef.setInput('config', createToast({ type: 'success', icon: true }));
      fixture.detectChanges();

      expect(component.iconName()).toBe('check-circle');
      expect(component.showIcon()).toBe(true);
    });

    /**
     * Hai test này từng khoá `exclamation-circle`/`exclamation-triangle` — hai
     * tên KHÔNG có trong bất kỳ registry nào (tra 4 bộ, 13.179 khoá). Tức là
     * spec đang khoá chính cái bug: icon không tra được thì `OlIconService` rơi
     * về mặc định. Dùng đúng cặp `ol-alert` đã dùng.
     */
    it('should render auto icon for danger type', () => {
      fixture.componentRef.setInput('config', createToast({ type: 'danger', icon: true }));
      fixture.detectChanges();

      expect(component.iconName()).toBe('danger-circle');
    });

    it('should render auto icon for warning type', () => {
      fixture.componentRef.setInput('config', createToast({ type: 'warning', icon: true }));
      fixture.detectChanges();

      expect(component.iconName()).toBe('danger-triangle');
    });

    it('mỗi loại toast ra một tên icon KHÁC nhau', () => {
      const iconNames = new Set<string>();
      for (const type of ['success', 'danger', 'warning', 'info'] as const) {
        fixture.componentRef.setInput('config', createToast({ type, icon: true }));
        fixture.detectChanges();
        iconNames.add(component.iconName());
      }
      // 4 loại -> ít nhất 4 tên; bằng 1 nghĩa là lại khoá cứng
      expect(iconNames.size).toBe(4);
    });

    it('should render auto icon for info type', () => {
      fixture.componentRef.setInput('config', createToast({ type: 'info', icon: true }));
      fixture.detectChanges();

      expect(component.iconName()).toBe('info-circle');
    });

    it('should render custom icon when provided', () => {
      fixture.componentRef.setInput('config', createToast({ icon: 'custom-icon' }));
      fixture.detectChanges();

      expect(component.iconName()).toBe('custom-icon');
    });

    it('should not render icon when icon is false', () => {
      fixture.componentRef.setInput('config', createToast({ icon: false }));
      fixture.detectChanges();

      expect(component.showIcon()).toBe(false);
    });
  });

  describe('Avatar rendering', () => {
    it('should render avatar when provided', () => {
      fixture.componentRef.setInput(
        'config',
        createToast({ avatar: 'https://example.com/avatar.jpg' }),
      );
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const img = compiled.querySelector('img');
      expect(img).toBeTruthy();
      expect(img.src).toContain('avatar.jpg');
    });

    it('should not render icon when avatar is provided', () => {
      fixture.componentRef.setInput('config', createToast({ avatar: 'avatar.jpg', icon: true }));
      fixture.detectChanges();

      expect(component.showIcon()).toBe(false);
    });

    it('should prefer avatar over icon', () => {
      fixture.componentRef.setInput(
        'config',
        createToast({ avatar: 'avatar.jpg', icon: 'custom-icon' }),
      );
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const img = compiled.querySelector('img');
      // Nút đóng của toast cũng là một ol-icon (dấu ✕) — chỉ xét icon NỘI DUNG,
      // tức ol-icon không nằm trong nút. Bản cũ lấy `ol-icon svg` bất kỳ và xanh
      // nhờ ✕ chưa kịp vẽ trong jsdom; nay ✕ thuộc bộ icon lõi, vẽ ngay.
      const contentIcons = [...compiled.querySelectorAll('ol-icon')].filter(
        (i: Element) => !i.closest('button'),
      );
      expect(compiled.querySelector('button ol-icon svg')).toBeTruthy(); // đối chứng: ✕ có vẽ

      expect(img).toBeTruthy();
      expect(contentIcons.some((i: Element) => i.querySelector('svg'))).toBe(false);
    });
  });

  describe('Progress bar', () => {
    it('should render progress bar when showProgress is true', () => {
      fixture.componentRef.setInput('config', createToast({ showProgress: true, duration: 5000 }));
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const progressContainer = compiled.querySelector('[class*="h-0.5"]');
      expect(progressContainer).toBeTruthy();
    });

    it('should not render progress bar when showProgress is false', () => {
      fixture.componentRef.setInput('config', createToast({ showProgress: false, duration: 5000 }));
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const progressContainer = compiled.querySelector('[class*="h-0.5"]');
      expect(progressContainer).toBeFalsy();
    });

    it('should not render progress bar when duration is 0', () => {
      fixture.componentRef.setInput('config', createToast({ showProgress: true, duration: 0 }));
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const progressContainer = compiled.querySelector('[class*="h-0.5"]');
      expect(progressContainer).toBeFalsy();
    });

    it('should start progress at 100%', () => {
      fixture.componentRef.setInput('config', createToast({ showProgress: true, duration: 5000 }));
      fixture.detectChanges();

      expect(component.progress()).toBe(100);
    });

    it('should decrease progress over time', () => {
      fixture.componentRef.setInput('config', createToast({ showProgress: true, duration: 1000 }));
      fixture.detectChanges();

      expect(component.progress()).toBe(100);

      vi.advanceTimersByTime(500);
      expect(component.progress()).toBeLessThan(100);
      expect(component.progress()).toBeGreaterThan(0);

      vi.advanceTimersByTime(500);
      expect(component.progress()).toBeCloseTo(0, 1);
    });
  });

  describe('Pause on hover', () => {
    it('should pause progress on mouse enter', () => {
      fixture.componentRef.setInput('config', createToast({ showProgress: true, duration: 1000 }));
      fixture.detectChanges();

      vi.advanceTimersByTime(200);
      const progressBefore = component.progress();

      component.onMouseEnter();
      vi.advanceTimersByTime(200);

      // Progress should not change while paused
      expect(component.progress()).toBe(progressBefore);
    });
    it('should resume progress on mouse leave', () => {
      fixture.componentRef.setInput('config', createToast({ showProgress: true, duration: 1000 }));
      fixture.detectChanges();

      component.onMouseEnter();
      vi.advanceTimersByTime(200);
      const progressBefore = component.progress();

      component.onMouseLeave();
      vi.advanceTimersByTime(200);

      // Progress should resume
      expect(component.progress()).toBeLessThan(progressBefore);
    });
  });

  describe('Events', () => {
    it('should emit dismiss event when dismiss button clicked', () => {
      fixture.componentRef.setInput('config', createToast({ dismissible: true }));
      fixture.detectChanges();

      let dismissed = false;
      component.dismiss.subscribe(() => (dismissed = true));

      component.handleDismiss();

      expect(dismissed).toBe(true);
    });

    it('should call onAction and emit dismiss when action button clicked', () => {
      const actionSpy = vi.fn();

      fixture.componentRef.setInput(
        'config',
        createToast({
          actionLabel: 'Undo',
          onAction: actionSpy,
        }),
      );
      fixture.detectChanges();

      let dismissed = false;
      component.dismiss.subscribe(() => (dismissed = true));

      component.handleAction();

      expect(actionSpy).toHaveBeenCalled();
      expect(dismissed).toBe(true);
    });

    it('should emit dismiss even if onAction is not provided', () => {
      fixture.componentRef.setInput(
        'config',
        createToast({
          actionLabel: 'Undo',
          onAction: undefined,
        }),
      );
      fixture.detectChanges();

      let dismissed = false;
      component.dismiss.subscribe(() => (dismissed = true));

      component.handleAction();

      expect(dismissed).toBe(true);
    });
  });

  describe('Styling', () => {
    it('should apply success classes', () => {
      fixture.componentRef.setInput('config', createToast({ type: 'success' }));
      fixture.detectChanges();

      const classes = component.toastClasses();
      expect(classes).toContain('bg-success-soft');
      expect(classes).toContain('text-fg-success-strong');
    });

    it('should apply danger classes', () => {
      fixture.componentRef.setInput('config', createToast({ type: 'danger' }));
      fixture.detectChanges();

      const classes = component.toastClasses();
      expect(classes).toContain('bg-danger-soft');
      expect(classes).toContain('text-fg-danger-strong');
    });

    it('should apply warning classes', () => {
      fixture.componentRef.setInput('config', createToast({ type: 'warning' }));
      fixture.detectChanges();

      const classes = component.toastClasses();
      expect(classes).toContain('bg-warning-soft');
      expect(classes).toContain('text-fg-warning');
    });

    it('should apply info classes', () => {
      fixture.componentRef.setInput('config', createToast({ type: 'info' }));
      fixture.detectChanges();

      const classes = component.toastClasses();
      expect(classes).toContain('bg-brand-softer');
      expect(classes).toContain('text-fg-brand-strong');
    });

    it('should apply neutral classes by default', () => {
      fixture.componentRef.setInput('config', createToast({ type: 'neutral' }));
      fixture.detectChanges();

      const classes = component.toastClasses();
      expect(classes).toContain('bg-neutral-primary-medium');
      expect(classes).toContain('text-heading');
    });

    it('should apply progress bar color based on type', () => {
      fixture.componentRef.setInput('config', createToast({ type: 'success' }));
      fixture.detectChanges();

      const progressClasses = component.progressBarClasses();
      expect(progressClasses).toContain('bg-success-strong');
    });
  });

  describe('ARIA attributes', () => {
    it('should set aria-live to assertive for danger type', () => {
      fixture.componentRef.setInput('config', createToast({ type: 'danger' }));
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const container = compiled.querySelector('[role="alert"]');
      expect(container.getAttribute('aria-live')).toBe('assertive');
    });

    it('should set aria-live to polite for non-danger types', () => {
      fixture.componentRef.setInput('config', createToast({ type: 'success' }));
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const container = compiled.querySelector('[role="alert"]');
      expect(container.getAttribute('aria-live')).toBe('polite');
    });

    it('should set role to alert', () => {
      fixture.componentRef.setInput('config', createToast());
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const container = compiled.querySelector('[role="alert"]');
      expect(container).toBeTruthy();
    });
  });

  describe('Lifecycle', () => {
    it('should start progress on init', () => {
      fixture.componentRef.setInput('config', createToast({ showProgress: true, duration: 1000 }));
      fixture.detectChanges();

      expect(component.progress()).toBe(100);

      vi.advanceTimersByTime(500);

      expect(component.progress()).toBeLessThan(100);
    });
    it('should clear interval on destroy', () => {
      fixture.componentRef.setInput('config', createToast({ showProgress: true, duration: 1000 }));
      fixture.detectChanges();

      vi.advanceTimersByTime(200);
      const progressBefore = component.progress();

      fixture.destroy();
      vi.advanceTimersByTime(500);

      // Progress should not change after destroy
      expect(component.progress()).toBe(progressBefore);
    });
  });
});
