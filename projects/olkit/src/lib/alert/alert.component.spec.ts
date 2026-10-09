import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlAlert } from './alert.component';
import { Component } from '@angular/core';
import { OlIconService } from '@edmicro/olkit-icons/icon.service';
import { firstValueFrom } from 'rxjs';

describe('OlAlert', () => {
  // Dự án chạy zoneless nên không có zone.js/testing -> fakeAsync/tick của
  // Angular không dùng được. Thay bằng fake timers của Vitest.
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  let component: OlAlert;
  let fixture: ComponentFixture<OlAlert>;
  let compiled: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlAlert],
    }).compileComponents();

    fixture = TestBed.createComponent(OlAlert);
    component = fixture.componentInstance;
    compiled = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Default Props', () => {
    it('should have default type as info', () => {
      expect(component.type()).toBe('info');
    });

    it('should have default variant as subtle', () => {
      expect(component.variant()).toBe('subtle');
    });

    it('should have default icon as true', () => {
      expect(component.icon()).toBe(true);
    });

    it('should have default dismissible as false', () => {
      expect(component.dismissible()).toBe(false);
    });

    it('should have default rounded as lg', () => {
      expect(component.rounded()).toBe('lg');
    });

    it('should have default title as empty string', () => {
      expect(component.title()).toBe('');
    });

    it('should be visible by default', () => {
      expect(component.visible()).toBe(true);
    });
  });

  describe('ARIA Attributes', () => {
    it('should have role="alert"', () => {
      const alert = compiled.querySelector('[role="alert"]');
      expect(alert).toBeTruthy();
    });

    it('should have aria-live="polite" for info type', () => {
      fixture.componentRef.setInput('type', 'info');
      fixture.detectChanges();

      const alert = compiled.querySelector('[aria-live="polite"]');
      expect(alert).toBeTruthy();
    });

    it('should have aria-live="assertive" for danger type', () => {
      fixture.componentRef.setInput('type', 'danger');
      fixture.detectChanges();

      const alert = compiled.querySelector('[aria-live="assertive"]');
      expect(alert).toBeTruthy();
    });

    it('should have aria-label on dismiss button', () => {
      fixture.componentRef.setInput('dismissible', true);
      fixture.detectChanges();

      const button = compiled.querySelector('button');
      expect(button?.getAttribute('aria-label')).toBe('Đóng thông báo');
    });

    it('should have sr-only text on dismiss button', () => {
      fixture.componentRef.setInput('dismissible', true);
      fixture.detectChanges();

      const srOnly = compiled.querySelector('.sr-only');
      expect(srOnly?.textContent).toBe('Đóng');
    });
  });

  describe('Type Variants', () => {
    it('should render info type with correct classes', () => {
      fixture.componentRef.setInput('type', 'info');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('bg-brand-softer')).toBe(true);
      expect(alert?.classList.contains('text-fg-brand-strong')).toBe(true);
      expect(alert?.classList.contains('border-brand-subtle')).toBe(true);
    });

    it('should render success type with correct classes', () => {
      fixture.componentRef.setInput('type', 'success');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('bg-success-soft')).toBe(true);
      expect(alert?.classList.contains('text-fg-success-strong')).toBe(true);
      expect(alert?.classList.contains('border-success-subtle')).toBe(true);
    });

    it('should render warning type with correct classes', () => {
      fixture.componentRef.setInput('type', 'warning');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('bg-warning-soft')).toBe(true);
      expect(alert?.classList.contains('text-fg-warning-strong')).toBe(true);
      expect(alert?.classList.contains('border-warning-subtle')).toBe(true);
    });

    it('should render danger type with correct classes', () => {
      fixture.componentRef.setInput('type', 'danger');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('bg-danger-soft')).toBe(true);
      expect(alert?.classList.contains('text-fg-danger-strong')).toBe(true);
      expect(alert?.classList.contains('border-danger-subtle')).toBe(true);
    });

    it('should render neutral type with correct classes', () => {
      fixture.componentRef.setInput('type', 'neutral');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('bg-neutral-secondary-medium')).toBe(true);
      expect(alert?.classList.contains('text-heading')).toBe(true);
      expect(alert?.classList.contains('border-default-medium')).toBe(true);
    });
  });

  describe('Style Variants', () => {
    it('should render subtle variant by default', () => {
      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('bg-brand-softer')).toBe(true);
      expect(alert?.classList.contains('border')).toBe(true);
    });

    it('should render solid variant with correct classes', () => {
      fixture.componentRef.setInput('variant', 'solid');
      fixture.componentRef.setInput('type', 'success');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('bg-success-surface')).toBe(true);
      expect(alert?.classList.contains('text-white')).toBe(true);
      expect(alert?.classList.contains('shadow-sm')).toBe(true);
      expect(alert?.classList.contains('border-transparent')).toBe(true);
    });

    it('should render bordered variant with correct classes', () => {
      fixture.componentRef.setInput('variant', 'bordered');
      fixture.componentRef.setInput('type', 'danger');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('bg-neutral-primary')).toBe(true);
      expect(alert?.classList.contains('border-2')).toBe(true);
      expect(alert?.classList.contains('border-danger')).toBe(true);
      expect(alert?.classList.contains('text-fg-danger-strong')).toBe(true);
    });

    it('should render accent-left variant with border-l-4', () => {
      fixture.componentRef.setInput('variant', 'accent-left');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('border-l-4')).toBe(true);
    });
  });

  describe('Layout (Figma Type)', () => {
    it('mặc định là default', () => {
      expect(component.layout()).toBe('default');
    });

    it('small: dải hẹp, bo tròn hoàn toàn', () => {
      fixture.componentRef.setInput('layout', 'small');
      fixture.detectChanges();
      const classes = component.alertClasses();
      expect(classes).toContain('inline-flex');
      expect(classes).toContain('rounded-full');
      expect(classes).toContain('pe-4');
    });

    it('border-top: viền dày cạnh trên, góc trên vuông', () => {
      fixture.componentRef.setInput('layout', 'border-top');
      fixture.detectChanges();
      const classes = component.alertClasses();
      expect(classes).toContain('border-t-4');
      expect(classes).toContain('rounded-t-none');
      expect(classes).toContain('rounded-b-lg');
    });

    it('complex: xếp dọc, có khoảng cách giữa các khối', () => {
      fixture.componentRef.setInput('layout', 'complex');
      fixture.detectChanges();
      const classes = component.alertClasses();
      expect(classes).toContain('flex-col');
      expect(classes).toContain('gap-3');
    });

    it('đổi layout KHÔNG đổi bảng màu — Figma dùng chung màu cho cả 4 Type', () => {
      fixture.componentRef.setInput('type', 'warning');
      for (const l of ['default', 'small', 'border-top', 'complex']) {
        fixture.componentRef.setInput('layout', l);
        fixture.detectChanges();
        const classes = component.alertClasses();
        expect(classes).toContain('bg-warning-soft');
        expect(classes).toContain('text-fg-warning-strong');
        expect(classes).toContain('border-warning-subtle');
      }
    });

    it('badge chỉ hiện ở layout small', () => {
      fixture.componentRef.setInput('badge', 'Mới');
      fixture.componentRef.setInput('layout', 'small');
      fixture.detectChanges();
      const span: HTMLElement | null = fixture.nativeElement.querySelector(
        'span[class*="rounded-full"]',
      );
      expect(span?.hidden).toBe(false);

      fixture.componentRef.setInput('layout', 'default');
      fixture.detectChanges();
      expect(span?.hidden).toBe(true);
    });
  });

  describe('Rounded Options', () => {
    it('should apply rounded-lg by default', () => {
      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('rounded-lg')).toBe(true);
    });

    it('should apply rounded-none', () => {
      fixture.componentRef.setInput('rounded', 'none');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.className.includes('rounded-')).toBe(false);
    });

    it('should apply rounded-sm', () => {
      fixture.componentRef.setInput('rounded', 'sm');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('rounded-sm')).toBe(true);
    });

    it('should apply rounded-md', () => {
      fixture.componentRef.setInput('rounded', 'md');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('rounded-md')).toBe(true);
    });

    // `xl` đã xoá khỏi AlertRounded: Figma #1146:15151 đo 20 variant chỉ ra bo
    // {12, 9999, 0}, không có 24px. Trước đây `xl` map lén sang `rounded-md`
    // nên API hứa 24px mà trả 12px.
    it('should apply rounded-md (12px theo Figma ol-alert)', () => {
      fixture.componentRef.setInput('rounded', 'md');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('rounded-md')).toBe(true);
    });

    it('should apply rounded-full', () => {
      fixture.componentRef.setInput('rounded', 'full');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('rounded-full')).toBe(true);
    });
  });

  describe('Icon Rendering', () => {
    it('should show icon by default (icon=true)', () => {
      const icon = compiled.querySelector('ol-icon');
      expect(icon).toBeTruthy();
    });

    it('should hide icon when icon=false', () => {
      fixture.componentRef.setInput('icon', false);
      fixture.detectChanges();

      const icon = compiled.querySelector('ol-icon');
      expect(icon).toBeFalsy();
    });

    it('should use auto icon for info type', () => {
      fixture.componentRef.setInput('type', 'info');
      fixture.detectChanges();

      expect(component.iconName()).toBe('info-circle');
    });

    it('should use auto icon for success type', () => {
      fixture.componentRef.setInput('type', 'success');
      fixture.detectChanges();

      expect(component.iconName()).toBe('check-circle');
    });

    it('should use auto icon for warning type', () => {
      fixture.componentRef.setInput('type', 'warning');
      fixture.detectChanges();

      expect(component.iconName()).toBe('danger-circle');
    });

    it('should use auto icon for danger type', () => {
      fixture.componentRef.setInput('type', 'danger');
      fixture.detectChanges();

      expect(component.iconName()).toBe('danger-triangle');
    });

    it('should use auto icon for neutral type', () => {
      fixture.componentRef.setInput('type', 'neutral');
      fixture.detectChanges();

      expect(component.iconName()).toBe('info-circle');
    });

    it('should use custom icon when provided as string', () => {
      fixture.componentRef.setInput('icon', 'book-open');
      fixture.detectChanges();

      expect(component.iconName()).toBe('book-open');
    });

    it('should apply correct icon color for subtle variant', () => {
      fixture.componentRef.setInput('type', 'success');
      fixture.componentRef.setInput('variant', 'subtle');
      fixture.detectChanges();

      const iconClasses = component.iconClasses();
      expect(iconClasses).toContain('text-fg-success');
    });

    it('should apply white icon color for solid variant', () => {
      fixture.componentRef.setInput('variant', 'solid');
      fixture.detectChanges();

      const iconClasses = component.iconClasses();
      expect(iconClasses).toContain('text-white');
    });
  });

  describe('Title Rendering', () => {
    it('should not render title when empty', () => {
      const title = compiled.querySelector('h4');
      expect(title).toBeFalsy();
    });

    it('should render title when provided', () => {
      fixture.componentRef.setInput('title', 'Thành công!');
      fixture.detectChanges();

      const title = compiled.querySelector('h4');
      expect(title).toBeTruthy();
      expect(title?.textContent).toBe('Thành công!');
    });

    it('should have correct title classes', () => {
      fixture.componentRef.setInput('title', 'Test Title');
      fixture.detectChanges();

      const title = compiled.querySelector('h4');
      expect(title?.classList.contains('font-semibold')).toBe(true);
      expect(title?.classList.contains('mb-1')).toBe(true);
      expect(title?.classList.contains('text-sm')).toBe(true);
    });
  });

  describe('Content Projection', () => {
    it('should project default content', () => {
      @Component({
        template: `<ol-alert>Alert message content</ol-alert>`,
        standalone: true,
        imports: [OlAlert],
      })
      class TestComponent {}

      const testFixture = TestBed.createComponent(TestComponent);
      testFixture.detectChanges();

      const content = testFixture.nativeElement.textContent;
      expect(content).toContain('Alert message content');
    });

    it('should project alertActions slot', () => {
      @Component({
        template: `
          <ol-alert>
            Alert message
            <div alertActions>
              <button>Action</button>
            </div>
          </ol-alert>
        `,
        standalone: true,
        imports: [OlAlert],
      })
      class TestComponent {}

      const testFixture = TestBed.createComponent(TestComponent);
      testFixture.detectChanges();

      const button = testFixture.nativeElement.querySelector('button');
      expect(button).toBeTruthy();
      expect(button.textContent).toBe('Action');
    });
  });

  describe('Dismissible Functionality', () => {
    it('should not show dismiss button by default', () => {
      const button = compiled.querySelector('button');
      expect(button).toBeFalsy();
    });

    it('should show dismiss button when dismissible=true', () => {
      fixture.componentRef.setInput('dismissible', true);
      fixture.detectChanges();

      const button = compiled.querySelector('button');
      expect(button).toBeTruthy();
    });

    it('should hide alert when dismiss is called', () => {
      expect(component.visible()).toBe(true);

      component.dismiss();
      vi.advanceTimersByTime(0);

      expect(component.visible()).toBe(false);
    });
    it('should emit onDismiss after 300ms', () => {
      let dismissed = false;
      component.onDismiss.subscribe(() => {
        dismissed = true;
      });

      component.dismiss();
      expect(dismissed).toBe(false);

      vi.advanceTimersByTime(300);
      expect(dismissed).toBe(true);
    });
    it('should dismiss on button click', () => {
      fixture.componentRef.setInput('dismissible', true);
      fixture.detectChanges();

      const button = compiled.querySelector('button') as HTMLButtonElement;
      button.click();
      vi.advanceTimersByTime(0);

      expect(component.visible()).toBe(false);
    });
    it('should apply correct close button classes for subtle variant', () => {
      fixture.componentRef.setInput('dismissible', true);
      fixture.componentRef.setInput('type', 'success');
      fixture.componentRef.setInput('variant', 'subtle');
      fixture.detectChanges();

      const classes = component.closeButtonClasses();
      expect(classes).toContain('text-fg-success');
      expect(classes).toContain('hover:bg-success-medium');
    });

    it('should apply correct close button classes for solid variant', () => {
      fixture.componentRef.setInput('dismissible', true);
      fixture.componentRef.setInput('variant', 'solid');
      fixture.detectChanges();

      const classes = component.closeButtonClasses();
      expect(classes).toContain('text-white/80');
      expect(classes).toContain('hover:bg-white/20');
    });
  });

  describe('Visibility State', () => {
    it('should render alert when visible is true', () => {
      expect(component.visible()).toBe(true);

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert).toBeTruthy();
    });

    it('should not render alert when visible is false', () => {
      component.visible.set(false);
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert).toBeFalsy();
    });
  });

  describe('Computed Properties', () => {
    it('should compute showIcon as true when icon=true', () => {
      fixture.componentRef.setInput('icon', true);
      fixture.detectChanges();

      expect(component.showIcon()).toBe(true);
    });

    it('should compute showIcon as false when icon=false', () => {
      fixture.componentRef.setInput('icon', false);
      fixture.detectChanges();

      expect(component.showIcon()).toBe(false);
    });

    it('should compute alertClasses with correct base classes', () => {
      const classes = component.alertClasses();
      expect(classes).toContain('relative');
      expect(classes).toContain('p-4');
      expect(classes).toContain('border');
    });

    it('should compute iconClasses with shrink-0', () => {
      const classes = component.iconClasses();
      expect(classes).toContain('shrink-0');
    });
  });

  describe('Integration Tests', () => {
    it('should render complete alert with all features', () => {
      fixture.componentRef.setInput('type', 'warning');
      fixture.componentRef.setInput('variant', 'accent-left');
      fixture.componentRef.setInput('title', 'Cảnh báo');
      fixture.componentRef.setInput('icon', true);
      fixture.componentRef.setInput('dismissible', true);
      fixture.componentRef.setInput('rounded', 'md');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('border-l-4')).toBe(true);
      expect(alert?.classList.contains('rounded-md')).toBe(true);
      expect(alert?.classList.contains('bg-warning-soft')).toBe(true);

      const title = compiled.querySelector('h4');
      expect(title?.textContent).toBe('Cảnh báo');

      const icon = compiled.querySelector('ol-icon');
      expect(icon).toBeTruthy();

      const button = compiled.querySelector('button');
      expect(button).toBeTruthy();
    });

    it('should render solid danger alert', () => {
      fixture.componentRef.setInput('type', 'danger');
      fixture.componentRef.setInput('variant', 'solid');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('bg-danger-surface')).toBe(true);
      expect(alert?.classList.contains('text-white')).toBe(true);
      expect(alert?.classList.contains('shadow-sm')).toBe(true);
    });

    it('should render bordered info alert', () => {
      fixture.componentRef.setInput('type', 'info');
      fixture.componentRef.setInput('variant', 'bordered');
      fixture.detectChanges();

      const alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('bg-neutral-primary')).toBe(true);
      expect(alert?.classList.contains('border-2')).toBe(true);
      expect(alert?.classList.contains('border-brand')).toBe(true);
    });
  });

  describe('Reactive Updates', () => {
    it('should update type reactively', () => {
      let alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('bg-brand-softer')).toBe(true);

      fixture.componentRef.setInput('type', 'success');
      fixture.detectChanges();

      alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('bg-success-soft')).toBe(true);
      expect(alert?.classList.contains('bg-brand-softer')).toBe(false);
    });

    it('should update variant reactively', () => {
      let alert = compiled.querySelector('[role="alert"]');
      expect(alert?.classList.contains('bg-brand-softer')).toBe(true);

      fixture.componentRef.setInput('variant', 'solid');
      fixture.detectChanges();

      alert = compiled.querySelector('[role="alert"]');
      // Figma: nền brand trạng thái đặc = bg-brand #2B4182 (brand-700)
      expect(alert?.classList.contains('bg-brand')).toBe(true);
      expect(alert?.classList.contains('text-white')).toBe(true);
    });

    it('should update icon reactively', () => {
      let icon = compiled.querySelector('ol-icon');
      expect(icon).toBeTruthy();

      fixture.componentRef.setInput('icon', false);
      fixture.detectChanges();

      icon = compiled.querySelector('ol-icon');
      expect(icon).toBeFalsy();
    });
  });

  describe('Dark Mode Classes', () => {
    /**
     * Variant subtle nay dùng token semantic (bg-brand-softer, text-fg-brand-strong,
     * border-brand-subtle) — token tự đổi giá trị ở .dark nên KHÔNG cần class
     * dark:* viết tay nữa. Nhờ vậy màu còn đổi theo cả 4 theme phụ, việc mà
     * class dark:bg-brand-950 cứng không làm được.
     */
    it('subtle không cần class dark:* viết tay — token tự lo', () => {
      fixture.componentRef.setInput('type', 'info');
      fixture.componentRef.setInput('variant', 'subtle');
      fixture.detectChanges();

      const classes = component.alertClasses();
      expect(classes).toContain('bg-brand-softer');
      expect(classes).toContain('text-fg-brand-strong');
      expect(classes).toContain('border-brand-subtle');
      expect(classes).not.toContain('dark:bg-brand-950');
    });

    it('should include dark mode classes for bordered variant', () => {
      fixture.componentRef.setInput('variant', 'bordered');
      fixture.detectChanges();

      const classes = component.alertClasses();
      expect(classes).toContain('bg-neutral-primary');
    });
  });
});

