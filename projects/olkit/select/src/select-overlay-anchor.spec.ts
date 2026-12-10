import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearOverlayContainer, queryOverlay } from '../../core/src/testing/overlay-query';
import { OlSelect } from './select.component';

/**
 * Panel phải neo vào Ô CÓ VIỀN, không vào host `ol-select` (BUG-039).
 *
 * Hiện tượng: trong một hàng form (flex/grid, `align-items: stretch` mặc
 * định), một ô đa chọn xuống nhiều dòng chip làm cả hàng cao lên; các
 * `ol-select` cạnh nó bị kéo cao theo, và mở ra thì panel nằm cách ô một
 * khoảng trống thay vì 4px ngay dưới ô.
 *
 * Nguyên nhân: `trackOverlayPosition` nhận host làm ô neo. Host chứa nhãn,
 * khung ô và chữ trợ giúp, nên cùng lỗi đó còn làm panel rơi xuống dưới chữ
 * trợ giúp, và với `labelPosition="left"` thì panel bắt đầu ở mép nhãn, rộng
 * bằng nhãn + ô.
 *
 * jsdom không dựng bố cục, nên spec GÁN toạ độ cho từng phần tử bằng cách
 * giả `getBoundingClientRect` — đúng những số Chrome đo được ở các ca trên —
 * rồi đọc toạ độ Floating UI ghi vào panel.
 */
@Component({
  standalone: true,
  imports: [OlSelect],
  template: `
    <div style="display: flex; height: 200px">
      <ol-select
        [options]="opts"
        label="Môn học"
        [labelPosition]="labelPosition()"
        [helperText]="helperText()"
        [floatingLabel]="floatingLabel()"
        floatingVariant="filled"
      />
    </div>
  `,
})
class Host {
  readonly opts = [
    { label: 'Toán', value: 'toan' },
    { label: 'Lý', value: 'ly' },
  ];
  readonly labelPosition = signal<'top' | 'left'>('top');
  readonly helperText = signal('');
  readonly floatingLabel = signal(false);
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

describe('OlSelect — panel neo vào ô có viền, không vào host (BUG-039)', () => {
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
    host = f.nativeElement.querySelector('ol-select');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    f.nativeElement.remove();
    clearOverlayContainer();
  });

  const box = () => host.querySelector<HTMLElement>('[role=combobox]')!;
  const panel = () => queryOverlay<HTMLElement>(host, '.z-dropdown')!;

  /** Mở rồi chờ `computePosition` (bất đồng bộ) ghi toạ độ vào panel. */
  async function openPanel(): Promise<HTMLElement> {
    f.debugElement.children[0].children[0].componentInstance.open();
    f.detectChanges();
    await f.whenStable();
    await new Promise((r) => setTimeout(r));
    return panel();
  }

  it('host bị hàng flex kéo cao hơn ô: panel ngay dưới ô + 4px, không dưới đáy host', async () => {
    // Host cao 200px (hàng flex stretch), nhãn 20px + 4px, ô 40px.
    stubRect(host, 100, 100, 400, 200);
    stubRect(box(), 100, 124, 400, 40);

    const p = await openPanel();

    expect(p.style.top).toBe('168px');
    expect(p.style.left).toBe('100px');
    expect(p.style.width).toBe('400px');
  });

  it('labelPosition="left": panel bắt đầu ở mép trái ô và rộng bằng ô, không tính nhãn', async () => {
    f.componentInstance.labelPosition.set('left');
    f.detectChanges();
    // Cột nhãn 128px + khoảng cách 12px, ô 460px.
    stubRect(host, 100, 100, 600, 40);
    stubRect(box(), 240, 100, 460, 40);

    const p = await openPanel();

    expect(p.style.left).toBe('240px');
    expect(p.style.width).toBe('460px');
    expect(p.style.top).toBe('144px');
  });

