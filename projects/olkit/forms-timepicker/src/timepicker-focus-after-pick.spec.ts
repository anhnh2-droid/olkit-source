import { Component, signal, type Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OlTimepicker } from './timepicker.component';
import { clearOverlayContainer, queryAllOverlay } from '../../core/src/testing/overlay-query';

/**
 * Thao tác bằng CHUỘT trong panel giờ làm mất focus về `<body>`.
 *
 * Mọi ô trong panel (mốc giờ nhanh, ô giờ/phút/AM-PM, "Hủy", "Áp dụng") là
 * `<button>` thật nên `mousedown` dời focus vào nút trong panel. Thao tác xong
 * panel đóng, `@if` gỡ panel khỏi DOM → `activeElement` là `<body>`, Tab kế
 * tiếp chạy từ đầu trang — trong `ol-modal` là focus THOÁT khỏi bẫy focus.
 * Nút "×" trong ô cũng vậy: xoá xong nút biến mất cùng focus.
 *
 * jsdom KHÔNG dời focus khi bấm chuột, nên ở đây gọi `focus()` lên nút TRƯỚC
 * khi `click()` — đúng điều Chrome làm. Kiểm:
 *   · mốc giờ nhanh / "Áp dụng" / "Hủy" trong panel → focus về combobox;
 *   · nút "×" trong ô → focus về combobox;
 *   · bấm ô giờ (panel KHÔNG đóng) → focus ở nguyên nút giờ;
 *   · bấm ra ngoài → KHÔNG kéo focus về combobox;
 *   · Escape (timepicker nay ở ngăn xếp lớp nổi) → panel ĐÓNG; focus đang ở
 *     combobox hay ở ngoài thì để yên, chỉ kéo về combobox khi focus đang
 *     nằm TRONG panel sắp bị gỡ;
 *   · `[appendTo]="null"` (panel nằm trong host) → cùng luật.
 */

@Component({
  standalone: true,
  imports: [OlTimepicker],
  template: `
    <button type="button" id="ngoai">Ngoài</button>
    <ol-timepicker
      label="Giờ học"
      [appendTo]="appendTo()"
      [showPresets]="true"
      [(value)]="val"
    />
  `,
})
class Host {
  appendTo = signal<'body' | null>('body');
  val = signal<string>('');
}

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

/** Nút trong panel — panel là `div.z-dropdown` (trong host hoặc ở overlay container). */
const panelButtons = (host: Element) =>
  queryAllOverlay<HTMLButtonElement>(host, 'div.z-dropdown button');

const panelButton = (host: Element, text: string) =>
  panelButtons(host).find((b) => b.textContent?.trim() === text)!;

