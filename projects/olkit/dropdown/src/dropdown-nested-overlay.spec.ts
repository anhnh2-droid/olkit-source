import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OlOverlayContainer } from '@edmicro/olkit/core';
import { OlDateRangePicker, type DateRange } from '@edmicro/olkit/datepicker';
import { OlSelect } from '@edmicro/olkit/select';
import { OlDropdown } from './dropdown.component';
import { OlDropdownItem } from './dropdown-item.component';
import {
  clearOverlayContainer,
  queryAllOverlay,
  queryOverlay,
} from '../../core/src/testing/overlay-query';

/**
 * Lớp nổi LỒNG trong `ol-dropdown` — cả hai cùng treo ra `<body>`.
 *
 * Lỗi gốc (bộ lọc danh sách nhật ký ở ds-onluyen-fe): `ol-date-range-picker`
 * đặt trong dropdown, mặc định cả hai `appendTo='body'`. Menu dropdown bị
 * `OlOverlayContainer.attach()` chuyển ra `.ol-overlay-container`, rồi panel
 * lịch cũng bị chuyển ra đó — thành ANH EM với menu chứ không nằm trong menu.
 * Dropdown cũ coi "bên trong" là `path.includes(host) || path.includes(menu)`,
 * mà đường DOM của cú bấm vào ô ngày không đi qua cái nào, nên bấm một ngày
 * là dropdown đóng — không chọn nổi khoảng ngày.
 *
 * Nay dropdown hỏi `OlOverlayContainer.ownsEvent()`, lần theo nơi `attach()`
 * đã ghi lại cho từng phần tử bị chuyển: ô ngày → panel lịch → (nhảy) chỗ cũ
 * trong picker → menu → (nhảy) chỗ cũ trong host dropdown → host.
 *
 * Mọi cú bấm ở đây là `.click()` thật, nổi bọt tới `document` — đúng đường
 * mà `@HostListener('document:click')` và ngăn xếp click của
 * `OlOverlayContainer` nghe. Gọi thẳng `onDocumentClick()` sẽ bỏ qua ngăn xếp.
 */

/** Host chung: dropdown bọc bộ chọn khoảng ngày. */
@Component({
  standalone: true,
  imports: [OlDropdown, OlDateRangePicker],
  template: `
    <ol-dropdown label="Bộ lọc" [appendTo]="dropdownAppendTo()">
      <div class="bo-loc p-2">
        <ol-date-range-picker (rangeChange)="ranges.push($event)" />
      </div>
    </ol-dropdown>
  `,
})
class RangeInDropdownHost {
  readonly dropdownAppendTo = signal<'body' | null>('body');
  readonly ranges: (DateRange | null)[] = [];
}

/**
 * Như `RangeInDropdownHost` nhưng có nút "Áp dụng" SAU bộ chọn — mục nhận
 * tiêu điểm CUỐI của menu, để Tab từ nó đi vào nhánh đóng của `onMenuKeydown`.
 * Panel lịch treo riêng ở `.ol-overlay-container` nên không tính vào menu.
 */
@Component({
  standalone: true,
  imports: [OlDropdown, OlDateRangePicker],
  template: `
    <ol-dropdown label="Bộ lọc">
      <div class="bo-loc p-2">
        <ol-date-range-picker />
        <button type="button" class="ap-dung">Áp dụng</button>
      </div>
    </ol-dropdown>
    <button type="button" class="sau-dropdown">Sau dropdown</button>
  `,
})
class RangeThenApplyInDropdownHost {}

/** `ol-select` trong dropdown — đối chứng cho một lớp nổi lồng khác. */
@Component({
  standalone: true,
  imports: [OlDropdown, OlSelect],
  template: `
    <ol-dropdown label="Bộ lọc">
      <div class="bo-loc p-2">
        <ol-select [options]="opts" [(value)]="mon" ariaLabel="Môn" />
      </div>
    </ol-dropdown>
  `,
})
class SelectInDropdownHost {
  readonly opts = [
    { label: 'Toán', value: 'toan' },
    { label: 'Lý', value: 'ly' },
  ];
  readonly mon = signal<string | null>(null);
}

/** Cha giữ trạng thái mở qua `[(isOpen)]` — đóng bằng cách đặt signal, không qua `hide()`. */
@Component({
  standalone: true,
  imports: [OlDropdown, OlDateRangePicker],
  template: `
    <ol-dropdown label="Bộ lọc" [(isOpen)]="open">
      <div class="bo-loc p-2">
        <ol-date-range-picker />
      </div>
    </ol-dropdown>
  `,
})
class BoundOpenHost {
  readonly open = signal(false);
}

