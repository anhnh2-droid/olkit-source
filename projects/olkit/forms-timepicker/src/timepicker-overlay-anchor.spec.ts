import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearOverlayContainer, queryOverlay } from '../../core/src/testing/overlay-query';
import { OlTimepicker, type OlTimepickerAddonType } from './timepicker.component';

/**
 * Panel chọn giờ phải neo vào CỤM Ô (addon + ô có viền), không vào host
 * `ol-timepicker` (BUG-039) — cùng lỗi với `ol-select`, xem
 * `select/src/select-overlay-anchor.spec.ts`.
 *
 * Timepicker không ép bề rộng panel (`matchWidth`), nên chỉ khoá `top`/`left`.
 *
 * jsdom không dựng bố cục: spec gán toạ độ bằng cách giả
 * `getBoundingClientRect`, rồi đọc toạ độ Floating UI ghi vào panel.
 */
@Component({
  standalone: true,
  imports: [OlTimepicker],
  template: `
    <div style="display: flex; height: 200px">
      <ol-timepicker
        label="Giờ học"
        [labelPosition]="labelPosition()"
        [helperText]="helperText()"
        [floatingLabel]="floatingLabel()"
        [addonType]="addonType()"
        floatingVariant="filled"
      />
    </div>
  `,
})
class Host {
  readonly labelPosition = signal<'top' | 'left'>('top');
  readonly helperText = signal('');
  readonly floatingLabel = signal(false);
  readonly addonType = signal<OlTimepickerAddonType>('none');
  readonly tp = viewChild.required(OlTimepicker);
}

function stubRect(el: Element, x: number, y: number, width: number, height: number): void {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    x,
    y,
    width,
    height,
    top: y,
    left: x,
    right: x + width,
    bottom: y + height,
    toJSON: () => ({}),
  } as DOMRect);
}

/**
 * Panel cao `h` px. Floating UI đo panel qua `offsetHeight`; jsdom cho 0 nên
 * panel không bao giờ tràn đáy và không bao giờ lật — ca lật lên cần số thật.
 */
function stubPanelHeight(h: number): void {
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.classList.contains('z-dropdown') ? h : 0;
  });
}

