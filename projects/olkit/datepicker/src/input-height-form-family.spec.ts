import { TestBed } from '@angular/core/testing';
import { OlDatepicker } from './datepicker.component';
import { OlDateRangePicker } from './date-range-picker.component';
import { OlInput } from '../forms/input/input.component';

/**
 * Chiều cao ô nhập phải nằm trên CÙNG MỘT THANG với họ form.
 *
 * Lỗi bị khoá (BUG-019 mục 3): `ol-datepicker` là component form DUY NHẤT khai
 * chiều cao bằng `py-*`, nên nó suy ra từ đệm cộng `line-height` của cỡ chữ và
 * không bao giờ khớp `h-*` cố định. Đo trên DOM thật:
 *
 * | cỡ   | datepicker cũ | ol-input | lệch |
 * |------|---------------|----------|------|
 * | sm   | 34px          | 36px     | −2   |
 * | base | 42px          | 40px     | +2   |
 * | lg   | 54px          | 48px     | +6   |
 *
 * Đặt cạnh nhau trong một hàng là thấy so le, nặng nhất ở `lg`.
 *
 * `ol-date-range-picker` KHÔNG được nêu trong tài liệu bug nhưng dùng y hệt
 * `py-*` nên lệch cùng kiểu — khoá luôn ở đây, sửa một nửa là để lại lỗi.
 *
 * Spec đọc CHUỖI CLASS chứ không đo pixel: jsdom không có layout thật
 * (`getBoundingClientRect` trả 0), nên đo pixel ở đây sẽ xanh giả. Phần pixel
 * đã đo trên Chrome: 36 / 40 / 48, khớp `ol-input` từng số.
 */
describe('chiều cao ô nhập — cùng thang với họ form', () => {
  /** Thang chung: `ol-input`, `ol-timepicker` dùng h-*, `ol-select` dùng min-h-*. */
  const HEIGHT_SCALE: Record<string, string> = { sm: 'h-9', base: 'h-10', lg: 'h-12', xl: 'h-13' };

  /**
   * Bo góc: Figma quy định **12px** cho ô nhập họ form (`bieu-mau.md:40`), và
   * `ol-input` dùng `rounded-md` cho CẢ BỐN cỡ.
   *
   * Datepicker từng dùng `rounded-lg` (16px) ở cỡ `sm` — đo trên DOM thật:
   * datepicker `sm` ra 16px trong khi `ol-input`/`ol-select` cùng cỡ ra 12px.
   * Nguồn là HAI chỗ: bảng size VÀ một class tĩnh `rounded-lg` trong template;
   * sửa một chỗ là vẫn lệch.
   */
  const RADIUS_CLASS = 'rounded-md';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlDatepicker, OlDateRangePicker, OlInput],
    }).compileComponents();
  });

  describe('ol-datepicker', () => {
    for (const [size, expected] of Object.entries(HEIGHT_SCALE)) {
      it(`size="${size}" dùng ${expected}, không dùng py-*`, () => {
        const f = TestBed.createComponent(OlDatepicker);
        f.componentRef.setInput('size', size);
        f.detectChanges();

        const cls = f.componentInstance.inputSizeClasses();
        expect(cls.split(' ')).toContain(expected);
        // py-* là chính cái gây lệch — không được quay lại
        expect(cls).not.toMatch(/\bpy-/);
      });
    }

    for (const [size] of Object.entries(HEIGHT_SCALE)) {
      it(`size="${size}" bo góc ${RADIUS_CLASS} — khớp Figma 12px`, () => {
        const f = TestBed.createComponent(OlDatepicker);
        f.componentRef.setInput('size', size);
        f.detectChanges();

        const cls = f.componentInstance.inputSizeClasses();
        expect(cls.split(' ')).toContain(RADIUS_CLASS);
        // `rounded-lg` là 16px — lệch Figma, không được quay lại
        expect(cls).not.toContain('rounded-lg');
      });
    }

    it('giữ đệm ngang và chỗ cho icon lịch', () => {
      const f = TestBed.createComponent(OlDatepicker);
      f.componentRef.setInput('size', 'base');
      f.detectChanges();

      const cls = f.componentInstance.inputSizeClasses();
      // Đầu: chừa icon lịch (lề 12 + icon 16 + 8 = ps-9). Cuối: lề cỡ pe-3.
      expect(cls.split(' ')).toContain('ps-9');
      expect(cls.split(' ')).toContain('pe-3');
    });
  });

  describe('ol-date-range-picker', () => {
    for (const [size, expected] of Object.entries(HEIGHT_SCALE)) {
      it(`size="${size}" dùng ${expected}, không dùng py-*`, () => {
        const f = TestBed.createComponent(OlDateRangePicker);
        f.componentRef.setInput('size', size);
        f.detectChanges();

        const cls = f.componentInstance.inputSizeClasses();
        expect(cls.split(' ')).toContain(expected);
        expect(cls).not.toMatch(/\bpy-/);
      });
    }
  });

  it('ol-date-range-picker cũng dùng rounded-md ở mọi cỡ', () => {
    for (const size of Object.keys(HEIGHT_SCALE)) {
      const f = TestBed.createComponent(OlDateRangePicker);
      f.componentRef.setInput('size', size);
      f.detectChanges();
      expect(f.componentInstance.inputSizeClasses(), size).toContain(RADIUS_CLASS);
      expect(f.componentInstance.inputSizeClasses(), size).not.toContain('rounded-lg');
    }
  });

  /**
   * ĐỐI CHỨNG: khoá vào `ol-input` THẬT chứ không vào hằng số tự chép. Nếu ai
   * đổi thang của họ form thì test này đỏ và buộc phải đổi cả hai nơi — thay vì
   * datepicker âm thầm lạc thang lần nữa.
   */
  describe('đối chứng — thang phải khớp ol-input thật', () => {
    for (const [size, expected] of Object.entries(HEIGHT_SCALE)) {
      it(`ol-input size="${size}" cũng là ${expected}`, () => {
        const f = TestBed.createComponent(OlInput);
        f.componentRef.setInput('size', size);
        f.detectChanges();

        const el = f.nativeElement as HTMLElement;
        const sizedEl = el.querySelector(`.${expected}`);
        expect(sizedEl, `ol-input[size=${size}] phải có phần tử .${expected}`).toBeTruthy();
      });
    }
  });
});
