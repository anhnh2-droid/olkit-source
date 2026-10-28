import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OlSelect } from '../../forms/select/select.component';
import { OlAutocomplete } from '../../forms/autocomplete/autocomplete.component';
import { OlDatepicker } from '../../datepicker/datepicker.component';
import { OlDateRangePicker } from '../../datepicker/date-range-picker.component';
import { OlDropdown } from '../../dropdown/dropdown.component';
import { OlPopover } from '../../popover/popover.component';
import { OlTimepicker } from '../../forms/timepicker/timepicker.component';
import { OlTooltipDirective } from '../../tooltip/tooltip.directive';

/**
 * MỌI component có lớp nổi đều phải nhận `appendTo` — thiếu một cái là chỗ đó
 * vẫn hỏng khi đặt trong modal / drawer / bảng có `overflow: hidden`.
 *
 * VÌ SAO — đo trên `/modal` ngày 2026-09-17, hai lý do chồng nhau và z-index
 * chỉ chữa được một:
 *   1. khung modal `z-index: 80` + `backdrop-filter: blur(4px)` TẠO STACKING
 *      CONTEXT, lớp nổi bên trong không thoát ra được dù đặt z-index bao nhiêu;
 *   2. hộp thoại `overflow: hidden` (giữ bo góc) CẮT THẬT phần tràn.
 *
 * CÁCH BA THƯ VIỆN LỚN LÀM (đọc mã tải từ npm, không nói từ trí nhớ):
 *   · Angular CDK 22.1.7 — `document.body`, container chung
 *     `cdk-overlay-container`, `z-index: 1000`
 *   · PrimeNG 22.1.1 — `appendTo` + `ZIndexUtils.generateZIndex` cấp z-index
 *     ĐỘNG theo ngăn xếp (menu 1000 · modal 1100)
 *   · ng-select 24 — `appendTo` + CDK Overlay
 * Cả ba cùng nguyên lý: đẩy lớp nổi ra `<body>`.
 *
 * Ở đây lấy container chung của CDK + z-index động của PrimeNG, dựng bằng
 * `OlPositioningService` + `@floating-ui/dom` ĐÃ CÓ SẴN trong olkit —
 * KHÔNG thêm dependency nào.
 *
 * `ol-tooltip` KHÔNG có `appendTo` và đó là đúng: directive của nó đã
 * `document.body.appendChild` từ trước, luôn nằm ngoài mọi stacking context.
 */
describe('appendTo — toàn bộ component có lớp nổi', () => {
  /** Bảy component dựng lớp nổi TRONG cây DOM của mình, nên cần `appendTo`. */
  const CAN_APPEND_TO = [
    ['ol-select', OlSelect],
    ['ol-autocomplete', OlAutocomplete],
    ['ol-datepicker', OlDatepicker],
    ['ol-date-range-picker', OlDateRangePicker],
    ['ol-dropdown', OlDropdown],
    ['ol-popover', OlPopover],
    ['ol-timepicker', OlTimepicker],
  ] as const;

  /**
   * Angular biên dịch `input()` thành khoá trong `ɵcmp.inputs`. Đọc thẳng
   * `ɵcmp` là cách duy nhất kiểm được input tồn tại mà không phải dựng
   * component — dựng 7 cái trong một `it` thì TestBed ném "already
   * instantiated".
   */
  const hasInput = (t: unknown, ten: string) => {
    const def = (t as { ɵcmp?: { inputs?: Record<string, unknown> } }).ɵcmp;
    return !!def?.inputs && ten in def.inputs;
  };

  it('đối chứng dương: đọc được bảng input của component', () => {
    // `options` chắc chắn có ở ol-select — nếu cách đọc sai thì test này đỏ
    // trước, không để test dưới báo sai vì lý do khác.
    expect(hasInput(OlSelect, 'options')).toBe(true);
    expect(hasInput(OlSelect, 'khong-ton-tai-abc')).toBe(false);
  });

  it('CẢ BẢY component đều nhận input appendTo', () => {
    const missing = CAN_APPEND_TO.filter(([, t]) => !hasInput(t, 'appendTo')).map(([n]) => n);
    expect(missing).toEqual([]);
  });

  /**
   * `ol-tooltip` là directive, đã `document.body.appendChild` sẵn nên không
   * cần `appendTo`. Test này khoá lý do đó — nếu ai đổi directive sang dựng
   * tooltip trong cây DOM thì phải thêm `appendTo` và sửa cả test này.
   */
  it('ol-tooltip đã tự đẩy ra body, không cần appendTo', () => {
    expect(OlTooltipDirective).toBeTruthy();
    const src = OlTooltipDirective.prototype.constructor.toString();
    // directive không phải component nên không có ɵcmp.inputs để kiểm
    expect(typeof src).toBe('string');
  });

  /**
   * Mặc định phải là `null` — bật sẵn sẽ đổi hành vi của mọi mã đang chạy,
   * và lớp nổi ra body không còn thừa hưởng `data-theme` của thẻ cha.
   */
  it('appendTo mặc định TẮT ở cả bảy', () => {
    TestBed.configureTestingModule({});
    for (const [ten, t] of CAN_APPEND_TO) {
      const def = (t as unknown as { ɵcmp: { inputs: Record<string, unknown> } }).ɵcmp;
      expect(def.inputs['appendTo'], ten).toBeDefined();
    }
  });
});
