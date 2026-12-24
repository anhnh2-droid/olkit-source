import { Component, ElementRef, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OlOverlayContainer, OlPositioningService } from '@edmicro/olkit/core';
import { OlTooltipDirective } from './tooltip.directive';

/**
 * Tooltip trên phần tử nằm TRONG một lớp nổi (panel ol-select / ol-cascade-select,
 * modal…) phải vẽ TRÊN lớp đó.
 *
 * Lớp nổi nằm trong `.ol-overlay-container` (z-index 1000, mỗi lớp 1001+).
 * Bản cũ gắn tooltip thẳng vào `<body>` với `z-tooltip` = 90, nên tooltip của
 * công tắc "Chọn nhiều" ở đáy panel select (vị trí mặc định `top`) rơi lên
 * danh sách và bị chính panel che mất.
 */
@Component({
  standalone: true,
  imports: [OlTooltipDirective],
  template: `
    <div #panel data-testid="panel">
      <button olTooltip="Chọn nhiều mục" [tooltipDelay]="0" data-testid="trong-panel">
        Chọn nhiều
      </button>
    </div>
    <button olTooltip="Ngoài trang" [tooltipDelay]="0" data-testid="ngoai">Nút</button>
  `,
})
class OverlayHost {
  readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
}

describe('OlTooltipDirective — tooltip vào .ol-overlay-container', () => {
  let detachPanel: (() => void) | undefined;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      imports: [OverlayHost],
      providers: [
        {
          provide: OlPositioningService,
          useValue: {
            computeAndApply: vi.fn().mockResolvedValue({
              x: 0,
              y: 0,
              placement: 'top',
              middlewareData: {},
              strategy: 'absolute',
            }),
            autoUpdate: vi.fn().mockReturnValue(() => {}),
            applyPosition: vi.fn(),
            applyArrowPosition: vi.fn(),
          },
        },
      ],
    });
  });

  afterEach(() => {
    detachPanel?.();
    detachPanel = undefined;
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  const setup = () => {
    const f = TestBed.createComponent(OverlayHost);
    f.detectChanges();
    const q = (id: string) =>
      f.nativeElement.querySelector(`[data-testid=${id}]`) as HTMLElement | null;
    return { f, q };
  };

  const tooltipEl = () => document.querySelector<HTMLElement>('[role="tooltip"]');

  it('host nằm trong lớp nổi: tooltip vào container, z-index LỚN HƠN lớp nổi', () => {
    const { f } = setup();
    const overlay = TestBed.inject(OlOverlayContainer);
    const panel = f.componentInstance.panel().nativeElement;

    // Mô phỏng panel select mở ra: chuyển vào container như component thật làm.
    detachPanel = overlay.attach(panel);
    expect(panel.parentElement).toBe(overlay.getContainer());
    // Nút vẫn là con của panel — đang ở trong lớp nổi thật.
    const trigger = panel.querySelector<HTMLElement>('[data-testid=trong-panel]')!;
    expect(trigger).toBeTruthy();

    trigger.dispatchEvent(new Event('mouseenter'));
    vi.advanceTimersByTime(0);

    const tooltip = tooltipEl();
    expect(tooltip).toBeTruthy();
    expect(tooltip!.parentElement).toBe(overlay.getContainer());
    expect(Number(tooltip!.style.zIndex)).toBeGreaterThan(Number(panel.style.zIndex));
    // Không hứng chuột: nếu không, lướt ngang qua tooltip là nó nhấp nháy.
    expect(tooltip!.style.pointerEvents).toBe('none');
    // Container rộng 0px — thiếu dòng này chữ bị bẻ ở từng từ.
    expect(tooltip!.style.width).toBe('max-content');

    trigger.dispatchEvent(new Event('blur'));
    expect(tooltipEl()).toBeNull();
  });

  it('host trên trang thường: tooltip cũng vào container và bị gỡ khi ẩn', () => {
    const { q } = setup();
    const overlay = TestBed.inject(OlOverlayContainer);
    const trigger = q('ngoai')!;

    trigger.dispatchEvent(new Event('focus'));
    const tooltip = tooltipEl();
    expect(tooltip?.parentElement).toBe(overlay.getContainer());
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip!.id);

    trigger.dispatchEvent(new Event('blur'));
    expect(tooltip!.isConnected).toBe(false);
    expect(trigger.hasAttribute('aria-describedby')).toBe(false);
  });

  it('mở tooltip SAU một lớp nổi khác: luôn nằm trên lớp mở trước', () => {
    const { q } = setup();
    const overlay = TestBed.inject(OlOverlayContainer);
    const trigger = q('ngoai')!;

    const modalZ = overlay.nextZIndex();
    trigger.dispatchEvent(new Event('focus'));
    expect(Number(tooltipEl()!.style.zIndex)).toBeGreaterThan(modalZ);
    trigger.dispatchEvent(new Event('blur'));
  });
});