/**
 * Wrapper chiếu lại `ng-content` vào `ol-dropdown` nằm trong `@if` của nó —
 * tắt `on` là dropdown bị HUỶ, còn nội dung chiếu (thuộc view của cha) vẫn sống.
 */
@Component({
  selector: 'bo-loc-wrapper',
  standalone: true,
  imports: [OlDropdown],
  template: `
    @if (on()) {
      <ol-dropdown label="Bộ lọc">
        <ng-content />
      </ol-dropdown>
    }
  `,
})
class FilterWrapper {
  readonly on = signal(true);
}

@Component({
  standalone: true,
  imports: [FilterWrapper, OlDateRangePicker],
  template: `
    <bo-loc-wrapper>
      <div class="bo-loc p-2">
        <ol-date-range-picker />
      </div>
    </bo-loc-wrapper>
  `,
})
class RangeInWrappedDropdownHost {}

/** `autoClose="inside"` với một mục menu — hành vi cũ phải giữ nguyên. */
@Component({
  standalone: true,
  imports: [OlDropdown, OlDropdownItem],
  template: `
    <ol-dropdown label="Tác vụ" autoClose="inside">
      <ol-dropdown-item label="Sửa" />
      <ol-dropdown-item label="Xoá" />
    </ol-dropdown>
  `,
})
class AutoCloseInsideHost {}