describe('OlTimepicker — giữ focus sau thao tác trong panel', () => {
  let f: ComponentFixture<Host>;
  let cmp: OlTimepicker;

  const el = () => f.nativeElement as HTMLElement;
  const combo = () => el().querySelector<HTMLElement>('ol-timepicker [role=combobox]')!;
  const clearBtn = () =>
    el().querySelector<HTMLButtonElement>('ol-timepicker button[aria-label="Xoá giờ đã chọn"]');

  async function setup(appendTo: 'body' | null = 'body', val = ''): Promise<void> {
    f = mount(Host);
    fixture = f;
    f.componentInstance.appendTo.set(appendTo);
    f.componentInstance.val.set(val);
    await settle(f);
    cmp = f.debugElement.query(By.directive(OlTimepicker)).componentInstance as OlTimepicker;
  }

  async function openPanel(): Promise<void> {
    combo().focus();
    combo().click();
    await settle(f);
    expect(cmp.isOpen()).toBe(true);
  }

  describe('panel treo ở body (mặc định)', () => {
    it('panel thật sự nằm ngoài host', async () => {
      await setup();
      await openPanel();
      expect(el().querySelector('div.z-dropdown')).toBeNull();
      expect(panelButton(el(), 'Áp dụng')).toBeTruthy();
    });

    it('bấm mốc giờ nhanh (focus đã dời vào nút) → panel đóng, focus về combobox', async () => {
      await setup();
      await openPanel();
      pressButton(panelButton(el(), '09:30'));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(f.componentInstance.val()).toBe('09:30');
      expect(document.activeElement).toBe(combo());
    });

    it('bấm "Áp dụng" → panel đóng, focus về combobox', async () => {
      await setup();
      await openPanel();
      pressButton(panelButton(el(), '07'));
      await settle(f);
      pressButton(panelButton(el(), 'Áp dụng'));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(f.componentInstance.val()).toMatch(/^07:\d\d$/);
      expect(document.activeElement).toBe(combo());
    });

    it('bấm "Hủy" → panel đóng, focus về combobox', async () => {
      await setup();
      await openPanel();
      pressButton(panelButton(el(), 'Hủy'));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(combo());
    });

    it('focus đã rơi về <body> trước khi bấm → vẫn về combobox', async () => {
      await setup();
      await openPanel();
      combo().blur();
      expect(document.activeElement).toBe(document.body);
      panelButton(el(), '10:00').click();
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(combo());
    });

    it('focus đang ở sẵn combobox khi "Áp dụng" → để yên, không gọi focus() lại', async () => {
      await setup();
      await openPanel();
      expect(document.activeElement).toBe(combo());
      const spy = vi.spyOn(combo(), 'focus');
      panelButton(el(), 'Áp dụng').click();
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(combo());
      expect(spy).not.toHaveBeenCalled();
    });

    it('bấm ô giờ (panel không đóng) → focus ở nguyên nút giờ', async () => {
      await setup();
      await openPanel();
      const hourBtn = panelButton(el(), '07');
      pressButton(hourBtn);
      await settle(f);
      expect(cmp.isOpen()).toBe(true);
      expect(document.activeElement).toBe(hourBtn);
    });
  });

  describe('nút "×" trong ô', () => {
    it('bấm "×" (focus đã dời vào nút) → giờ bị xoá, nút biến mất, focus về combobox', async () => {
      await setup('body', '09:00');
      const btn = clearBtn()!;
      expect(btn).not.toBeNull();
      pressButton(btn);
      await settle(f);
      expect(f.componentInstance.val()).toBe('');
      expect(clearBtn()).toBeNull();
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(combo());
    });
  });

  describe('không cướp focus', () => {
    it('bấm ra ngoài vào nút khác → panel đóng, focus ở nguyên nút đó', async () => {
      await setup();
      await openPanel();
      const outside = el().querySelector<HTMLButtonElement>('#ngoai')!;
      pressButton(outside);
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(outside);
    });

    it('focus ở nút trong panel rồi bấm vùng trống ngoài → KHÔNG kéo về combobox', async () => {
      await setup();
      await openPanel();
      panelButton(el(), '07').focus();
      document.body.click();
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).not.toBe(combo());
    });

    it('Escape khi focus ở combobox → panel đóng, không gọi focus() lại', async () => {
      await setup();
      await openPanel();
      expect(document.activeElement).toBe(combo());
      const spy = vi.spyOn(combo(), 'focus');
      pressEscape(combo());
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(panelButtons(el()).length).toBe(0);
      expect(document.activeElement).toBe(combo());
      expect(spy).not.toHaveBeenCalled();
    });

    it('Escape khi focus ở phần tử ngoài → panel đóng, focus ở nguyên chỗ đó', async () => {
      await setup();
      await openPanel();
      const outside = el().querySelector<HTMLButtonElement>('#ngoai')!;
      outside.focus();
      const spy = vi.spyOn(combo(), 'focus');
      pressEscape(outside);
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(outside);
      expect(spy).not.toHaveBeenCalled();
    });

    /**
     * Ca duy nhất Escape kéo focus: focus đang TRONG panel (Tab vào ô giờ).
     * Panel bị gỡ thì focus rơi về `<body>` — trong `ol-modal` là thoát bẫy.
     */
    it('Escape khi focus ở ô giờ trong panel → panel đóng, focus về combobox (không rơi về body)', async () => {
      await setup();
      await openPanel();
      const hourBtn = panelButton(el(), '07');
      hourBtn.focus();
      expect(document.activeElement).toBe(hourBtn);
      pressEscape(hourBtn);
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(combo());
    });
  });

  describe('[appendTo]="null" — panel nằm trong host', () => {
    it('bấm mốc giờ nhanh → focus về combobox', async () => {
      await setup(null);
      await openPanel();
      expect(el().querySelector('ol-timepicker div.z-dropdown')).not.toBeNull();
      pressButton(panelButton(el(), '14:00'));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(f.componentInstance.val()).toBe('14:00');
      expect(document.activeElement).toBe(combo());
    });

    it('bấm "Áp dụng" → focus về combobox', async () => {
      await setup(null);
      await openPanel();
      pressButton(panelButton(el(), 'Áp dụng'));
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(combo());
    });

    it('bấm ra ngoài vào nút khác → focus ở nguyên nút đó', async () => {
      await setup(null);
      await openPanel();
      const outside = el().querySelector<HTMLButtonElement>('#ngoai')!;
      pressButton(outside);
      await settle(f);
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(outside);
    });
  });
});