/**
 * Icon mặc định phải là khoá CÓ THẬT trong registry.
 *
 * `warning` và `danger` từng trỏ `exclamation-circle`/`exclamation-triangle` —
 * hai tên không tồn tại trong cả 13.179 khoá. `ol-icon` không báo lỗi khi tra
 * trượt, nó chỉ render rỗng: đo DOM trang `/alerts` ra **21/54 `ol-icon` không
 * có `svg`**. Build xanh, test xanh, guard `check:icons` im vì hai tên này nằm
 * trong danh sách miễn trừ.
 *
 * Spec chạy trong TRÌNH DUYỆT nên không đọc được file registry bằng `node:fs`.
 * Phải tra đúng đường mã ứng dụng đi: `OlIconService.getIcon()`.
 *
 * KHÔNG áp luật này cho `ol-toast`: nó dựng svg nội tuyến qua `@switch` theo
 * tên chuỗi, không tra registry — đo ra 6/6 toast vẽ được hình. Tên ở đó là
 * nhãn nội bộ, đổi sang tên registry sẽ làm hỏng cái đang chạy.
 */
describe('icon mặc định tra được trong registry', () => {
  it('mọi icon mặc định của ol-alert đều có khoá thật', async () => {
    // Timeout 30s: spec này `await import()` registry icon THẬT — solar nặng
    // 10,7 MB. Mốc 5s mặc định đủ khi máy rảnh nhưng trượt lúc máy bận, nên
    // test đỏ chập chờn và che mất lỗi thật. Không phải mã chậm.

    vi.useRealTimers(); // getIcon() await import() thật, fake timers chặn mất
    const svc = TestBed.inject(OlIconService);

    // `getIcon` trả Observable, KHÔNG phải Promise: `await` trên nó ra chính
    // object đó nên tên bịa cũng "truthy". Phải lấy giá trị phát ra.
    const lookupIcon = (t: string) => firstValueFrom(svc.getIcon(t));

    // ĐỐI CHỨNG: phép tra hỏng và registry sạch cho kết quả giống hệt nhau.
    expect(await lookupIcon('info-circle')).toBeTruthy(); // dương
    expect(await lookupIcon('khong-he-ton-tai-xyz')).toBeFalsy(); // âm

    // Lấy tên TỪ COMPONENT THẬT, không chép lại danh sách — chép lại thì spec
    // vẫn xanh khi mã đổi sang tên ma.
    const types = ['info', 'success', 'warning', 'danger', 'neutral'] as const;
    const ghostIcons: string[] = [];
    for (const l of types) {
      const f = TestBed.createComponent(OlAlert);
      f.componentRef.setInput('type', l);
      f.detectChanges();
      const iconName = f.componentInstance.iconName();
      expect(iconName).toBeTruthy();
      if (!(await lookupIcon(iconName))) ghostIcons.push(`${l} -> ${iconName}`);
    }
    expect(ghostIcons).toEqual([]);
  }, 30000);
});

