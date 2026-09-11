import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StepItemComponent, type StepState } from './step-item.component';
import { StepperComponent, type StepperVariant } from './stepper.component';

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
  imports: [StepperComponent, StepItemComponent],
  template: `
    <ol-stepper [currentStep]="buoc()" [variant]="bienThe()">
      <ol-step-item title="Một" [state]="tt1()" />
      <ol-step-item title="Hai" [state]="tt2()" />
      <ol-step-item title="Ba" />
    </ol-stepper>
  `,
})
class HostTest {
  readonly buoc = signal(1);
  readonly bienThe = signal<StepperVariant>('default');
  readonly tt1 = signal<StepState | null>(null);
  readonly tt2 = signal<StepState | null>(null);
}

describe('StepperComponent — token màu theo Figma', () => {
  let fixture: ComponentFixture<HostTest>;
  let host: HostTest;

  const html = () => fixture.nativeElement.innerHTML as string;

  /**
   * Gom class của riêng các phần tử stepper, BỎ phần tử nằm trong `<ol-icon>`.
   * `ol-icon` tự đặt bảng màu của nó (`color="danger"` -> `text-red-600`), là
   * chuyện của component icon, không phải của stepper.
   */
  const classStepper = () => {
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
      host.bienThe.set(v);
      fixture.detectChanges();

      const tho = classStepper().match(
        /(?<![a-z0-9-])(?:(?:dark|hover|focus|disabled|dark:hover):)*(?:bg|text|border|ring)-(?:gray|red|green|blue|yellow|brand|slate|zinc)-\d{2,3}(?:\/\d+)?(?![a-z0-9-])/g,
      );
      // gắn tên biến thể vào chính giá trị so sánh: Vitest không có withContext
      expect({ bienThe: v, mauTho: tho ?? [] }).toEqual({ bienThe: v, mauTho: [] });
    }
  });

  it('bước đang làm dùng bg-brand-softer + text-fg-brand theo Figma', () => {
    host.tt2.set('active');
    fixture.detectChanges();

    expect(classStepper()).toContain('bg-brand-softer');
    expect(classStepper()).toContain('text-fg-brand');
    expect(classStepper()).not.toMatch(/bg-brand-\d/);
  });

  it('trạng thái lỗi dùng nhóm token danger, không dùng red bậc số', () => {
    host.tt1.set('error');
    fixture.detectChanges();

    const h = classStepper();
    expect(h).toContain('bg-danger-soft');
    expect(h).toContain('border-danger');
    expect(h).toContain('text-fg-danger-strong');
    expect(h).not.toMatch(/(?:bg|text|border)-red-\d/);
  });

  it('bước bị tắt dùng text-fg-disabled ở mọi biến thể, không bị nhánh sau đè', () => {
    host.tt1.set('disabled');

    for (const v of [
      'default',
      'icons-text',
      'only-icons',
      'with-dots',
      'vertical',
      'cards',
    ] as const) {
      host.bienThe.set(v);
      fixture.detectChanges();

      const h = classStepper();
      expect({ bienThe: v, coDisabled: h.includes('text-fg-disabled') }).toEqual({
        bienThe: v,
        coDisabled: true,
      });
      expect(h).not.toMatch(/text-gray-\d/);
    }
  });

  it('biến thể with-dots: chấm hoàn tất dùng bg-brand đặc, chấm lỗi dùng bg-danger-surface', () => {
    host.bienThe.set('with-dots');
    host.tt1.set('completed');
    host.tt2.set('error');
    fixture.detectChanges();

    const h = classStepper();
    expect(h).toContain('bg-brand ');
    expect(h).toContain('bg-danger-surface');
    // bg-danger trỏ kênh viền — dùng cho nền là sai kênh
    expect(h).not.toMatch(/bg-danger(?![a-z-])/);
  });

  it('biến thể cards: thẻ chưa tới dùng nền/viền neutral của Figma', () => {
    host.bienThe.set('cards');
    fixture.detectChanges();

    const h = classStepper();
    expect(h).toContain('bg-neutral-secondary-medium');
    expect(h).toContain('border-default-medium');
  });

  it('đường nối dùng token, không dùng gray bậc số', () => {
    host.bienThe.set('vertical');
    fixture.detectChanges();
    expect(classStepper()).not.toMatch(/bg-gray-\d/);

    host.bienThe.set('default');
    fixture.detectChanges();
    expect(classStepper()).toContain('bg-brand');
  });
});
