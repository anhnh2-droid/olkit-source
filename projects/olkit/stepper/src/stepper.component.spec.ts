import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlStepItem, type StepState } from './step-item.component';
import { OlStepper, type StepperVariant } from './stepper.component';

/**
 * Spec khoá TOKEN màu của stepper theo Figma `ol-stepper` (#1149:84064) và
 * `ol-step-item` (#1149:84155 — ma trận 7 Type × 5 State).
 *
 * Nguyên tắc: khoá TÊN TOKEN, không khoá hex hay bậc số.
 *
 * Ánh xạ trạng thái (đọc từ Figma, không suy đoán):
 *   Active/Completed  nền bg-brand-softer · viền border-brand · chữ text-fg-brand
 *   Initial           nền bg-neutral-*    · viền border-default-strong · chữ text-body
 *   Error             nền bg-danger-soft  · viền border-danger · chữ text-fg-danger-strong
 *   Disabled          chữ text-fg-disabled
 *
 * Lưu ý kênh màu: `bg-danger` trỏ `--border-danger`, nền đặc phải là
 * `bg-danger-surface`. Xem ghi chú trong theme.css.
 */
@Component({
  standalone: true,
  imports: [OlStepper, OlStepItem],
  template: `
    <ol-stepper [currentStep]="step()" [variant]="variant()">
      <ol-step-item title="Một" [state]="state1()" />
      <ol-step-item title="Hai" [state]="state2()" />
      <ol-step-item title="Ba" />
    </ol-stepper>
  `,
})
class HostTest {
  readonly step = signal(1);
  readonly variant = signal<StepperVariant>('default');
  readonly state1 = signal<StepState | null>(null);
  readonly state2 = signal<StepState | null>(null);
}

describe('OlStepper — token màu theo Figma', () => {
  let fixture: ComponentFixture<HostTest>;
  let host: HostTest;

  const html = () => fixture.nativeElement.innerHTML as string;

  /**
   * Gom class của riêng các phần tử stepper, BỎ phần tử nằm trong `<ol-icon>`.
   * `ol-icon` tự đặt bảng màu của nó (`color="danger"` -> `text-rose-600`), là
   * chuyện của component icon, không phải của stepper.
   */
  const stepperClasses = () => {
    const el = fixture.nativeElement as HTMLElement;
    return [...el.querySelectorAll('*')]
      .filter((n) => !n.closest('ol-icon'))
      .map((n) => n.getAttribute('class') || '')
      .join(' ');
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostTest] }).compileComponents();
    fixture = TestBed.createComponent(HostTest);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('không còn tên màu thô nào trong toàn bộ template', () => {
    for (const v of [
      'default',
      'icons-text',
      'only-icons',
      'with-dots',
      'vertical',
      'cards',
    ] as const) {
      host.variant.set(v);
      fixture.detectChanges();

      const rawColors = stepperClasses().match(
        /(?<![a-z0-9-])(?:(?:dark|hover|focus|disabled|dark:hover):)*(?:bg|text|border|ring)-(?:gray|red|green|blue|yellow|brand|slate|zinc)-\d{2,3}(?:\/\d+)?(?![a-z0-9-])/g,
      );
      // gắn tên biến thể vào chính giá trị so sánh: Vitest không có withContext
      expect({ variant: v, rawColors: rawColors ?? [] }).toEqual({ variant: v, rawColors: [] });
    }
  });

  it('bước đang làm dùng bg-brand-softer + text-fg-brand theo Figma', () => {
    host.state2.set('active');
    fixture.detectChanges();

    expect(stepperClasses()).toContain('bg-brand-softer');
    expect(stepperClasses()).toContain('text-fg-brand');
    expect(stepperClasses()).not.toMatch(/bg-brand-\d/);
  });

  it('trạng thái lỗi dùng nhóm token danger, không dùng red bậc số', () => {
    host.state1.set('error');
    fixture.detectChanges();

    const h = stepperClasses();
    expect(h).toContain('bg-danger-soft');
    expect(h).toContain('border-danger');
    expect(h).toContain('text-fg-danger-strong');
    expect(h).not.toMatch(/(?:bg|text|border)-red-\d/);
  });

  it('bước bị tắt dùng text-fg-disabled ở mọi biến thể, không bị nhánh sau đè', () => {
    host.state1.set('disabled');

    for (const v of [
      'default',
      'icons-text',
      'only-icons',
      'with-dots',
      'vertical',
      'cards',
    ] as const) {
      host.variant.set(v);
      fixture.detectChanges();

      const h = stepperClasses();
      expect({ variant: v, hasDisabled: h.includes('text-fg-disabled') }).toEqual({
        variant: v,
        hasDisabled: true,
      });
      expect(h).not.toMatch(/text-gray-\d/);
    }
  });

  it('biến thể with-dots: chấm hoàn tất dùng bg-brand đặc, chấm lỗi dùng bg-danger-surface', () => {
    host.variant.set('with-dots');
    host.state1.set('completed');
    host.state2.set('error');
    fixture.detectChanges();

    const h = stepperClasses();
    expect(h).toContain('bg-brand ');
    expect(h).toContain('bg-danger-surface');
    // bg-danger trỏ kênh viền — dùng cho nền là sai kênh
    expect(h).not.toMatch(/bg-danger(?![a-z-])/);
  });

  it('biến thể cards: thẻ chưa tới dùng nền/viền neutral của Figma', () => {
    host.variant.set('cards');
    fixture.detectChanges();

    const h = stepperClasses();
    expect(h).toContain('bg-neutral-secondary-medium');
    expect(h).toContain('border-default-medium');
  });

  it('đường nối dùng token, không dùng gray bậc số', () => {
    host.variant.set('vertical');
    fixture.detectChanges();
    expect(stepperClasses()).not.toMatch(/bg-gray-\d/);

    host.variant.set('default');
    fixture.detectChanges();
    expect(stepperClasses()).toContain('bg-brand');
  });
});

