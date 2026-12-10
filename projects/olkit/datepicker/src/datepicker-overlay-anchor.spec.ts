import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearOverlayContainer, queryOverlay } from '../../core/src/testing/overlay-query';
import { OlDatepicker } from './datepicker.component';
import { OlDateRangePicker } from './date-range-picker.component';

/**
 * Popup lịch phải neo vào Ô NHẬP, không vào host (BUG-040 — cùng lỗi BUG-039
 * của `ol-select` / `ol-autocomplete` / `ol-timepicker`).
 *
 * Host chứa nhãn, ô và chữ trợ giúp, và bị hàng flex/grid `stretch` kéo cao.
 * Neo vào host thì popup rơi dưới đáy host (cách ô một khoảng trống), dưới chữ
 * trợ giúp, hoặc bắt đầu ở mép nhãn trái.
 *
 * jsdom không dựng bố cục, nên spec GÁN toạ độ cho từng phần tử bằng cách giả
 * `getBoundingClientRect`, rồi đọc toạ độ Floating UI ghi vào popup.
 *
 * Số dùng chung: khung nhìn 1280×800, `padding` 12, `offset` 6.
 */
@Component({
  standalone: true,
  imports: [OlDatepicker],
  template: `
    <div style="display: flex; height: 200px">
      <ol-datepicker
        label="Ngày sinh"
        [labelPosition]="labelPosition()"
        [helperText]="helperText()"
        [floatingLabel]="floatingLabel()"
        floatingVariant="filled"
      />
    </div>
  `,
})
class SingleHost {
  readonly labelPosition = signal<'top' | 'left'>('top');
  readonly helperText = signal('');
  readonly floatingLabel = signal(false);
}

@Component({
  standalone: true,
  imports: [OlDateRangePicker],
  template: `
    <div style="display: flex; height: 200px">
      <ol-date-range-picker
        label="Khoảng ngày"
        [variant]="variant()"
        [labelPosition]="labelPosition()"
        [helperText]="helperText()"
        [floatingLabel]="floatingLabel()"
        floatingVariant="filled"
      />
    </div>
  `,
})
class RangeHost {
  readonly variant = signal<'dual-inputs' | 'joined'>('dual-inputs');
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
 * Popup cao `h` px. Floating UI đo popup qua `offsetHeight`; jsdom cho 0 nên
 * popup không bao giờ tràn đáy và không bao giờ lật — ca lật lên cần số thật.
 * Nhận diện popup bằng `shadow-2xl`: khung ngoài của component cũng mang
 * `z-dropdown` khi mở.
 */
function stubPanelHeight(h: number): void {
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.classList.contains('shadow-2xl') ? h : 0;
  });
}

/** Khung nhìn thật cho `flip`/`shift` — jsdom để 0×0. */
function stubViewport(): void {
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1280);
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
}

/** Popup (`#panel`) — có thể đã được chuyển ra `<body>`. */
const panelOf = (host: HTMLElement) => queryOverlay<HTMLElement>(host, '.shadow-2xl')!;
/** Khung nhãn + ô + chữ trợ giúp (`#fieldRoot`). */
const rootOf = (host: HTMLElement) => host.firstElementChild!.firstElementChild as HTMLElement;

/** Mở rồi chờ `computePosition` (bất đồng bộ) ghi toạ độ vào popup. */
async function open(
  f: ComponentFixture<unknown>,
  type: typeof OlDatepicker | typeof OlDateRangePicker,
  host: HTMLElement,
): Promise<HTMLElement> {
  f.debugElement.query(By.directive(type)).componentInstance.togglePopup();
  f.detectChanges();
  await f.whenStable();
  await new Promise((r) => setTimeout(r));
  return panelOf(host);
}

