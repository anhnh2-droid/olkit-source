import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it } from 'vitest';

import { OlOverlayContainer } from '@edmicro/olkit/core';
import { OlDropdown } from '@edmicro/olkit/dropdown';
import { OlModal } from '@edmicro/olkit/modal';

import { clearOverlayContainer, queryAllOverlay } from '../../core/src/testing/overlay-query';
import { OlTimepicker } from './timepicker.component';

/**
 * `ol-timepicker` phải là MỘT LỚP trong ngăn xếp `OlOverlayContainer`.
 *
 * Lỗi gốc (đo trên Chrome, /modal ví dụ "Lưu xong tự đóng"): timepicker không
 * bao giờ gọi `overlayContainer.register(...)`, nên
 *   1. Escape không làm gì — panel cứ mở;
 *   2. modal / dropdown đóng bằng mã gọi `closeAbove()` để đóng các lớp mở sau
 *      nó, nhưng timepicker không phải lớp — panel (đã treo ra
 *      `body > .ol-overlay-container`) ở lại trên màn sau khi modal biến mất;
 *   3. trình nghe click (pha capture) của ngăn xếp không biết nó, nên bấm ra
 *      ngoài khi timepicker mở trong dropdown đóng nhầm lớp / đóng cả hai.
 *
 * Bản sửa: đăng ký khi mở, gỡ khi đóng hoặc khi huỷ — cùng cách `ol-datepicker`.
 *
 * Mọi cú bấm là `.click()` thật, nổi bọt tới `document` — đúng đường mà ngăn
 * xếp click của `OlOverlayContainer` và `@HostListener('document:click')` của
 * dropdown nghe. Phím Escape phát lên `document`, nơi ngăn xếp nghe.
 */

/** Một timepicker trần — cho Escape và huỷ khi đang mở. */
@Component({
  standalone: true,
  imports: [OlTimepicker],
  template: `
    @if (show()) {
      <ol-timepicker label="Giờ học" [showPresets]="true" [(value)]="val" />
    }
  `,
})
class BareHost {
  readonly show = signal(true);
  readonly val = signal('');
}

/** Timepicker trong `ol-modal` — đúng ca "Lưu xong tự đóng" trên /modal. */
@Component({
  standalone: true,
  imports: [OlModal, OlTimepicker],
  template: `
    <button type="button" class="mo-modal" (click)="open.set(true)">Mở</button>
    <ol-modal title="Đặt lịch" [(isOpen)]="open">
      <ol-timepicker label="Giờ học" [showPresets]="true" [(value)]="val" />
    </ol-modal>
  `,
})
class InModalHost {
  readonly open = signal(false);
  readonly val = signal('');
}

/** Timepicker trong `ol-dropdown` — cả hai cùng treo ra `<body>`. */
@Component({
  standalone: true,
  imports: [OlDropdown, OlTimepicker],
  template: `
    <ol-dropdown label="Bộ lọc">
      <div class="bo-loc p-2">
        <ol-timepicker label="Giờ học" [showPresets]="true" [(value)]="val" />
      </div>
    </ol-dropdown>
  `,
})
class InDropdownHost {
  readonly val = signal('');
}

