import { Component, input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, describe, expect, it } from 'vitest';

import { OlOverlayContainer } from '@edmicro/olkit/core';
import { OlDateRangePicker } from '@edmicro/olkit/datepicker';

import { clearOverlayContainer, queryOverlay } from '../../core/src/testing/overlay-query';
import { OlModal } from './modal.component';

/**
 * Modal đóng bằng MÃ thì phải đóng luôn lớp nổi lồng bên trong.
 *
 * Lỗi gốc (đo trên Chrome): `ol-date-range-picker` (mặc định
 * `appendTo="body"`) đặt trong `ol-modal`, lịch đang mở. Cha đóng modal bằng
 * `modal.hide()` hoặc đặt `[(isOpen)]` về `false` sau khi lưu — modal biến mất
 * nhưng panel lịch vẫn ở lại `body > .ol-overlay-container`. Nội dung chiếu
 * vào thuộc view của CHA, nên `@if (isOpen())` của modal chỉ gỡ nó khỏi DOM chứ
 * không huỷ bộ chọn ngày; panel treo ra body và lớp của nó trong ngăn xếp
 * Escape cũng ở lại theo.
 *
 * Escape, bấm nền, nút X thì không sao: ngăn xếp `OlOverlayContainer` đóng lớp
 * trên cùng (lịch) trước. Bản sửa: khi modal chuyển mở → đóng, nó gọi
 * `OlOverlayContainer.closeAbove()` với hàm gỡ lớp của chính nó trước khi gỡ —
 * cùng cách đã áp cho `ol-dropdown` (T19–T21) và `ol-popover` (T22–T25).
 */
@Component({
  standalone: true,
  imports: [OlModal, OlDateRangePicker],
  template: `
    <button type="button" class="mo-modal" (click)="open.set(true)">Mở</button>
    <ol-modal title="Sửa bộ lọc" [(isOpen)]="open">
      <ol-date-range-picker />
    </ol-modal>
  `,
})
class RangeInModalHost {
  readonly open = signal(false);
}

/**
 * Wrapper CHIẾU LẠI `ng-content` vào một `ol-modal` nằm trong `@if` của nó —
 * modal bị huỷ khi `show` tắt, còn bộ chọn ngày (thuộc view của `Host`) vẫn
 * sống. Dựng đúng ca nội dung chiếu vào sống lâu hơn modal.
 */
@Component({
  selector: 'test-modal-wrapper',
  standalone: true,
  imports: [OlModal],
  template: `
    @if (show()) {
      <ol-modal title="Bọc" [isOpen]="true">
        <ng-content />
      </ol-modal>
    }
  `,
})
class ModalWrapper {
  readonly show = input(false);
}

@Component({
  standalone: true,
  imports: [ModalWrapper, OlDateRangePicker],
  template: `
    <test-modal-wrapper [show]="show()">
      <ol-date-range-picker />
    </test-modal-wrapper>
  `,
})
class RangeOutlivesModalHost {
  readonly show = signal(false);
}