/**
 * `badge` trên `ol-step-item` là input KHAI RA MÀ KHÔNG AI ĐỌC — bảng API docs
 * cũng không công bố, docs không truyền, và Figma `ol-step-item` #1149:84155
 * khai `Text`/`Icon`/`Helper text`/`Number`/`Type`/`State` chứ KHÔNG có Badge.
 *
 * Chú ý đừng lẫn với `Number` của Figma: đó là con số THỨ TỰ nằm trong vòng
 * tròn 36px thay cho icon, và template đã render sẵn qua `{{ i + 1 }}`.
 * `badge` là nhãn phụ gắn cạnh tiêu đề bước (ví dụ "Mới", "2 việc").
 *
 * Figma chưa vẽ, nên đây là chiều MÃ ĐI TRƯỚC. Dùng `ol-badge` thật, không vẽ
 * lại hình dạng huy hiệu.
 */
describe('OlStepper — badge trên từng bước', () => {
  @Component({
    standalone: true,
    imports: [OlStepper, OlStepItem],
    template: `
      <ol-stepper>
        <ol-step-item title="Nhập thông tin" [badge]="b1" />
        <ol-step-item title="Xác nhận" />
      </ol-stepper>
    `,
  })
  class StepperHost {
    b1: string | null = 'Mới';
  }

  const build = (b1: string | null) => {
    const f = TestBed.createComponent(StepperHost);
    f.componentInstance.b1 = b1;
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('bước có badge thì render ol-badge thật, đúng chữ', () => {
    const el = build('Mới');
    const badges = el.querySelectorAll('ol-badge');
    expect(badges.length).toBe(1);
    expect(badges[0].textContent).toContain('Mới');
  });

  it('bước không có badge thì không sinh thẻ rỗng', () => {
    const el = build(null);
    expect(el.querySelectorAll('ol-badge').length).toBe(0);
    // ĐỐI CHỨNG DƯƠNG: các bước vẫn render, chữ vẫn còn
    expect(el.textContent).toContain('Xác nhận');
  });
});

/**
 * Icon `check`/`info-circle` khai `color="white"` nhưng nền của chúng là
 * `bg-brand-softer` (#F5F8FF) và `bg-danger-soft` — **nền NHẠT**. Đo
 * `/stepper`: 20 icon tương phản **1.06**, trắng trên gần-trắng.
 *
 * Cặp class nền/chữ ngay trên đó đã đúng (`text-fg-brand-strong`,
 * `text-fg-danger-strong`); chỉ icon bị ép trắng rời rạc. Bỏ `color` để icon
 * kế thừa `currentColor` của cha — một nguồn quyết định màu, như nhánh
 * `step.icon()` bên dưới vốn đã làm.
 */
describe('OlStepper — icon trên nền NHẠT không được ép trắng', () => {
  @Component({
    standalone: true,
    imports: [OlStepper, OlStepItem],
    template: `
      <ol-stepper [currentStep]="1">
        <ol-step-item title="Xong" />
        <ol-step-item title="Đang làm" />
      </ol-stepper>
    `,
  })
  class StepperHost {}

  it('biến thể mặc định: icon KHÔNG ép trắng (nền bg-brand-softer nhạt)', () => {
    const f = TestBed.createComponent(StepperHost);
    f.detectChanges();
    const iconColors = f.debugElement
      .queryAll(By.css('ol-icon'))
      .map((d) => (d.componentInstance as { color: () => string }).color());
    // ĐỐI CHỨNG DƯƠNG: phải có icon để đo
    expect(iconColors.length).toBeGreaterThan(0);
    expect(iconColors.filter((c) => c === 'white')).toEqual([]);
  });

  /**
   * Biến thể `with-dots` là ngoại lệ DUY NHẤT được giữ `color="white"`: chấm
   * `completed` dùng nền `bg-brand` ĐẶC, không phải `bg-brand-softer`. Khoá
   * lại để lần dọn sau không xoá nhầm.
   */
  it('biến thể with-dots: chấm completed nền ĐẶC nên icon vẫn trắng', () => {
    @Component({
      standalone: true,
      imports: [OlStepper, OlStepItem],
      template: `
        <ol-stepper variant="with-dots" [currentStep]="1">
          <ol-step-item title="Xong" />
          <ol-step-item title="Đang làm" />
        </ol-stepper>
      `,
    })
    class StepperDotsHost {}
    const f = TestBed.createComponent(StepperDotsHost);
    f.detectChanges();
    const iconColors = f.debugElement
      .queryAll(By.css('ol-icon'))
      .map((d) => (d.componentInstance as { color: () => string }).color());
    expect(iconColors.length).toBeGreaterThan(0);
    expect(iconColors).toContain('white');
  });

  /**
   * Dải bước NGANG phải tự cuộn khi hẹp.
   *
   * `breakpoint` là input thủ công mặc định `desktop`, không tự theo bề rộng
   * màn. Nơi gọi để nguyên mặc định mà người dùng mở trên điện thoại thì bốn
   * bước đo được **x=402 trên viewport 375** — bước cuối nằm ngoài mép phải và
   * `<main>` của trang (`overflow-x: hidden`) CẮT MẤT nó.
   *
   * Ca này neo vào CLASS chứ không vào px: jsdom không dựng layout nên
   * `getBoundingClientRect()` trả 0. Kích thước thật đã nghiệm thu trên
   * Chromium, và `e2e/all-pages-health.spec.ts` gác tiếp ở 375px.
   */
  it('dải bước ngang khai overflow-x-auto để bước cuối luôn tới được', () => {
    @Component({
      standalone: true,
      imports: [OlStepper, OlStepItem],
      template: `
        <ol-stepper [currentStep]="0">
          <ol-step-item title="Một" />
          <ol-step-item title="Hai" />
        </ol-stepper>
      `,
    })
    class StepperNgangHost {}
    const f = TestBed.createComponent(StepperNgangHost);
    f.detectChanges();

    const tablist = f.debugElement.query(By.css('[role="tablist"]')).nativeElement as HTMLElement;
    expect(tablist.className).toContain('overflow-x-auto');
  });

  it('dải bước DỌC không cuộn ngang — nó xếp theo chiều dọc', () => {
    @Component({
      standalone: true,
      imports: [OlStepper, OlStepItem],
      template: `
        <ol-stepper orientation="vertical" [currentStep]="0">
          <ol-step-item title="Một" />
          <ol-step-item title="Hai" />
        </ol-stepper>
      `,
    })
    class StepperDocHost {}
    const f = TestBed.createComponent(StepperDocHost);
    f.detectChanges();

    const tablist = f.debugElement.query(By.css('[role="tablist"]')).nativeElement as HTMLElement;
    expect(tablist.className).not.toContain('overflow-x-auto');
  });
});