  it('có helperText: panel nằm ngay dưới ô, không dưới chữ trợ giúp', async () => {
    f.componentInstance.helperText.set('Chọn một môn');
    f.detectChanges();
    // Nhãn 24px, ô 40px, chữ trợ giúp 6px + 16px → host cao 86px.
    stubRect(host, 100, 100, 400, 86);
    stubRect(box(), 100, 124, 400, 40);

    const p = await openPanel();

    expect(p.style.top).toBe('168px');
  });

  it('floatingLabel (filled): panel dưới ô có viền, không tính hàng nhãn nổi', async () => {
    f.componentInstance.floatingLabel.set(true);
    f.detectChanges();
    // Khung nổi `pt-5`: hàng nhãn 20px phía trên ô 40px.
    stubRect(host, 100, 100, 400, 200);
    stubRect(host.querySelector('ol-field-frame')!, 100, 100, 400, 60);
    stubRect(box(), 100, 120, 400, 40);

    const p = await openPanel();

    expect(p.style.top).toBe('164px');
    expect(p.style.left).toBe('100px');
    expect(p.style.width).toBe('400px');
  });

  /**
   * Lật lên trên phải nằm TRÊN nhãn của chính ô, không đè lên nhãn. Ô neo vẫn
   * là ô có viền (đổ xuống sát đáy ô), còn mép trên lấy từ khung ngoài của
   * component qua `topEdgeEl` — khung ngoài bắt đầu ở mép trên nhãn.
   *
   * Khung nhìn 800px, `padding` 12, panel 200px: ô có đáy 664 chỉ còn
   * 800 − 12 − 664 − 4 < 200px phía dưới → lật lên.
   */
  describe('hết chỗ phía dưới: lật lên trên nhãn', () => {
    const root = () => host.firstElementChild as HTMLElement;

    beforeEach(() => stubPanelHeight(200));

    it('nhãn top: đáy panel = mép trên nhãn − 4px', async () => {
      // Nhãn 20px + 4px, ô 40px.
      stubRect(host, 100, 600, 400, 64);
      stubRect(root(), 100, 600, 400, 64);
      stubRect(box(), 100, 624, 400, 40);

      const p = await openPanel();

      expect(p.dataset['placement']).toBe('top-start');
      // 600 − 4 − 200 → đáy panel 596 = mép trên nhãn − 4.
      expect(p.style.top).toBe('396px');
      expect(p.style.left).toBe('100px');
      expect(p.style.width).toBe('400px');
    });

    it('floatingLabel (filled): panel nằm trên hàng nhãn nổi, không đè nó', async () => {
      f.componentInstance.floatingLabel.set(true);
      f.detectChanges();
      // Khung nổi `pt-5`: hàng nhãn 20px (600–620) phía trên ô 40px.
      stubRect(host, 100, 600, 400, 60);
      stubRect(root(), 100, 600, 400, 60);
      stubRect(host.querySelector('ol-field-frame')!, 100, 600, 400, 60);
      stubRect(box(), 100, 620, 400, 40);

      const p = await openPanel();

      expect(p.dataset['placement']).toBe('top-start');
      expect(p.style.top).toBe('396px');
    });

    it('labelPosition="left": mép trên khung ngoài trùng mép trên ô — panel sát trên ô', async () => {
      f.componentInstance.labelPosition.set('left');
      f.detectChanges();
      stubRect(host, 100, 624, 600, 40);
      stubRect(root(), 100, 624, 600, 40);
      stubRect(box(), 240, 624, 460, 40);

      const p = await openPanel();

      expect(p.dataset['placement']).toBe('top-start');
      expect(p.style.top).toBe('420px');
      expect(p.style.left).toBe('240px');
      expect(p.style.width).toBe('460px');
    });

    it('đủ chỗ phía dưới: không đổi — đáy ô + 4px', async () => {
      stubRect(host, 100, 100, 400, 64);
      stubRect(root(), 100, 100, 400, 64);
      stubRect(box(), 100, 124, 400, 40);

      const p = await openPanel();

      expect(p.dataset['placement']).toBe('bottom-start');
      expect(p.style.top).toBe('168px');
      expect(p.style.left).toBe('100px');
      expect(p.style.width).toBe('400px');
    });
  });
});
