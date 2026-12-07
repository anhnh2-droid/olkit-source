import { Component, signal, type Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OlDatepicker } from './datepicker.component';
import { OlDateRangePicker } from './date-range-picker.component';
import { OlDatepickerDirective } from './datepicker.directive';
import { clearOverlayContainer, queryAllOverlay } from '../../core/src/testing/overlay-query';

/**
 * Chọn ngày bằng CHUỘT làm mất focus về `<body>`.
 *
 * Đo trên Chrome thật (trong `ol-modal`, `appendTo="body"` mặc định): ô ngày
 * là `<button>` thật nên `mousedown` dời focus vào nút ngày trong panel. Chọn
 * xong popup đóng, `@if` gỡ panel khỏi DOM → `activeElement` là `<body>`, Tab
 * kế tiếp nhảy ra link đầu trang — focus THOÁT khỏi bẫy focus của modal. Range
 * picker cũng vậy sau khi bấm "Xác nhận".
 *
 * jsdom KHÔNG dời focus khi bấm chuột, nên ở đây gọi `focus()` lên nút TRƯỚC
 * khi `click()` — đúng điều Chrome làm. Kiểm:
 *   · chọn / "Hôm nay" / "Xóa" / "Xác nhận" / "Hủy" trong panel → focus về ô
 *     nhập sở hữu popup (range: ô "Đến" sau khi chốt, ô gần nhất sau khi huỷ);
 *   · bấm ra ngoài → KHÔNG kéo focus về ô nhập;
 *   · Escape → hành vi giữ nguyên (không gọi `focus()` lên ô nhập);
 *   · `[appendTo]="null"` (panel nằm trong host) → cùng luật.
 */

@Component({
  standalone: true,
  imports: [OlDatepicker],
  template: `
    <button type="button" id="ngoai">Ngoài</button>
    <ol-datepicker [appendTo]="appendTo()" [(value)]="val" />
  `,
})
class SingleHost {
  appendTo = signal<'body' | null>('body');
  val = signal<Date | null>(null);
}

@Component({
  standalone: true,
  imports: [OlDateRangePicker],
  template: `
    <button type="button" id="ngoai">Ngoài</button>
    <ol-date-range-picker
      [variant]="variant()"
      [appendTo]="appendTo()"
      [dualMonth]="false"
      (rangeChange)="range = $event"
    />
  `,
})
class RangeHost {
  variant = signal<'dual-inputs' | 'joined'>('dual-inputs');
  appendTo = signal<'body' | null>('body');
  range: unknown = undefined;
}

@Component({
  standalone: true,
  imports: [OlDatepickerDirective],
  template: `<input type="text" olDatepicker id="truc-tiep" />`,
})
class DirectiveHost {}

/** Gắn fixture vào `document` để `focus()` có tác dụng trong jsdom. */
function mount<T>(type: Type<T>): ComponentFixture<T> {
  TestBed.configureTestingModule({ imports: [type] });
  const f = TestBed.createComponent(type);
  document.body.appendChild(f.nativeElement);
  f.detectChanges();
  return f;
}

/** Như Chrome: nhấn chuột vào `<button>` là nút nhận focus, rồi mới `click`. */
function pressButton(btn: HTMLElement): void {
  btn.focus();
  expect(document.activeElement).toBe(btn);
  btn.click();
}

const pressEscape = (target: Element): void => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
};

let fixture: ComponentFixture<unknown> | null = null;

afterEach(() => {
  clearOverlayContainer();
  (fixture?.nativeElement as HTMLElement | undefined)?.remove();
  fixture = null;
  (document.activeElement as HTMLElement | null)?.blur?.();
});

async function settle(f: ComponentFixture<unknown>): Promise<void> {
  f.detectChanges();
  await f.whenStable();
  f.detectChanges();
}

const dayButtons = (host: Element) =>
  queryAllOverlay<HTMLButtonElement>(host, 'ol-day-view button:not([disabled])');

const footerButton = (host: Element, text: string) =>
  queryAllOverlay<HTMLButtonElement>(host, 'ol-datepicker-footer button').find((b) =>
    b.textContent?.includes(text),
  )!;

/**
 * Nút ngày ở hàng thứ 3 của lưới — luôn thuộc tháng đang xem (hàng đầu/cuối
 * có thể là ngày tháng trước/sau).
 */
const midDay = (host: Element, offset = 0) => dayButtons(host)[14 + offset];