/**
 * `variant="solid"` ép `text-white` cho **icon** và **nút đóng** ở mọi `type`,
 * trong khi `applySolidColors` ĐÃ xử lý riêng cho `warning` (nền vàng tươi
 * `#FFC022` nên chữ phải tối). Ai đó sửa phần chữ và ghi đúng lý do vào chú
 * thích, nhưng quên hai chỗ kia — một sửa nửa vời, không phải hai lỗi độc lập.
 *
 * Đo `/alerts`: icon trắng trên `#FFC022` tương phản **1.64** (cần ≥ 3); chế
 * độ tối 1.83.
 *
 * Sửa: tách quyết định "nền solid này sáng hay tối" ra MỘT chỗ
 * (`solidHasLightBg`), cả ba nơi đọc từ đó. Không viết `text-white` rời rạc ở ba
 * chỗ nữa — đó chính là cách lỗi này sinh ra.
 */
describe('OlAlert solid — nền sáng thì icon và nút đóng phải tối', () => {
  const buildAlert = (inputs: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlAlert);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.componentInstance;
  };

  it('solid + warning: icon KHÔNG trắng (nền vàng tươi)', () => {
    const c = buildAlert({ variant: 'solid', type: 'warning' });
    expect(c.iconClasses()).not.toContain('text-white');
    expect(c.iconClasses()).toContain('text-fg-black');
  });

  it('solid + warning: nút đóng theo hệ màu tối', () => {
    const c = buildAlert({ variant: 'solid', type: 'warning', dismissible: true });
    const cls = c.closeButtonClasses();
    expect(cls).not.toMatch(/text-white/);
    expect(cls).toMatch(/text-fg-black/);
  });

  it('solid + 4 type còn lại: icon và nút đóng VẪN trắng', () => {
    for (const type of ['success', 'danger', 'info', 'dark'] as const) {
      const c = buildAlert({ variant: 'solid', type, dismissible: true });
      // ĐỐI CHỨNG DƯƠNG: nếu cả 4 đều ra rỗng thì phép kiểm vô nghĩa
      expect(c.iconClasses().length).toBeGreaterThan(0);
      expect(c.iconClasses()).toContain('text-white');
      expect(c.closeButtonClasses()).toMatch(/text-white/);
    }
  });

  it('không phải solid thì warning giữ màu icon theo type', () => {
    const c = buildAlert({ variant: 'default', type: 'warning' });
    expect(c.iconClasses()).not.toContain('text-fg-black');
  });
});