describe('OlDropdown — lớp nổi lồng bên trong (cùng treo ra body)', () => {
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
    fixture.detectChanges();
    return fixture;
  }

  /**
   * Chạy phát hiện thay đổi đủ để `@if` dựng panel, `viewChild` cập nhật rồi
   * `effect` gắn panel ra body — ba việc nối đuôi nhau, một lượt không đủ.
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
  const dropdownOf = (fixture: ComponentFixture<unknown>) =>
    fixture.debugElement.query(By.directive(OlDropdown)).componentInstance as OlDropdown;
  const pickerOf = (fixture: ComponentFixture<unknown>) =>
    fixture.debugElement.query(By.directive(OlDateRangePicker))
      .componentInstance as OlDateRangePicker;
  const dropdownTrigger = (fixture: ComponentFixture<unknown>) =>
    root(fixture).querySelector('ol-dropdown button[aria-haspopup="true"]');
  const menuEl = (fixture: ComponentFixture<unknown>) =>
    queryOverlay(root(fixture), '[role="menu"]');

  /** Ô ngày `day` của tháng đầu tiên. 10 và 15 không bao giờ là ngày tràn từ tháng bên cạnh. */
  const dayCell = (fixture: ComponentFixture<unknown>, day: number) => {
    const firstMonth = queryAllOverlay(root(fixture), 'ol-day-view')[0];
    return (
      [...(firstMonth?.querySelectorAll<HTMLButtonElement>('button') ?? [])].find(
        (b) => b.textContent?.trim() === String(day),
      ) ?? null
    );
  };
  /** Mũi tên đổi tháng của lịch đầu (dạng hai tháng tự vẽ đầu lịch, không dùng `ol-datepicker-header`). */
  const arrow = (fixture: ComponentFixture<unknown>, label: 'Tháng trước' | 'Tháng sau') =>
    queryOverlay(root(fixture), `ol-datepicker-popup button[aria-label="${label}"]`);
  const monthTitle = (fixture: ComponentFixture<unknown>) =>
    arrow(fixture, 'Tháng trước')?.parentElement?.textContent?.trim() ?? '';

  /** Mở dropdown rồi mở bộ chọn khoảng ngày bên trong nó. */
  async function openBoth(fixture: ComponentFixture<unknown>): Promise<void> {
    await click(fixture, dropdownTrigger(fixture));
    expect(dropdownOf(fixture).isOpen()).toBe(true);

    await click(fixture, queryOverlay(root(fixture), 'ol-date-range-picker input'));
    expect(pickerOf(fixture).isOpen()).toBe(true);
    expect(dayCell(fixture, 10)).toBeTruthy();
  }

  it('T09: bấm một ô ngày — lịch vẫn mở chờ ngày kết thúc, dropdown KHÔNG đóng', async () => {
    const fixture = await setup(RangeInDropdownHost);
    await openBoth(fixture);

    // Dựng đúng ca lỗi: panel lịch là ANH EM với menu trong container,
    // không nằm trong menu lẫn host — đường DOM không đi qua cái nào.
    const panel = dayCell(fixture, 10)!.closest('ol-datepicker-popup')!.parentElement!;
    expect(panel.parentElement?.classList.contains('ol-overlay-container')).toBe(true);
    expect(menuEl(fixture)!.contains(panel)).toBe(false);
    expect(root(fixture).contains(panel)).toBe(false);

    await click(fixture, dayCell(fixture, 10));

    expect(pickerOf(fixture).isOpen()).toBe(true);
    expect(dropdownOf(fixture).isOpen()).toBe(true);
  });

  it('T10: bấm mũi tên tháng trước rồi tháng sau — cả hai vẫn mở', async () => {
    const fixture = await setup(RangeInDropdownHost);
    await openBoth(fixture);

    const thisMonth = monthTitle(fixture);

    await click(fixture, arrow(fixture, 'Tháng trước'));
    // Đối chứng: cú bấm thật sự tới nút — tháng đã lùi.
    expect(monthTitle(fixture)).not.toBe(thisMonth);
    expect(pickerOf(fixture).isOpen()).toBe(true);
    expect(dropdownOf(fixture).isOpen()).toBe(true);

    await click(fixture, arrow(fixture, 'Tháng sau'));
    expect(monthTitle(fixture)).toBe(thisMonth);
    expect(pickerOf(fixture).isOpen()).toBe(true);
    expect(dropdownOf(fixture).isOpen()).toBe(true);
  });

  /**
   * Chọn trọn một khoảng. Range picker có footer mặc định (`showFooter`), nên
   * hai ngày chỉ là xem trước — phải bấm "Xác nhận" mới phát `rangeChange` và
   * đóng lịch. Cú bấm đó còn khó hơn: nút bị `@if` gỡ khỏi trang NGAY trong
   * trình nghe của nó, trước khi trình nghe ở `document` của dropdown chạy —
   * `ownsEvent` phải đọc `composedPath()` đã chốt, không đọc lại cây DOM.
   */
  it('T11: chọn ngày đầu, ngày cuối rồi xác nhận — lịch đóng, rangeChange phát, dropdown vẫn mở', async () => {
    const fixture = await setup(RangeInDropdownHost);
    await openBoth(fixture);

    await click(fixture, dayCell(fixture, 10));
    await click(fixture, dayCell(fixture, 15));
    expect(pickerOf(fixture).isOpen()).toBe(true);
    expect(dropdownOf(fixture).isOpen()).toBe(true);

    const apply = queryAllOverlay(root(fixture), 'ol-datepicker-footer button').find(
      (b) => b.textContent?.trim() === 'Xác nhận',
    );
    await click(fixture, apply ?? null);

    expect(pickerOf(fixture).isOpen()).toBe(false);
    const ranges = fixture.componentInstance.ranges;
    expect(ranges.length).toBe(1);
    expect(ranges[0]?.[0]?.getDate()).toBe(10);
    expect(ranges[0]?.[1]?.getDate()).toBe(15);
    expect(dropdownOf(fixture).isOpen()).toBe(true);
  });

  /**
   * Bấm ra ngoài vẫn phải đóng — `ownsEvent` không được nuốt mọi cú bấm.
   *
   * Ngăn xếp `OlOverlayContainer` chỉ đóng lớp TRÊN CÙNG mỗi cú bấm (và chặn
   * lan truyền khi còn lớp bên dưới), nên cú đầu đóng lịch, dropdown chờ cú
   * thứ hai. Đó là thiết kế có từ trước, không phải điều spec này đặt ra.
   */
  it('T12: cả hai đang mở, bấm document.body — lịch đóng trước, cú tiếp theo đóng dropdown', async () => {
    const fixture = await setup(RangeInDropdownHost);
    await openBoth(fixture);

    await click(fixture, document.body);
    expect(pickerOf(fixture).isOpen()).toBe(false);

    await click(fixture, document.body);
    expect(dropdownOf(fixture).isOpen()).toBe(false);
  });

  /**
   * Menu ở lại trong host nhưng lịch vẫn treo ra body. Dropdown cũ cũng hụt
   * ca này: đường DOM của ô ngày không đi qua host.
   */
  it('T13: dropdown [appendTo]="null" + lịch lồng, bấm ô ngày — dropdown vẫn mở', async () => {
    const fixture = await setup(RangeInDropdownHost);
    fixture.componentInstance.dropdownAppendTo.set(null);
    await settle(fixture);

    await openBoth(fixture);
    expect(root(fixture).contains(menuEl(fixture))).toBe(true);

    await click(fixture, dayCell(fixture, 10));

    expect(pickerOf(fixture).isOpen()).toBe(true);
    expect(dropdownOf(fixture).isOpen()).toBe(true);
  });

  it('T14: ol-select trong dropdown, mở rồi chọn một mục — dropdown vẫn mở', async () => {
    const fixture = await setup(SelectInDropdownHost);

    await click(fixture, dropdownTrigger(fixture));
    expect(dropdownOf(fixture).isOpen()).toBe(true);

    await click(fixture, queryOverlay(root(fixture), 'ol-select [aria-haspopup="listbox"]'));
    const option = queryAllOverlay(root(fixture), '[role="option"]').find(
      (o) => o.textContent?.trim() === 'Lý',
    );
    await click(fixture, option ?? null);

    expect(fixture.componentInstance.mon()).toBe('ly');
    expect(dropdownOf(fixture).isOpen()).toBe(true);
  });

  /**
   * `ownsEvent` chỉ thay phép "trong hay ngoài". Nhánh `autoClose` bên trong
   * vẫn đòi mục menu thật — bấm mục thì đóng, như trước.
   */
  it('T15: autoClose="inside", bấm một ol-dropdown-item — dropdown đóng', async () => {
    const fixture = await setup(AutoCloseInsideHost);

    await click(fixture, dropdownTrigger(fixture));
    expect(dropdownOf(fixture).isOpen()).toBe(true);

    await click(fixture, queryOverlay(root(fixture), 'ol-dropdown-item [role="menuitem"]'));

    expect(dropdownOf(fixture).isOpen()).toBe(false);
  });

  /**
   * Các đường gọi THẲNG `hide()` — không qua ngăn xếp nên trước đây không
   * đóng lớp lồng. Gặp thật trên Chrome: Tab ra khỏi mục cuối thì dropdown
   * đóng nhưng panel lịch ở lại `.ol-overlay-container`, nhảy lên góc
   * trên-trái vì phần tử neo đã `display: none`. Nay `hide()` gọi
   * `OlOverlayContainer.closeAbove()` trước khi ẩn.
   */
  const pickerPanelInContainer = () =>
    document.querySelector('.ol-overlay-container ol-datepicker-popup');

  it('T19: cả hai đang mở, Tab ở mục cuối của menu — dropdown đóng VÀ lịch đóng', async () => {
    const fixture = await setup(RangeThenApplyInDropdownHost);
    await openBoth(fixture);

    const apply = queryOverlay<HTMLButtonElement>(root(fixture), 'button.ap-dung');
    expect(apply, 'nút Áp dụng phải nằm trong menu').toBeTruthy();
    apply!.focus();
    expect(document.activeElement).toBe(apply);

    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    apply!.dispatchEvent(tab);
    await settle(fixture);

    // Đối chứng: đúng là đã đi vào nhánh "Tab ở mục cuối".
    expect(tab.defaultPrevented).toBe(true);
    expect(dropdownOf(fixture).isOpen()).toBe(false);
    expect(pickerOf(fixture).isOpen()).toBe(false);
    expect(pickerPanelInContainer()).toBeNull();
  });

  it('T20: cả hai đang mở, gọi dropdown.hide() bằng mã — cả hai đóng', async () => {
    const fixture = await setup(RangeInDropdownHost);
    await openBoth(fixture);

    dropdownOf(fixture).hide();
    await settle(fixture);

    expect(dropdownOf(fixture).isOpen()).toBe(false);
    expect(pickerOf(fixture).isOpen()).toBe(false);
    expect(pickerPanelInContainer()).toBeNull();
  });

  /**
   * Escape vẫn bóc từng lớp: ngăn xếp chỉ gọi `close()` của dropdown khi nó
   * là lớp trên cùng, lúc đó `closeAbove` không có gì để đóng.
   */
  it('T21: cả hai đang mở, Escape lần một chỉ đóng lịch, lần hai mới đóng dropdown', async () => {
    const fixture = await setup(RangeInDropdownHost);
    await openBoth(fixture);

    const escape = () =>
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      );

    escape();
    await settle(fixture);
    expect(pickerOf(fixture).isOpen()).toBe(false);
    expect(dropdownOf(fixture).isOpen()).toBe(true);

    escape();
    await settle(fixture);
    expect(dropdownOf(fixture).isOpen()).toBe(false);
  });
  /**
   * Đường đóng KHÔNG qua `hide()` — `isOpen` là `model()`, nên cha đặt
   * `[(isOpen)]` về `false` hoặc ai đó gọi `isOpen.set(false)` thẳng trên
   * instance. Trước đây chỉ `hide()` gọi `closeAbove`, nên dropdown biến mất
   * mà panel lịch vẫn treo ở `.ol-overlay-container`. Nay nhánh đóng của
   * effect cũng gọi, trước khi gỡ lớp của dropdown khỏi ngăn xếp.
   */
  it('T32: [(isOpen)] từ cha, cha đặt signal về false — dropdown đóng VÀ lịch đóng', async () => {
    const fixture = await setup(BoundOpenHost);
    await openBoth(fixture);
    // Đối chứng: binding hai chiều thật sự nối — cha đã thấy dropdown mở.
    expect(fixture.componentInstance.open()).toBe(true);
    expect(pickerPanelInContainer()).toBeTruthy();

    fixture.componentInstance.open.set(false);
    await settle(fixture);

    expect(dropdownOf(fixture).isOpen()).toBe(false);
    expect(pickerOf(fixture).isOpen()).toBe(false);
    expect(pickerPanelInContainer()).toBeNull();
  });

  it('T33: gọi isOpen.set(false) thẳng trên instance — dropdown đóng VÀ lịch đóng', async () => {
    const fixture = await setup(RangeInDropdownHost);
    await openBoth(fixture);
    expect(pickerPanelInContainer()).toBeTruthy();

    dropdownOf(fixture).isOpen.set(false);
    await settle(fixture);

    expect(dropdownOf(fixture).isOpen()).toBe(false);
    expect(pickerOf(fixture).isOpen()).toBe(false);
    expect(pickerPanelInContainer()).toBeNull();
  });

  /**
   * `closeAbove` chỉ đóng lớp mở SAU dropdown. Lớp mở TRƯỚC (vd. modal chứa
   * dropdown) phải nguyên vẹn — và vẫn là lớp trên cùng sau khi dropdown đóng.
   */
  it('T34: lớp đăng ký TRƯỚC khi dropdown mở — không bị đóng theo', async () => {
    const fixture = await setup(BoundOpenHost);
    const overlays = TestBed.inject(OlOverlayContainer);
    const closeBelow = vi.fn();
    const releaseBelow = overlays.register(closeBelow);
    try {
      await openBoth(fixture);

      fixture.componentInstance.open.set(false);
      await settle(fixture);

      expect(pickerPanelInContainer()).toBeNull();
      expect(closeBelow).not.toHaveBeenCalled();

      // Đối chứng: lớp bên dưới vẫn trong ngăn xếp — Escape giờ tới nó.
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      );
      expect(closeBelow).toHaveBeenCalledTimes(1);
    } finally {
      releaseBelow();
    }
  });

  /**
   * Dropdown bị huỷ khi đang mở, nội dung chiếu sống tiếp. Effect đã dừng nên
   * nhánh đóng không chạy — `onDestroy` phải tự đóng lớp lồng VÀ gỡ lớp của
   * chính dropdown. Trước đây lớp dropdown ở lại ngăn xếp: Escape sau đó rơi
   * vào `hide()` của component đã huỷ thay vì lớp thật bên dưới.
   */
  it('T35: huỷ dropdown khi đang mở (wrapper chiếu lại ng-content) — lịch đóng, ngăn xếp sạch', async () => {
    const fixture = await setup(RangeInWrappedDropdownHost);
    const overlays = TestBed.inject(OlOverlayContainer);
    const closeBelow = vi.fn();
    const releaseBelow = overlays.register(closeBelow);
    try {
      await openBoth(fixture);
      // Giữ instance TRƯỚC khi huỷ: sau đó nút DOM của picker đã rời trang.
      const picker = pickerOf(fixture);
      const wrapper = fixture.debugElement.query(By.directive(FilterWrapper))
        .componentInstance as FilterWrapper;

      wrapper.on.set(false);
      await settle(fixture);

      // Đối chứng: dropdown đã thật sự bị huỷ, picker thì không.
      expect(fixture.debugElement.query(By.directive(OlDropdown))).toBeNull();
      expect(picker.isOpen()).toBe(false);
      expect(pickerPanelInContainer()).toBeNull();

      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      );
      expect(closeBelow).toHaveBeenCalledTimes(1);
    } finally {
      releaseBelow();
    }
  });
});