describe('OlDatepicker — giữ focus sau khi chọn trong popup', () => {
  let f: ComponentFixture<SingleHost>;
  let cmp: OlDatepicker;

  const el = () => f.nativeElement as HTMLElement;
  const input = () => el().querySelector<HTMLInputElement>('ol-datepicker input')!;

  async function setup(appendTo: 'body' | null = 'body'): Promise<void> {
    f = mount(SingleHost);
    fixture = f;
    f.componentInstance.appendTo.set(appendTo);
    await settle(f);
    cmp = f.debugElement.query(By.directive(OlDatepicker)).componentInstance as OlDatepicker;
  }

  async function openPopup(): Promise<void> {
    input().focus();
    input().click();
    await settle(f);
    expect(cmp.isOpen()).toBe(true);
  }

  describe('panel treo ở body (mặc định)', () => {
    it('panel thật sự nằm ngoài host', async () => {
      await setup();
      await openPopup();
      expect(el().querySelector('ol-datepicker-popup')).toBeNull();
      expect(dayButtons(el()).length).toBeGreaterThan(0);
    });

    it('bấm một ngày (focus đã dời vào nút ngày) → popup đóng, focus về ô nhập', async () => {
      await setup();
      await openPopup();
      pressButton(midDay(el()));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(f.componentInstance.val()).toBeInstanceOf(Date);
      expect(document.activeElement).toBe(input());
    });

    it('bấm "Hôm nay" → focus về ô nhập', async () => {
      await setup();
      await openPopup();
      pressButton(footerButton(el(), 'Hôm nay'));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(input());
    });

    it('bấm "Xóa" trong popup → focus về ô nhập', async () => {
      await setup();
      await openPopup();
      pressButton(footerButton(el(), 'Xóa'));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(input());
    });

    it('focus đã rơi về <body> trước khi chọn → vẫn về ô nhập', async () => {
      await setup();
      await openPopup();
      input().blur();
      expect(document.activeElement).toBe(document.body);
      midDay(el()).click();
      await settle(f);
      expect(document.activeElement).toBe(input());
    });
  });

  describe('không cướp focus', () => {
    it('bấm ra ngoài vào nút khác → popup đóng, focus ở nguyên nút đó', async () => {
      await setup();
      await openPopup();
      const outside = el().querySelector<HTMLButtonElement>('#ngoai')!;
      pressButton(outside);
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(outside);
    });

    it('focus ở nút ngày rồi bấm vùng trống ngoài → KHÔNG kéo về ô nhập', async () => {
      await setup();
      await openPopup();
      midDay(el()).focus();
      document.body.click();
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).not.toBe(input());
    });

    it('Escape → popup đóng, focus ở nguyên ô nhập, không gọi focus() lại', async () => {
      await setup();
      await openPopup();
      const spy = vi.spyOn(input(), 'focus');
      pressEscape(input());
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(input());
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('[appendTo]="null" — panel nằm trong host', () => {
    it('bấm một ngày → focus về ô nhập', async () => {
      await setup(null);
      await openPopup();
      expect(el().querySelector('ol-datepicker-popup')).not.toBeNull();
      pressButton(midDay(el()));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(input());
    });

    it('bấm ra ngoài vào nút khác → focus ở nguyên nút đó', async () => {
      await setup(null);
      await openPopup();
      const outside = el().querySelector<HTMLButtonElement>('#ngoai')!;
      pressButton(outside);
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(outside);
    });
  });
});

describe('OlDateRangePicker — giữ focus sau khi chốt khoảng', () => {
  let f: ComponentFixture<RangeHost>;
  let cmp: OlDateRangePicker;

  const el = () => f.nativeElement as HTMLElement;
  const startInput = () =>
    el().querySelector<HTMLInputElement>('ol-date-range-picker input[id$="-start"]')!;
  const endInput = () =>
    el().querySelector<HTMLInputElement>('ol-date-range-picker input[id$="-end"]')!;

  async function setup(
    variant: 'dual-inputs' | 'joined' = 'dual-inputs',
    appendTo: 'body' | null = 'body',
  ): Promise<void> {
    f = mount(RangeHost);
    fixture = f;
    f.componentInstance.variant.set(variant);
    f.componentInstance.appendTo.set(appendTo);
    await settle(f);
    cmp = f.debugElement.query(By.directive(OlDateRangePicker))
      .componentInstance as OlDateRangePicker;
  }

  async function openFrom(trigger: HTMLInputElement): Promise<void> {
    trigger.focus();
    trigger.click();
    await settle(f);
    expect(cmp.isOpen()).toBe(true);
  }

  /** Chọn hai ngày như người dùng: mỗi lần bấm, focus dời vào nút ngày. */
  async function pickTwoDays(): Promise<void> {
    pressButton(midDay(el(), 0));
    await settle(f);
    pressButton(midDay(el(), 4));
    await settle(f);
    // Trong lúc chọn popup vẫn mở và focus nằm ở nút ngày — đúng như Chrome.
    expect(cmp.isOpen()).toBe(true);
  }

  describe('dual-inputs, panel treo ở body', () => {
    it('chọn hai ngày rồi "Xác nhận" → focus về ô "Đến"', async () => {
      await setup('dual-inputs');
      await openFrom(startInput());
      await pickTwoDays();
      pressButton(footerButton(el(), 'Xác nhận'));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(Array.isArray(f.componentInstance.range)).toBe(true);
      expect(document.activeElement).toBe(endInput());
    });

    it('mở từ ô "Từ" rồi "Hủy" → focus về ô "Từ"', async () => {
      await setup('dual-inputs');
      await openFrom(startInput());
      pressButton(midDay(el()));
      await settle(f);
      pressButton(footerButton(el(), 'Hủy'));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(startInput());
    });

    it('mở từ ô "Đến" rồi "Hủy" → focus về ô "Đến"', async () => {
      await setup('dual-inputs');
      await openFrom(endInput());
      pressButton(footerButton(el(), 'Hủy'));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(endInput());
    });

    it('focus đang ở sẵn ô "Từ" khi xác nhận → để yên, không dời sang ô "Đến"', async () => {
      await setup('dual-inputs');
      await openFrom(startInput());
      await pickTwoDays();
      startInput().focus();
      footerButton(el(), 'Xác nhận').click();
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(startInput());
    });
  });

  describe('joined', () => {
    it('chọn hai ngày rồi "Xác nhận" → focus về ô "Đến"', async () => {
      await setup('joined');
      await openFrom(startInput());
      await pickTwoDays();
      pressButton(footerButton(el(), 'Xác nhận'));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(endInput());
    });
  });

  describe('không cướp focus', () => {
    it('bấm ra ngoài vào nút khác → popup đóng, focus ở nguyên nút đó', async () => {
      await setup('dual-inputs');
      await openFrom(startInput());
      pressButton(midDay(el()));
      await settle(f);
      const outside = el().querySelector<HTMLButtonElement>('#ngoai')!;
      pressButton(outside);
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(outside);
    });

    it('Escape → popup đóng, focus ở nguyên ô nhập, không gọi focus() lại', async () => {
      await setup('dual-inputs');
      await openFrom(startInput());
      const spyStart = vi.spyOn(startInput(), 'focus');
      const spyEnd = vi.spyOn(endInput(), 'focus');
      pressEscape(startInput());
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(startInput());
      expect(spyStart).not.toHaveBeenCalled();
      expect(spyEnd).not.toHaveBeenCalled();
    });
  });

  describe('[appendTo]="null" — panel nằm trong host', () => {
    it('chọn hai ngày rồi "Xác nhận" → focus về ô "Đến"', async () => {
      await setup('dual-inputs', null);
      await openFrom(startInput());
      expect(el().querySelector('ol-datepicker-popup')).not.toBeNull();
      await pickTwoDays();
      pressButton(footerButton(el(), 'Xác nhận'));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(endInput());
    });

    it('bấm ra ngoài vào nút khác → focus ở nguyên nút đó', async () => {
      await setup('dual-inputs', null);
      await openFrom(startInput());
      const outside = el().querySelector<HTMLButtonElement>('#ngoai')!;
      pressButton(outside);
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(outside);
    });
  });
});

describe('OlDatepickerDirective — giữ focus sau khi chọn trong popup', () => {
  let f: ComponentFixture<DirectiveHost>;

  const el = () => f.nativeElement as HTMLElement;
  const input = () => el().querySelector<HTMLInputElement>('#truc-tiep')!;

  async function openPopup(): Promise<void> {
    f = mount(DirectiveHost);
    fixture = f;
    input().focus();
    input().click();
    await settle(f);
    expect(dayButtons(el()).length).toBeGreaterThan(0);
  }

  it('bấm một ngày → popup gỡ, focus về ô nhập', async () => {
    await openPopup();
    pressButton(midDay(el()));
    await settle(f);
    expect(el().querySelector('ol-datepicker-popup')).toBeNull();
    expect(input().value).not.toBe('');
    expect(document.activeElement).toBe(input());
  });

  it('bấm "Xóa" → popup gỡ, focus về ô nhập', async () => {
    await openPopup();
    pressButton(footerButton(el(), 'Xóa'));
    await settle(f);
    expect(el().querySelector('ol-datepicker-popup')).toBeNull();
    expect(document.activeElement).toBe(input());
  });
});
