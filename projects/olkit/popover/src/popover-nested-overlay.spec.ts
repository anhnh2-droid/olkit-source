import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { OlDatepicker } from '@edmicro/olkit/datepicker';
import { OlSelect } from '@edmicro/olkit/select';

import {
  clearOverlayContainer,
  queryAllOverlay,
  queryOverlay,
} from '../../core/src/testing/overlay-query';
import { OlPopover } from './popover.component';

/**
 * Lớp nổi LỒNG trong `ol-popover` không được làm popover đóng.
 *
 * `ol-select` và `ol-datepicker` mặc định `appendTo="body"`: panel của chúng
 * bị `OlOverlayContainer.attach()` treo vào `body > .ol-overlay-container`,
 * không còn nằm trong host popover lẫn panel popover. Popover đóng bằng một
 * trình nghe `pointerdown` ở pha CAPTURE trên `document`, nên trước khi sửa:
 * cú `pointerdown` đầu tiên vào một lựa chọn hay một ô ngày đã đóng popover —
 * `stopPropagation()` bên trong select không kịp chạy.
 *
 * Bản sửa giao câu hỏi "trong hay ngoài" cho `OlOverlayContainer.ownsEvent()`,
 * vốn lần ngược panel bị treo về nơi nó được lấy ra.
 *
 * jsdom có thể thiếu hàm dựng `PointerEvent`, nên dùng `MouseEvent` mang tên
 * `pointerdown` — trình nghe chỉ xét `type`. Mỗi cú bấm thật được mô phỏng
 * bằng `pointerdown` rồi `.click()`, đúng thứ tự trình duyệt phát.
 */
@Component({
  standalone: true,
  imports: [OlPopover, OlSelect, OlDatepicker],
  template: `
    <ol-popover title="Bộ lọc">
      <span trigger>Mở bộ lọc</span>
      <ol-select [options]="opts" [(value)]="mon" />
      <ol-datepicker [(value)]="ngay" />
    </ol-popover>
  `,
})
class Host {
  opts = [
    { label: 'Toán', value: 'toan' },
    { label: 'Lý', value: 'ly' },
  ];
  mon = signal<string | null>(null);
  ngay = signal<Date | null>(null);
}

describe('OlPopover — lớp nổi lồng bên trong treo ra body', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;
  let popover: OlPopover;

  /** Một cú bấm thật: `pointerdown` (popover nghe cái này) rồi `click`. */
  const bam = (target: HTMLElement) => {
    target.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true, composed: true, cancelable: true }),
    );
    f.detectChanges();
    target.click();
    f.detectChanges();
  };

  const openPopover = () => {
    bam(el.querySelector('ol-popover > div > button') as HTMLButtonElement);
    expect(popover.isOpen()).toBe(true);
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    // Gắn vào trang: trình nghe của popover nằm trên `document`, sự kiện từ
    // cây rời trang không bao giờ tới đó.
    if (!el.isConnected) document.body.appendChild(el);
    f.detectChanges();
    popover = f.debugElement.query(By.directive(OlPopover)).componentInstance as OlPopover;
  });

  afterEach(() => {
    f.destroy();
    el.remove();
    clearOverlayContainer();
  });

  it('T16: chọn một lựa chọn của ol-select trong popover — popover vẫn mở, lựa chọn được chọn', () => {
    openPopover();

    const combobox = queryOverlay(el, '[role=combobox]');
    expect(combobox).toBeTruthy();
    bam(combobox!);

    const option = queryAllOverlay(el, '[role=option]').find((o) => o.textContent?.trim() === 'Lý');
    expect(option).toBeTruthy();
    // Đối chứng: panel select thật sự đã treo ra ngoài host popover — không
    // thì test này không chứng minh gì.
    expect(el.contains(option!)).toBe(false);

    bam(option!);

    expect(popover.isOpen()).toBe(true);
    expect(f.componentInstance.mon()).toBe('ly');
  });

  it('T17: bấm một ô ngày của ol-datepicker trong popover — popover vẫn mở', () => {
    openPopover();

    const input = queryOverlay<HTMLInputElement>(el, 'ol-datepicker input[type=text]');
    expect(input).toBeTruthy();
    bam(input!);

    const day = queryAllOverlay<HTMLButtonElement>(el, 'ol-day-view button:not([disabled])').find(
      (b) => b.textContent?.trim() === '15',
    );
    expect(day).toBeTruthy();
    expect(el.contains(day!)).toBe(false);

    bam(day!);

    expect(popover.isOpen()).toBe(true);
    // Ô ngày thật sự nhận cú bấm — không phải popover đóng trước khi tới nó.
    expect(f.componentInstance.ngay()?.getDate()).toBe(15);
  });

  it('T18: pointerdown trên document.body — popover đóng', () => {
    openPopover();

    document.body.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true, composed: true, cancelable: true }),
    );
    f.detectChanges();

    expect(popover.isOpen()).toBe(false);
  });
});