describe('OlTimepicker — lớp trong ngăn xếp OlOverlayContainer', () => {
  afterEach(() => {
    clearOverlayContainer();
    TestBed.resetTestingModule();
  });

  async function setup<T>(host: new () => T): Promise<ComponentFixture<T>> {
    await TestBed.configureTestingModule({
      imports: [host],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(host);
    // Gắn vào trang: trình nghe Escape/click nằm trên `document`.
    const el = fixture.nativeElement as HTMLElement;
    if (!el.isConnected) document.body.appendChild(el);
    fixture.detectChanges();
    return fixture;
  }

  /**
   * Chạy phát hiện thay đổi đủ để `@if` dựng/gỡ panel, `viewChild` cập nhật
   * rồi `effect` gắn/trả panel và đăng ký/gỡ lớp — một lượt không đủ.
   */
  async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function click(fixture: ComponentFixture<unknown>, el: Element | null): Promise<void> {
    expect(el, 'phần tử cần bấm phải tồn tại').toBeTruthy();
    (el as HTMLElement).click();
    await settle(fixture);
  }

  async function pressEscape(fixture: ComponentFixture<unknown>): Promise<void> {
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await settle(fixture);
  }

  const root = (fixture: ComponentFixture<unknown>) => fixture.nativeElement as HTMLElement;
  const pickerOf = (fixture: ComponentFixture<unknown>) =>
    fixture.debugElement.query(By.directive(OlTimepicker)).componentInstance as OlTimepicker;
  const modalOf = (fixture: ComponentFixture<unknown>) =>
    fixture.debugElement.query(By.directive(OlModal)).componentInstance as OlModal;
  const dropdownOf = (fixture: ComponentFixture<unknown>) =>
    fixture.debugElement.query(By.directive(OlDropdown)).componentInstance as OlDropdown;

  /** Panel giờ (div.z-dropdown có nút "Áp dụng") đang treo ở `.ol-overlay-container`. */
  const panelInContainer = (): HTMLElement | null =>
    [...document.querySelectorAll<HTMLElement>('.ol-overlay-container div.z-dropdown')].find(
      (p) => [...p.querySelectorAll('button')].some((b) => b.textContent?.trim() === 'Áp dụng'),
    ) ?? null;

  const panelButton = (fixture: ComponentFixture<unknown>, text: string) =>
    queryAllOverlay<HTMLButtonElement>(root(fixture), 'div.z-dropdown button').find(
      (b) => b.textContent?.trim() === text,
    ) ?? null;

  const combo = (fixture: ComponentFixture<unknown>) =>
    queryAllOverlay<HTMLElement>(root(fixture), 'ol-timepicker [role=combobox]')[0] ?? null;

  /** Mở timepicker (bấm combobox) và kiểm panel đã treo ra container. */
  async function openPicker(fixture: ComponentFixture<unknown>): Promise<OlTimepicker> {
    const picker = pickerOf(fixture);
    await click(fixture, combo(fixture));
    expect(picker.isOpen()).toBe(true);
    // Đối chứng: panel thật sự nằm ngoài host — không thì các test dưới
    // không chứng minh gì.
    const panel = panelInContainer();
    expect(panel).toBeTruthy();
    expect(root(fixture).contains(panel)).toBe(false);
    return picker;
  }

  async function openModalThenPicker(
    fixture: ComponentFixture<InModalHost>,
  ): Promise<OlTimepicker> {
    await click(fixture, root(fixture).querySelector('button.mo-modal'));
    expect(modalOf(fixture).isOpen()).toBe(true);
    return openPicker(fixture);
  }

  async function openDropdownThenPicker(
    fixture: ComponentFixture<InDropdownHost>,
  ): Promise<OlTimepicker> {
    await click(fixture, root(fixture).querySelector('ol-dropdown button[aria-haspopup="true"]'));
    expect(dropdownOf(fixture).isOpen()).toBe(true);
    return openPicker(fixture);
  }

  // ── 1. Escape ─────────────────────────────────────────────────────────

  it('Escape đóng panel đang mở và gỡ panel khỏi container', async () => {
    const fixture = await setup(BareHost);
    const picker = await openPicker(fixture);

    await pressEscape(fixture);

    expect(picker.isOpen()).toBe(false);
    expect(panelInContainer()).toBeNull();
  });

  // ── 2. Modal đóng bằng mã ─────────────────────────────────────────────

  it('trong ol-modal: modal.hide() khi panel đang mở — panel đóng, không còn mồ côi', async () => {
    const fixture = await setup(InModalHost);
    const picker = await openModalThenPicker(fixture);

    modalOf(fixture).hide();
    await settle(fixture);

    expect(modalOf(fixture).isOpen()).toBe(false);
    expect(picker.isOpen()).toBe(false);
    expect(panelInContainer()).toBeNull();
  });

  it('trong ol-modal: cha đặt isOpen = false (như [(isOpen)]) — panel cũng đóng', async () => {
    const fixture = await setup(InModalHost);
    const picker = await openModalThenPicker(fixture);

    // Ghi thẳng vào signal của cha — đúng đường `[(isOpen)]`, KHÔNG qua `hide()`.
    fixture.componentInstance.open.set(false);
    await settle(fixture);

    expect(modalOf(fixture).isOpen()).toBe(false);
    expect(picker.isOpen()).toBe(false);
    expect(panelInContainer()).toBeNull();
  });

  // ── 3. Dropdown đóng bằng mã ──────────────────────────────────────────

  it('trong ol-dropdown: dropdown.hide() khi panel đang mở — panel đóng', async () => {
    const fixture = await setup(InDropdownHost);
    const picker = await openDropdownThenPicker(fixture);

    dropdownOf(fixture).hide();
    await settle(fixture);

    expect(dropdownOf(fixture).isOpen()).toBe(false);
    expect(picker.isOpen()).toBe(false);
    expect(panelInContainer()).toBeNull();
  });

  // ── 4. Thứ tự Escape ──────────────────────────────────────────────────

  it('trong ol-modal: Escape lần 1 chỉ đóng timepicker, lần 2 mới đóng modal', async () => {
    const fixture = await setup(InModalHost);
    const picker = await openModalThenPicker(fixture);

    await pressEscape(fixture);
    expect(picker.isOpen()).toBe(false);
    expect(panelInContainer()).toBeNull();
    expect(modalOf(fixture).isOpen()).toBe(true);

    await pressEscape(fixture);
    expect(modalOf(fixture).isOpen()).toBe(false);
  });

  // ── 5. Bấm ra ngoài ───────────────────────────────────────────────────

  it('trong ol-dropdown: bấm document.body — cú đầu chỉ đóng timepicker, cú sau mới đóng dropdown', async () => {
    const fixture = await setup(InDropdownHost);
    const picker = await openDropdownThenPicker(fixture);

    await click(fixture, document.body);
    expect(picker.isOpen()).toBe(false);
    expect(panelInContainer()).toBeNull();
    expect(dropdownOf(fixture).isOpen()).toBe(true);

    await click(fixture, document.body);
    expect(dropdownOf(fixture).isOpen()).toBe(false);
  });

  it('bấm ra ngoài khi đứng một mình — panel đóng (ngăn xếp thay trình nghe document:click cũ)', async () => {
    const fixture = await setup(BareHost);
    const picker = await openPicker(fixture);

    await click(fixture, document.body);

    expect(picker.isOpen()).toBe(false);
    expect(panelInContainer()).toBeNull();
  });

  // ── 6. Bấm trong panel ────────────────────────────────────────────────

  it('trong ol-dropdown: bấm ô giờ — cả hai vẫn mở; bấm mốc giờ nhanh — chỉ timepicker đóng', async () => {
    const fixture = await setup(InDropdownHost);
    const picker = await openDropdownThenPicker(fixture);

    await click(fixture, panelButton(fixture, '07'));
    expect(picker.isOpen()).toBe(true);
    expect(dropdownOf(fixture).isOpen()).toBe(true);
    // Đối chứng: cú bấm thật sự tới nút giờ.
    expect(fixture.componentInstance.val()).toMatch(/^07:\d\d$/);

    await click(fixture, panelButton(fixture, '09:30'));
    expect(fixture.componentInstance.val()).toBe('09:30');
    expect(picker.isOpen()).toBe(false);
    expect(dropdownOf(fixture).isOpen()).toBe(true);
  });

  it('trong ol-modal: bấm ô giờ — cả hai vẫn mở; bấm mốc giờ nhanh — chỉ timepicker đóng', async () => {
    const fixture = await setup(InModalHost);
    const picker = await openModalThenPicker(fixture);

    await click(fixture, panelButton(fixture, '07'));
    expect(picker.isOpen()).toBe(true);
    expect(modalOf(fixture).isOpen()).toBe(true);
    expect(fixture.componentInstance.val()).toMatch(/^07:\d\d$/);

    await click(fixture, panelButton(fixture, '09:30'));
    expect(fixture.componentInstance.val()).toBe('09:30');
    expect(picker.isOpen()).toBe(false);
    expect(modalOf(fixture).isOpen()).toBe(true);
  });

  // ── 7. Huỷ khi đang mở ────────────────────────────────────────────────

  it('huỷ khi đang mở — lớp được gỡ, panel không mồ côi, Escape sau đó không ném lỗi', async () => {
    const fixture = await setup(BareHost);

    // Một lớp giả mở TRƯỚC, nằm DƯỚI timepicker. Nếu lớp timepicker còn sót
    // trong ngăn xếp thì Escape sẽ gọi nó (trên cùng) chứ không tới lớp giả.
    let fakeClosed = 0;
    const releaseFake = TestBed.inject(OlOverlayContainer).register(() => fakeClosed++);
    try {
      await openPicker(fixture);

      fixture.componentInstance.show.set(false);
      await settle(fixture);

      // Đối chứng: timepicker thật sự đã bị huỷ.
      expect(fixture.debugElement.query(By.directive(OlTimepicker))).toBeNull();
      expect(panelInContainer()).toBeNull();

      await expect(pressEscape(fixture)).resolves.toBeUndefined();
      // Escape tới thẳng lớp giả — lớp timepicker đã rời ngăn xếp.
      expect(fakeClosed).toBe(1);
    } finally {
      releaseFake();
    }
  });
});