describe('OlDatepicker — popup neo vào ô nhập, không vào host (BUG-040)', () => {
  let f: ComponentFixture<SingleHost>;
  let host: HTMLElement;

  beforeEach(async () => {
    stubViewport();
    await TestBed.configureTestingModule({ imports: [SingleHost] }).compileComponents();
    f = TestBed.createComponent(SingleHost);
    document.body.appendChild(f.nativeElement);
    f.detectChanges();
    host = f.nativeElement.querySelector('ol-datepicker');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    f.nativeElement.remove();
    clearOverlayContainer();
  });

  /** `#inputEl` — chính là `.ol-field-box`. */
  const box = () => host.querySelector<HTMLElement>('input.ol-field-box')!;
  const openPanel = () => open(f, OlDatepicker, host);

  it('host bị hàng flex kéo cao hơn ô: popup ngay dưới ô + 6px, không dưới đáy host', async () => {
    // Host cao 200px (hàng flex stretch), nhãn 20px + 4px, ô 40px.
    stubRect(host, 100, 100, 400, 200);
    stubRect(box(), 100, 124, 400, 40);

    const p = await openPanel();

    expect(p.style.top).toBe('170px');
    expect(p.style.left).toBe('100px');
    // Trần chiều cao vẫn ghi vào biến popup lịch đọc: 800 − 12 − 170.
    expect(p.style.getPropertyValue('--ol-dp-max-height')).toBe('618px');
  });

  it('có helperText: popup nằm ngay dưới ô, không dưới chữ trợ giúp', async () => {
    f.componentInstance.helperText.set('Định dạng dd/mm/yyyy');
    f.detectChanges();
    // Nhãn 24px, ô 40px, chữ trợ giúp 6px + 16px → host cao 86px.
    stubRect(host, 100, 100, 400, 86);
    stubRect(box(), 100, 124, 400, 40);

    const p = await openPanel();

    expect(p.style.top).toBe('170px');
  });

  it('labelPosition="left": popup bắt đầu ở mép trái ô, không ở mép nhãn', async () => {
    f.componentInstance.labelPosition.set('left');
    f.detectChanges();
    // Cột nhãn 128px + khoảng cách 12px, ô 460px.
    stubRect(host, 100, 100, 600, 40);
    stubRect(box(), 240, 100, 460, 40);

    const p = await openPanel();

    expect(p.style.left).toBe('240px');
    expect(p.style.top).toBe('146px');
  });

  it('floatingLabel (filled): popup dưới ô, hàng nhãn nổi nằm phía trên không ảnh hưởng', async () => {
    f.componentInstance.floatingLabel.set(true);
    f.detectChanges();
    // Khung nổi `pt-5`: hàng nhãn 20px phía trên ô 40px.
    stubRect(host, 100, 100, 400, 200);
    stubRect(box(), 100, 120, 400, 40);

    const p = await openPanel();

    expect(p.style.top).toBe('166px');
    expect(p.style.left).toBe('100px');
  });

  /**
   * Khung nhìn 800px, `padding` 12, popup 200px: ô có đáy 664 chỉ còn
   * 800 − 12 − 664 − 6 < 200px phía dưới → lật lên. Lật lên phải nằm TRÊN nhãn
   * (`topEdgeEl` = `#fieldRoot`), không đè lên nhãn.
   */
  describe('hết chỗ phía dưới: lật lên trên nhãn', () => {
    beforeEach(() => stubPanelHeight(200));

    it('nhãn top: đáy popup = mép trên nhãn − 6px', async () => {
      stubRect(host, 100, 600, 400, 64);
      stubRect(rootOf(host), 100, 600, 400, 64);
      stubRect(box(), 100, 624, 400, 40);

      const p = await openPanel();

      expect(p.dataset['placement']).toBe('top-start');
      // 600 − 6 − 200.
      expect(p.style.top).toBe('394px');
      expect(p.style.left).toBe('100px');
    });

    it('floatingLabel (filled): popup nằm trên hàng nhãn nổi, không đè nó', async () => {
      f.componentInstance.floatingLabel.set(true);
      f.detectChanges();
      stubRect(host, 100, 600, 400, 60);
      stubRect(rootOf(host), 100, 600, 400, 60);
      stubRect(box(), 100, 620, 400, 40);

      const p = await openPanel();

      expect(p.dataset['placement']).toBe('top-start');
      expect(p.style.top).toBe('394px');
    });

    it('labelPosition="left": mép trên khung trùng mép trên ô — popup sát trên ô', async () => {
      f.componentInstance.labelPosition.set('left');
      f.detectChanges();
      stubRect(host, 100, 624, 600, 40);
      stubRect(rootOf(host), 100, 624, 600, 40);
      stubRect(box(), 240, 624, 460, 40);

      const p = await openPanel();

      expect(p.dataset['placement']).toBe('top-start');
      // 624 − 6 − 200.
      expect(p.style.top).toBe('418px');
      expect(p.style.left).toBe('240px');
    });

    it('đủ chỗ phía dưới: không đổi — đáy ô + 6px', async () => {
      stubRect(host, 100, 100, 400, 64);
      stubRect(rootOf(host), 100, 100, 400, 64);
      stubRect(box(), 100, 124, 400, 40);

      const p = await openPanel();

      expect(p.dataset['placement']).toBe('bottom-start');
      expect(p.style.top).toBe('170px');
      expect(p.style.left).toBe('100px');
    });
  });
});