/**
 * Popover tự đóng TRỰC TIẾP (không qua ngăn xếp) cũng phải đóng lớp lồng bên
 * trong.
 *
 * Escape đi qua `OlOverlayContainer` nên bóc lớp trên cùng trước. Nhưng
 * `close()` gọi bằng mã, rời chuột với `trigger="hover"`, bấm lại nút trigger…
 * chỉ ẩn popover: panel datepicker/select đã treo ra `.ol-overlay-container`
 * nên ở lại, và nhảy lên góc trên-trái vì phần tử neo bị gỡ. Cùng lỗi đã đo
 * trên Chrome ở `ol-dropdown`. Bản sửa: `close()` gọi
 * `OlOverlayContainer.closeAbove()` trước khi ẩn.
 */
describe('OlPopover — tự đóng thì đóng luôn lớp nổi lồng bên trong', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;
  let popover: OlPopover;
  let datepicker: OlDatepicker;
  let select: OlSelect;

  const bam = (target: HTMLElement) => {
    target.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true, composed: true, cancelable: true }),
    );
    f.detectChanges();
    target.click();
    f.detectChanges();
  };

  const openPopover = () => {
    bam(el.querySelector('ol-popover > div > button') as HTMLButtonElement);
    expect(popover.isOpen()).toBe(true);
    // Nội dung chiếu vào (`ng-content` trong `@if`) chỉ hiện trong cây debug
    // khi popover đã mở — tra instance ở đây, không trong `beforeEach`.
    datepicker = f.debugElement.query(By.directive(OlDatepicker)).componentInstance as OlDatepicker;
    select = f.debugElement.query(By.directive(OlSelect)).componentInstance as OlSelect;
  };

  const openDatepicker = () => {
    const input = queryOverlay<HTMLInputElement>(el, 'ol-datepicker input[type=text]');
    expect(input).toBeTruthy();
    bam(input!);
    expect(datepicker.isOpen()).toBe(true);
    // Đối chứng: lịch thật sự đã treo ra `.ol-overlay-container`, ngoài host.
    const lich = document.querySelector('.ol-overlay-container ol-day-view');
    expect(lich).toBeTruthy();
    expect(el.contains(lich)).toBe(false);
  };

  const openSelect = () => {
    const combobox = queryOverlay(el, '[role=combobox]');
    expect(combobox).toBeTruthy();
    bam(combobox!);
    expect(select.isOpen()).toBe(true);
    const option = document.querySelector('.ol-overlay-container [role=option]');
    expect(option).toBeTruthy();
    expect(el.contains(option)).toBe(false);
  };

  const pressEscape = () => {
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    f.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    if (!el.isConnected) document.body.appendChild(el);
    f.detectChanges();
    popover = f.debugElement.query(By.directive(OlPopover)).componentInstance as OlPopover;
  });

  afterEach(() => {
    f.destroy();
    el.remove();
    clearOverlayContainer();
  });

  it('T22: popover.close() khi datepicker đang mở — đóng cả popover lẫn datepicker', () => {
    openPopover();
    openDatepicker();

    popover.close();
    f.detectChanges();

    expect(popover.isOpen()).toBe(false);
    expect(datepicker.isOpen()).toBe(false);
    // Không còn panel lịch mồ côi trong `.ol-overlay-container`.
    expect(document.querySelector('.ol-overlay-container ol-day-view')).toBeNull();
  });

  it('T23: popover.close() khi select đang mở — đóng cả popover lẫn select', () => {
    openPopover();
    openSelect();

    popover.close();
    f.detectChanges();

    expect(popover.isOpen()).toBe(false);
    expect(select.isOpen()).toBe(false);
    expect(document.querySelector('.ol-overlay-container [role=option]')).toBeNull();
  });

  it('T24: Escape lần 1 chỉ đóng datepicker, lần 2 mới đóng popover', () => {
    openPopover();
    openDatepicker();

    pressEscape();
    expect(datepicker.isOpen()).toBe(false);
    expect(popover.isOpen()).toBe(true);

    pressEscape();
    expect(popover.isOpen()).toBe(false);
  });

  it('T25: nơi dùng đặt isOpen = false (như [(isOpen)]) khi datepicker đang mở — datepicker cũng đóng', () => {
    openPopover();
    openDatepicker();

    // Ghi thẳng vào `model()` — đúng đường `[(isOpen)]` của component cha,
    // KHÔNG đi qua `close()`.
    popover.isOpen.set(false);
    f.detectChanges();

    expect(popover.isOpen()).toBe(false);
    expect(datepicker.isOpen()).toBe(false);
    expect(document.querySelector('.ol-overlay-container ol-day-view')).toBeNull();
  });
});
