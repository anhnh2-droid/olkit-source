import { ElementRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OlDatepicker } from '../datepicker/datepicker.component';
import { OlDateRangePicker } from '../datepicker/date-range-picker.component';
import { OlTimepicker } from '../forms/timepicker/timepicker.component';
import { OlSelect } from '../forms/select/select.component';
import { OlAutocomplete } from '../forms/autocomplete/autocomplete.component';
import { OlDropdown } from '../dropdown/dropdown.component';

/**
 * `appendTo="body"` làm panel TỰ ĐÓNG khi bấm vào chính nó.
 *
 * Năm component có `appendTo` đều kiểm click-ra-ngoài bằng MỘT phép duy nhất:
 *
 *   path.includes(host)          — datepicker, date-range-picker, timepicker
 *   host.contains(event.target)  — select, autocomplete
 *
 * Cả hai chỉ đúng khi panel là con của host. Nhưng `appendTo="body"` gọi
 * `overlayContainer.attach()` chuyển panel ra `.ol-overlay-container` — panel
 * không còn là con của host nữa, nên click vào panel bị coi là click ra ngoài.
 *
 * Đo trên Chrome bằng mô hình tối giản (host + panel treo ngoài), có đối chứng
 * dương:
 *
 *   bấm vào panel treo ngoài  → path.includes(host)     = false  ← đóng nhầm
 *                               host.contains(target)   = false  ← đóng nhầm
 *                               path.includes(panel)    = true   ← cần thêm
 *   bấm vào phần tử TRONG host → path.includes(host)    = true   (đối chứng)
 *
 * Hậu quả đo được ở /modal, `ol-date-range-picker` + `appendTo="body"`:
 * bấm ngày bắt đầu → popup ĐÓNG NGAY. Range cần hai ngày nên người dùng không
 * chọn nổi ngày kết thúc. Tắt `appendTo` thì popup ở lại đúng — lỗi chỉ xuất
 * hiện ở đúng ca sinh ra để dùng trong modal.
 *
 * ## Vì sao spec kiểm CƠ CHẾ chứ không kiểm từng component
 *
 * jsdom dựng được DOM nhưng `overlayContainer.attach()` và Floating UI cần đo
 * hình học thật. Spec này khoá thứ kiểm được mà vẫn bắt đúng lỗi: hàm
 * `onDocumentClick` phải coi click vào panel treo ngoài là click BÊN TRONG.
 */