/**
 * Ở CHẾ ĐỘ TỐI nền `success` solid **sáng lên** — Figma cố ý đặt
 * `bg-success` dark = `emerald-600` (#009966) trong khi bản sáng là
 * `emerald-700` (#007A55). Token đúng, không sửa token.
 *
 * Hệ quả: chữ trắng trên nền đó chỉ đạt **3.65** (chữ thường cần 4.5), trong
 * khi chữ đen đạt **5.75**. Đo cả 5 type ở dark:
 *
 *   success  nền #009966  trắng 3.65  đen  5.75  -> cần chữ tối
 *   warning  nền #FFB000  trắng 1.83  đen 11.46  -> cần chữ tối (đã có ở sáng)
 *   danger   nền #C70036  trắng 6.03  đen  3.48  -> giữ trắng
 *
 * Nên `success` phải đổi sang chữ tối **chỉ ở dark**. Việc này không làm được
 * bằng `computed()` (không đọc được theme), phải qua biến thể `dark:`.
 */
describe('OlAlert solid — chế độ tối: nền success sáng lên', () => {
  const buildAlert = (inputs: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlAlert);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.componentInstance;
  };

  it('solid + success: sáng dùng chữ trắng, tối lật sang chữ đen', () => {
    const c = buildAlert({ variant: 'solid', type: 'success' });
    const cls = c.alertClasses();
    expect(cls).toContain('text-white');
    // ở dark nền sáng lên nên phải lật
    expect(cls).toContain('dark:text-fg-black');
  });

  it('solid + success: icon cũng lật theo', () => {
    const c = buildAlert({ variant: 'solid', type: 'success' });
    expect(c.iconClasses()).toContain('text-white');
    expect(c.iconClasses()).toContain('dark:text-fg-black');
  });

  it('solid + danger KHÔNG lật — nền tối ở cả hai chế độ', () => {
    const c = buildAlert({ variant: 'solid', type: 'danger' });
    // ĐỐI CHỨNG DƯƠNG: phải đọc ra class, không rỗng
    expect(c.alertClasses().length).toBeGreaterThan(0);
    expect(c.alertClasses()).not.toContain('dark:text-fg-black');
  });
});