describe('OlDateRangePicker — popup neo vào ô nhập, không vào host (BUG-040)', () => {
  let f: ComponentFixture<RangeHost>;
  let host: HTMLElement;

  beforeEach(async () => {
    stubViewport();
    await TestBed.configureTestingModule({ imports: [RangeHost] }).compileComponents();
    f = TestBed.createComponent(RangeHost);
    document.body.appendChild(f.nativeElement);
    f.detectChanges();
    host = f.nativeElement.querySelector('ol-date-range-picker');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    f.nativeElement.remove();
    clearOverlayContainer();
  });

  const openPanel = () => open(f, OlDateRangePicker, host);

  /**
   * `dual-inputs`: ô neo là lưới bọc hai cột "Từ" / "Đến" (`#dualInputs`).
   * Mỗi cột có nhãn riêng, nên mép trên lưới là mép trên nhãn, đáy lưới là đáy
   * ô.
   */
  describe('dual-inputs', () => {
    const grid = () => rootOf(host).firstElementChild as HTMLElement;

    it('host bị hàng flex kéo cao hơn ô: popup ngay dưới ô + 6px', async () => {
      stubRect(host, 100, 100, 600, 200);
      stubRect(grid(), 100, 100, 600, 64);

      const p = await openPanel();

      expect(p.style.top).toBe('170px');
      expect(p.style.left).toBe('100px');
      expect(p.style.getPropertyValue('--ol-dp-max-height')).toBe('618px');
    });

    it('có helperText: popup nằm ngay dưới ô, không dưới chữ trợ giúp', async () => {
      f.componentInstance.helperText.set('Tối đa 30 ngày');
      f.detectChanges();
      stubRect(host, 100, 100, 600, 86);
      stubRect(grid(), 100, 100, 600, 64);

      const p = await openPanel();

      expect(p.style.top).toBe('170px');
    });

    it('mobile (hai ô xếp dọc): popup ngay dưới ô "Đến"', async () => {
      // Cột "Từ" 64px + `gap-3` 12px + cột "Đến" 64px.
      stubRect(host, 16, 100, 343, 200);
      stubRect(grid(), 16, 100, 343, 140);

      const p = await openPanel();

      expect(p.style.top).toBe('246px');
      expect(p.style.left).toBe('16px');
    });

    it('labelPosition="left": popup sát dưới ô; mép trái vẫn là mép nhãn "Từ" (chấp nhận)', async () => {
      f.componentInstance.labelPosition.set('left');
      f.detectChanges();
      stubRect(host, 100, 100, 600, 200);
      stubRect(grid(), 100, 100, 600, 40);

      const p = await openPanel();

      expect(p.style.top).toBe('146px');
      expect(p.style.left).toBe('100px');
    });

    it('floatingLabel (filled): popup dưới ô, không dưới đáy host', async () => {
      f.componentInstance.floatingLabel.set(true);
      f.detectChanges();
      // Hai khung nổi `pt-5`: hàng nhãn 20px + ô 40px.
      stubRect(host, 100, 100, 600, 200);
      stubRect(grid(), 100, 100, 600, 60);

      const p = await openPanel();

      expect(p.style.top).toBe('166px');
    });

    it('hết chỗ phía dưới: lật lên, đáy popup = mép trên nhãn − 6px', async () => {
      stubPanelHeight(200);
      stubRect(host, 100, 600, 600, 64);
      stubRect(rootOf(host), 100, 600, 600, 64);
      stubRect(grid(), 100, 600, 600, 64);

      const p = await openPanel();

      expect(p.dataset['placement']).toBe('top-start');
      expect(p.style.top).toBe('394px');
    });
  });

  /** `joined`: ô neo là khung `.ol-field-box` chứa cả hai ô (`#fieldBox`). */
  describe('joined', () => {
    beforeEach(() => {
      f.componentInstance.variant.set('joined');
      f.detectChanges();
    });

    const box = () => host.querySelector<HTMLElement>('div.ol-field-box')!;

    it('host bị hàng flex kéo cao hơn ô: popup ngay dưới ô + 6px', async () => {
      stubRect(host, 100, 100, 400, 200);
      stubRect(box(), 100, 124, 400, 40);

      const p = await openPanel();

      expect(p.style.top).toBe('170px');
      expect(p.style.left).toBe('100px');
    });

    it('có helperText: popup nằm ngay dưới ô, không dưới chữ trợ giúp', async () => {
      f.componentInstance.helperText.set('Tối đa 30 ngày');
      f.detectChanges();
      stubRect(host, 100, 100, 400, 86);
      stubRect(box(), 100, 124, 400, 40);

      const p = await openPanel();

      expect(p.style.top).toBe('170px');
    });

    it('labelPosition="left": popup bắt đầu ở mép trái ô, không ở mép nhãn', async () => {
      f.componentInstance.labelPosition.set('left');
      f.detectChanges();
      stubRect(host, 100, 100, 600, 40);
      stubRect(box(), 240, 100, 460, 40);

      const p = await openPanel();

      expect(p.style.left).toBe('240px');
      expect(p.style.top).toBe('146px');
    });

    it('floatingLabel (filled): popup dưới ô, hàng nhãn nổi nằm phía trên không ảnh hưởng', async () => {
      f.componentInstance.floatingLabel.set(true);
      f.detectChanges();
      stubRect(host, 100, 100, 400, 200);
      stubRect(box(), 100, 120, 400, 40);

      const p = await openPanel();

      expect(p.style.top).toBe('166px');
    });

    describe('hết chỗ phía dưới: lật lên trên nhãn', () => {
      beforeEach(() => stubPanelHeight(200));

      it('nhãn top: đáy popup = mép trên nhãn − 6px', async () => {
        stubRect(host, 100, 600, 400, 64);
        stubRect(rootOf(host), 100, 600, 400, 64);
        stubRect(box(), 100, 624, 400, 40);

        const p = await openPanel();

        expect(p.dataset['placement']).toBe('top-start');
        expect(p.style.top).toBe('394px');
        expect(p.style.left).toBe('100px');
      });

      it('floatingLabel (filled): popup nằm trên hàng nhãn nổi, không đè nó', async () => {
        f.componentInstance.floatingLabel.set(true);
        f.detectChanges();
        stubRect(host, 100, 600, 400, 60);
        stubRect(rootOf(host), 100, 600, 400, 60);
        stubRect(box(), 100, 620, 400, 40);

        const p = await openPanel();

        expect(p.dataset['placement']).toBe('top-start');
        expect(p.style.top).toBe('394px');
      });

      it('labelPosition="left": mép trên khung trùng mép trên ô — popup sát trên ô', async () => {
        f.componentInstance.labelPosition.set('left');
        f.detectChanges();
        stubRect(host, 100, 624, 600, 40);
        stubRect(rootOf(host), 100, 624, 600, 40);
        stubRect(box(), 240, 624, 460, 40);

        const p = await openPanel();

        expect(p.dataset['placement']).toBe('top-start');
        expect(p.style.top).toBe('418px');
        expect(p.style.left).toBe('240px');
      });

      it('đủ chỗ phía dưới: không đổi — đáy ô + 6px', async () => {
        stubRect(host, 100, 100, 400, 64);
        stubRect(rootOf(host), 100, 100, 400, 64);
        stubRect(box(), 100, 124, 400, 40);

        const p = await openPanel();

        expect(p.dataset['placement']).toBe('bottom-start');
        expect(p.style.top).toBe('170px');
        expect(p.style.left).toBe('100px');
      });
    });
  });
});