describe('OlModal — đóng bằng mã thì đóng luôn lớp nổi lồng bên trong', () => {
  /** Hàm gỡ lớp giả của T29 — gỡ trong `afterEach` để không rò sang test sau. */
  let releaseFake: (() => void) | null = null;

  afterEach(() => {
    releaseFake?.();
    releaseFake = null;
    clearOverlayContainer();
    TestBed.resetTestingModule();
  });

  async function setup<T>(host: new () => T): Promise<ComponentFixture<T>> {
    await TestBed.configureTestingModule({ imports: [host] }).compileComponents();
    const fixture = TestBed.createComponent(host);
    // Gắn vào trang: trình nghe Escape nằm trên `document`, và `focus()` trên
    // cây rời trang không đổi `document.activeElement`.
    const el = fixture.nativeElement as HTMLElement;
    if (!el.isConnected) document.body.appendChild(el);
    fixture.detectChanges();
    return fixture;
  }

  /**
   * Chạy phát hiện thay đổi đủ để `@if` dựng/gỡ panel, `viewChild` cập nhật
   * rồi `effect` gắn/trả panel — ba việc nối đuôi nhau, một lượt không đủ.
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

  const root = (fixture: ComponentFixture<unknown>) => fixture.nativeElement as HTMLElement;
  const modalOf = (fixture: ComponentFixture<unknown>) =>
    fixture.debugElement.query(By.directive(OlModal)).componentInstance as OlModal;
  // Nội dung chiếu vào (`ng-content` trong `@if`) chỉ hiện trong cây debug khi
  // modal đang mở — tra lúc modal mở rồi giữ lại instance.
  const pickerOf = (fixture: ComponentFixture<unknown>) =>
    fixture.debugElement.query(By.directive(OlDateRangePicker))
      .componentInstance as OlDateRangePicker;
  const pickerPanelInContainer = () =>
    document.querySelector('.ol-overlay-container ol-datepicker-popup');

  const pressEscape = async (fixture: ComponentFixture<unknown>) => {
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await settle(fixture);
  };

  /** Bấm nút mở modal rồi mở bộ chọn khoảng ngày bên trong. Trả instance bộ chọn. */
  async function openBoth(fixture: ComponentFixture<RangeInModalHost>): Promise<OlDateRangePicker> {
    const opener = root(fixture).querySelector<HTMLButtonElement>('button.mo-modal')!;
    opener.focus();
    await click(fixture, opener);
    expect(modalOf(fixture).isOpen()).toBe(true);

    const picker = pickerOf(fixture);
    await click(fixture, queryOverlay(root(fixture), 'ol-date-range-picker input'));
    expect(picker.isOpen()).toBe(true);
    // Đối chứng: panel lịch thật sự đã treo ra `.ol-overlay-container`, ngoài
    // host — không thì các test dưới không chứng minh gì.
    const panel = pickerPanelInContainer();
    expect(panel).toBeTruthy();
    expect(root(fixture).contains(panel)).toBe(false);
    return picker;
  }

  it('T26: modal.hide() khi lịch đang mở — modal đóng VÀ lịch đóng, không còn panel mồ côi', async () => {
    const fixture = await setup(RangeInModalHost);
    const picker = await openBoth(fixture);

    modalOf(fixture).hide();
    await settle(fixture);

    expect(modalOf(fixture).isOpen()).toBe(false);
    expect(picker.isOpen()).toBe(false);
    expect(pickerPanelInContainer()).toBeNull();
  });

  it('T27: cha đặt isOpen = false (như [(isOpen)]) khi lịch đang mở — lịch cũng đóng', async () => {
    const fixture = await setup(RangeInModalHost);
    const picker = await openBoth(fixture);

    // Ghi thẳng vào signal của cha — đúng đường `[(isOpen)]`, KHÔNG qua `hide()`.
    fixture.componentInstance.open.set(false);
    await settle(fixture);

    expect(modalOf(fixture).isOpen()).toBe(false);
    expect(picker.isOpen()).toBe(false);
    expect(pickerPanelInContainer()).toBeNull();
  });

  /**
   * Thứ tự bóc lớp của Escape giữ nguyên: ngăn xếp chỉ gọi `hide()` của modal
   * khi modal là lớp trên cùng, lúc đó `closeAbove` không có gì để đóng.
   */
  it('T28: Escape lần 1 chỉ đóng lịch, modal vẫn mở; lần 2 mới đóng modal', async () => {
    const fixture = await setup(RangeInModalHost);
    const picker = await openBoth(fixture);

    await pressEscape(fixture);
    expect(picker.isOpen()).toBe(false);
    expect(modalOf(fixture).isOpen()).toBe(true);

    await pressEscape(fixture);
    expect(modalOf(fixture).isOpen()).toBe(false);
  });

  /**
   * `closeAbove` chỉ đóng lớp mở SAU modal. Lớp mở TRƯỚC (nằm dưới modal trong
   * ngăn xếp) không được đụng tới — kể cả khi lượt đóng này thật sự có lớp con
   * phải đóng.
   */
  it('T29: lớp mở TRƯỚC modal không bị đóng khi modal đóng bằng mã', async () => {
    const fixture = await setup(RangeInModalHost);
    let fakeClosed = 0;
    releaseFake = TestBed.inject(OlOverlayContainer).register(() => fakeClosed++);

    const picker = await openBoth(fixture);

    modalOf(fixture).hide();
    await settle(fixture);

    expect(picker.isOpen()).toBe(false);
    expect(pickerPanelInContainer()).toBeNull();
    expect(fakeClosed).toBe(0);
  });

  /**
   * `closeAbove` chạy TRƯỚC `focusTrap.release()`, nên lệnh trả tiêu điểm về
   * nơi mở modal là việc cuối cùng — lớp con vừa đóng không giành mất.
   */
  it('T30: đóng bằng mã khi lịch đang mở — tiêu điểm về lại nút mở modal', async () => {
    const fixture = await setup(RangeInModalHost);
    const opener = root(fixture).querySelector<HTMLButtonElement>('button.mo-modal')!;
    const picker = await openBoth(fixture);

    // Đối chứng: lúc modal mở, tiêu điểm đã rời nút mở (bẫy tiêu điểm đưa vào
    // trong modal) — không thì "về lại" không chứng minh gì.
    expect(document.activeElement).not.toBe(opener);

    modalOf(fixture).hide();
    await settle(fixture);

    expect(picker.isOpen()).toBe(false);
    expect(document.activeElement).toBe(opener);
  });

  /**
   * Modal bị HUỶ khi đang mở, còn nội dung chiếu vào sống tiếp — effect của
   * modal đã dừng nên nhánh `else` không chạy; `onDestroy` phải tự đóng lớp con.
   */
  it('T31: modal bị huỷ khi lịch đang mở, bộ chọn ngày sống tiếp — lịch cũng đóng', async () => {
    const fixture = await setup(RangeOutlivesModalHost);
    fixture.componentInstance.show.set(true);
    await settle(fixture);
    expect(modalOf(fixture).isOpen()).toBe(true);

    const picker = pickerOf(fixture);
    await click(fixture, queryOverlay(root(fixture), 'ol-date-range-picker input'));
    expect(picker.isOpen()).toBe(true);
    expect(pickerPanelInContainer()).toBeTruthy();

    fixture.componentInstance.show.set(false);
    await settle(fixture);

    // Đối chứng: modal thật sự đã bị huỷ.
    expect(fixture.debugElement.query(By.directive(OlModal))).toBeNull();
    expect(picker.isOpen()).toBe(false);
    expect(pickerPanelInContainer()).toBeNull();
  });
});