describe('appendTo="body" — click vào panel không được đóng panel', () => {
  afterEach(() => TestBed.resetTestingModule());

  /**
   * Mô hình đúng cấu trúc `appendTo` sinh ra: host và panel là hai cây DOM
   * RỜI NHAU, cùng nằm dưới body.
   */
  const buildDetachedPanel = () => {
    const host = document.createElement('div');
    const container = document.createElement('div');
    container.className = 'ol-overlay-container';
    const panel = document.createElement('div');
    const inner = document.createElement('button');
    panel.appendChild(inner);
    container.appendChild(panel);
    document.body.append(host, container);
    return { host, panel, inner, cleanup: () => (host.remove(), container.remove()) };
  };

  /**
   * ĐỐI CHỨNG cho chính mô hình: nếu phép kiểm cũ vẫn ra `true` ở đây thì mô
   * hình dựng sai, mọi kết luận dưới đều vô nghĩa.
   */
  it('mô hình dựng đúng: panel treo ngoài KHÔNG nằm trong host', () => {
    const { host, panel, inner, cleanup } = buildDetachedPanel();
    let path: EventTarget[] = [];
    const handler = (e: Event) => (path = e.composedPath());
    document.addEventListener('click', handler);
    inner.click();
    document.removeEventListener('click', handler);
    cleanup();

    expect(path.includes(inner)).toBe(true); // đối chứng dương: có bắt được click
    expect(path.includes(panel)).toBe(true);
    expect(path.includes(host)).toBe(false); // ← đây là lý do panel đóng nhầm
    expect(host.contains(inner)).toBe(false);
  });

  /**
   * Năm component, cùng một phép kiểm: gọi `onDocumentClick` với một sự kiện
   * mà `composedPath` chứa panel nhưng KHÔNG chứa host. Panel phải ở lại.
   */
  const CASES: ReadonlyArray<{ name: string; type: unknown; isOpen: (c: never) => boolean }> = [
    {
      name: 'ol-datepicker',
      type: OlDatepicker,
      isOpen: (c: never) => (c as OlDatepicker).isOpen(),
    },
    {
      name: 'ol-date-range-picker',
      type: OlDateRangePicker,
      isOpen: (c: never) => (c as OlDateRangePicker).isOpen(),
    },
    {
      name: 'ol-timepicker',
      type: OlTimepicker,
      isOpen: (c: never) => (c as OlTimepicker).isOpen(),
    },
    { name: 'ol-select', type: OlSelect, isOpen: (c: never) => (c as OlSelect).isOpen() },
    {
      name: 'ol-autocomplete',
      type: OlAutocomplete,
      isOpen: (c: never) => (c as OlAutocomplete).isOpen(),
    },
    { name: 'ol-dropdown', type: OlDropdown, isOpen: (c: never) => (c as OlDropdown).isOpen() },
  ];

  for (const row of CASES) {
    it(`${row.name}: click vào panel treo ngoài KHÔNG đóng panel`, async () => {
      await TestBed.configureTestingModule({
        imports: [row.type as never],
        providers: [provideRouter([])],
      }).compileComponents();

      const fixture = TestBed.createComponent(row.type as never);
      fixture.componentRef.setInput('appendTo', 'body');
      fixture.detectChanges();

      const comp = fixture.componentInstance as never;
      const host = fixture.nativeElement as HTMLElement;

      // mở panel
      (comp as { isOpen: { set(v: boolean): void } }).isOpen.set(true);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      // đối chứng dương: panel phải đang mở, nếu không phép kiểm dưới vô nghĩa
      expect(row.isOpen(comp)).toBe(true);

      /**
       * Dựng sự kiện có `composedPath` chứa panel mà KHÔNG chứa host — đúng
       * thứ trình duyệt gửi khi panel đã treo ra `.ol-overlay-container`.
       */
      /** `ol-dropdown` đặt tên `menuRef`, năm cái kia là `panel`. */
      const refs = comp as {
        panel?: () => ElementRef<HTMLElement> | undefined;
        menuRef?: () => ElementRef<HTMLElement> | undefined;
      };
      const panelEl =
        refs.panel?.()?.nativeElement ??
        refs.menuRef?.()?.nativeElement ??
        host.querySelector<HTMLElement>('[class*="z-dropdown"]');
      expect(panelEl).toBeTruthy(); // đối chứng: không có panel thì không kiểm được gì

      const inner = document.createElement('button');
      panelEl!.appendChild(inner);

      const fakeEvent = {
        composedPath: () => [inner, panelEl!, document.body, document],
        target: inner,
      } as unknown as MouseEvent;

      (comp as { onDocumentClick(e: MouseEvent): void }).onDocumentClick(fakeEvent);
      fixture.detectChanges();

      expect(row.isOpen(comp)).toBe(true);
      TestBed.resetTestingModule();
    });

    it(`${row.name}: click THẬT SỰ ra ngoài vẫn đóng panel (đối chứng âm)`, async () => {
      await TestBed.configureTestingModule({
        imports: [row.type as never],
        providers: [provideRouter([])],
      }).compileComponents();

      const fixture = TestBed.createComponent(row.type as never);
      fixture.componentRef.setInput('appendTo', 'body');
      fixture.detectChanges();

      const comp = fixture.componentInstance as never;
      (comp as { isOpen: { set(v: boolean): void } }).isOpen.set(true);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(row.isOpen(comp)).toBe(true);

      /**
       * Đối chứng âm là phần quan trọng nhất: sửa kiểu "luôn coi là click bên
       * trong" cũng làm test trên xanh, nhưng panel sẽ không bao giờ đóng được.
       */
      const outsideEl = document.createElement('div');
      document.body.appendChild(outsideEl);
      const fakeEvent = {
        composedPath: () => [outsideEl, document.body, document],
        target: outsideEl,
      } as unknown as MouseEvent;

      (comp as { onDocumentClick(e: MouseEvent): void }).onDocumentClick(fakeEvent);
      fixture.detectChanges();

      expect(row.isOpen(comp)).toBe(false);
      outsideEl.remove();
      TestBed.resetTestingModule();
    });
  }
});