/**
 * BUG-005 mục 3.3: `text-black` là màu THÔ `#000000`, trong khi design system
 * dùng refined black. Repo có sẵn `--color-fg-black` = `gray-900` **#101828**.
 *
 * Đo tương phản trước khi đổi — vẫn thừa ngưỡng nên đổi được:
 *
 *   text-black    trên #FFC022 (sáng)  12.81   -> text-fg-black  10.83
 *   text-black    trên #FFB000 (tối)   11.46   -> text-fg-black   9.69
 *   text-fg-black trên #009966 (success dark)   4.86
 *
 * `text-white` GIỮ: `--color-fg-white` cũng là #ffffff, đổi tên không đổi gì,
 * mà `text-white` là class chuẩn Tailwind ai đọc cũng hiểu.
 *
 * `text-white/80`, `bg-white/20`, `ring-white/50` GIỮ: Tailwind chỉ cho cú
 * pháp alpha `/N` trên màu, không trên biến `@theme` — `text-fg-white/80`
 * không sinh CSS.
 */
describe('OlAlert — dùng refined black thay #000 thuần', () => {
  const buildAlert = (inputs: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlAlert);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.componentInstance;
  };

  it('solid warning: icon dùng text-fg-black, không phải text-black', () => {
    const c = buildAlert({ variant: 'solid', type: 'warning' });
    expect(c.iconClasses()).toContain('text-fg-black');
    expect(c.iconClasses()).not.toMatch(/(?<!-)\btext-black\b/);
  });

  it('solid success: nhánh dark cũng dùng refined black', () => {
    const c = buildAlert({ variant: 'solid', type: 'success' });
    expect(c.alertClasses()).toContain('dark:text-fg-black');
  });

  it('nút đóng solid warning: hệ màu tối dùng refined black', () => {
    const c = buildAlert({ variant: 'solid', type: 'warning', dismissible: true });
    const cls = c.closeButtonClasses();
    // ĐỐI CHỨNG DƯƠNG: phải đọc ra class
    expect(cls.length).toBeGreaterThan(0);
    expect(cls).toContain('text-fg-black');
  });
});