describe('OlTimepicker — panel neo vào cụm ô, không vào host (BUG-039)', () => {
  let f: ComponentFixture<Host>;
  let host: HTMLElement;

  beforeEach(async () => {
    // jsdom: khung nhìn 0×0 → `flip`/`shift` đẩy panel lung tung. Cho nó cỡ thật.
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1280);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    document.body.appendChild(f.nativeElement);
    f.detectChanges();
    host = f.nativeElement.querySelector('ol-timepicker');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    f.nativeElement.remove();
    clearOverlayContainer();
  });

  /** Cụm ô: thẻ bọc addon trái + `ol-field-frame` + addon phải. */
  const group = () => host.querySelector('ol-field-frame')!.parentElement!;
  const panel = () => queryOverlay<HTMLElement>(host, '.z-dropdown')!;

  /** Mở rồi chờ `computePosition` (bất đồng bộ) ghi toạ độ vào panel. */
  async function openPanel(): Promise<HTMLElement> {
    f.componentInstance.tp().toggleDropdown();
    f.detectChanges();
    await f.whenStable();
    await new Promise((r) => setTimeout(r));
    return panel();
  }

  it('host bị hàng flex kéo cao hơn ô: panel ngay dưới ô + 6px, không dưới đáy host', async () => {
    stubRect(host, 100, 100, 400, 200);
    stubRect(group(), 100, 124, 400, 40);

    const p = await openPanel();

    expect(p.style.top).toBe('170px');
    expect(p.style.left).toBe('100px');
  });

  it('labelPosition="left": panel bắt đầu ở mép trái ô, không ở mép nhãn', async () => {
    f.componentInstance.labelPosition.set('left');
    f.detectChanges();
    stubRect(host, 100, 100, 600, 40);
    stubRect(group(), 240, 100, 460, 40);

    const p = await openPanel();

    expect(p.style.left).toBe('240px');
    expect(p.style.top).toBe('146px');
  });

  it('có helperText: panel nằm ngay dưới ô, không dưới chữ trợ giúp', async () => {
    f.componentInstance.helperText.set('Giờ bắt đầu tiết học');
    f.detectChanges();
    stubRect(host, 100, 100, 400, 86);
    stubRect(group(), 100, 124, 400, 40);

    const p = await openPanel();

    expect(p.style.top).toBe('170px');
  });

  it('addon trái: panel vẫn bắt đầu ở mép addon như trước, không lùi vào mép ô', async () => {
    f.componentInstance.addonType.set('left');
    f.detectChanges();
    // Addon 44px + ô 356px — cả cụm 400px.
    stubRect(host, 100, 100, 400, 200);
    stubRect(group(), 100, 124, 400, 40);
    stubRect(host.querySelector('ol-field-frame')!, 144, 124, 356, 40);

    const p = await openPanel();

    expect(p.style.left).toBe('100px');
    expect(p.style.top).toBe('170px');
  });

  it('floatingLabel (filled): panel dưới ô có viền, không tính hàng nhãn nổi', async () => {
    f.componentInstance.floatingLabel.set(true);
    f.detectChanges();
    // Cụm bọc khung nổi `pt-5`: hàng nhãn 20px phía trên ô 40px, đáy cụm = đáy ô.
    stubRect(host, 100, 100, 400, 200);
    stubRect(group(), 100, 100, 400, 60);

    const p = await openPanel();

    expect(p.style.top).toBe('166px');
    expect(p.style.left).toBe('100px');
  });

  /**
   * Lật lên trên phải nằm TRÊN nhãn của chính ô, không đè lên nhãn. Ô neo vẫn
   * là ô có viền (đổ xuống sát đáy ô), còn mép trên lấy từ khung ngoài của
   * component qua `topEdgeEl` — khung ngoài bắt đầu ở mép trên nhãn.
   *
   * Khung nhìn 800px, `padding` 12, panel 200px: ô có đáy 664 chỉ còn
   * 800 − 12 − 664 − 6 < 200px phía dưới → lật lên.
   */
  describe('hết chỗ phía dưới: lật lên trên nhãn', () => {
    const root = () => host.firstElementChild as HTMLElement;

    beforeEach(() => stubPanelHeight(200));

    it('nhãn top: đáy panel = mép trên nhãn − 6px', async () => {
      // Nhãn 20px + 4px, ô 40px.
      stubRect(host, 100, 600, 400, 64);
      stubRect(root(), 100, 600, 400, 64);
      stubRect(group(), 100, 624, 400, 40);

      const p = await openPanel();

      expect(p.dataset['placement']).toBe('top-start');
      // 600 − 6 − 200 → đáy panel 594 = mép trên nhãn − 6.
      expect(p.style.top).toBe('394px');
      expect(p.style.left).toBe('100px');
    });

    it('floatingLabel (filled): panel nằm trên hàng nhãn nổi, không đè nó', async () => {
      f.componentInstance.floatingLabel.set(true);
      f.detectChanges();
      // Khung nổi `pt-5`: hàng nhãn 20px (600–620) phía trên ô 40px.
      stubRect(host, 100, 600, 400, 60);
      stubRect(root(), 100, 600, 400, 60);
      stubRect(host.querySelector('ol-field-frame')!, 100, 600, 400, 60);
      // Cụm bọc khung nổi: mép trên cụm = mép trên hàng nhãn.
      stubRect(group(), 100, 600, 400, 60);

      const p = await openPanel();

      expect(p.dataset['placement']).toBe('top-start');
      expect(p.style.top).toBe('394px');
    });

    it('đủ chỗ phía dưới: không đổi — đáy ô + 6px', async () => {
      stubRect(host, 100, 100, 400, 64);
      stubRect(root(), 100, 100, 400, 64);
      stubRect(group(), 100, 124, 400, 40);

      const p = await openPanel();

      expect(p.dataset['placement']).toBe('bottom-start');
      expect(p.style.top).toBe('170px');
      expect(p.style.left).toBe('100px');
    });
  });
});
