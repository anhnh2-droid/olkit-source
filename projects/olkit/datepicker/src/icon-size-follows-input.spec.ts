import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlDatepicker } from './datepicker.component';
import { OlDateRangePicker } from './date-range-picker.component';
import { FIELD_TEXT } from '../forms/shared/field-tokens';

/**
 * Ô nhập của datepicker co giãn theo `size` qua `inputSizeClasses()`, nhưng
 * icon lịch từng khoá cứng `size="sm"`. Đo /datepicker ngày 2026-09-15: ô cao
 * **34 / 42 / 54** theo size mà icon **luôn 16×16** — ở `lg` ô cao gấp rưỡi
 * còn icon giữ nguyên.
 *
 * Component đã có sẵn `iconSizeClasses` viết đúng cho việc này mà KHÔNG ai
 * đọc; nay thay bằng `iconSize()` trả tên cỡ của `ol-icon` (xs→w-3.5,
 * sm→w-4, base→w-5 — khớp đúng ba giá trị bản cũ định dùng).
 */
const SIZE_PAIRS = [
  ['sm', 'xs'],
  ['base', 'sm'],
  ['lg', 'base'],
] as const;

describe('Datepicker — icon lịch co theo size của ô', () => {
  const iconSizesFrom = (
    f: {
      componentRef: { setInput: (k: string, v: unknown) => void };
      detectChanges: () => void;
      debugElement: { queryAll: (s: unknown) => unknown[] };
    },
    size: string,
  ) => {
    f.componentRef.setInput('size', size);
    f.detectChanges();
    return (f.debugElement.queryAll(By.css('ol-icon')) as { componentInstance: unknown }[])
      .filter((d) => (d.componentInstance as { name: () => string }).name() === 'calendar')
      .map((d) => (d.componentInstance as { size: () => string }).size());
  };

  const singleIconSizes = (size: string) =>
    iconSizesFrom(TestBed.createComponent(OlDatepicker) as never, size);
  const rangeIconSizes = (size: string) =>
    iconSizesFrom(TestBed.createComponent(OlDateRangePicker) as never, size);

  it('ol-datepicker: mỗi size cho đúng một cỡ icon riêng', () => {
    for (const [size, expected] of SIZE_PAIRS) {
      expect(singleIconSizes(size)).toEqual([expected]);
    }
  });

  it('ol-date-range-picker: cả bốn icon lịch cùng co theo', () => {
    for (const [size, expected] of SIZE_PAIRS) {
      const actual = rangeIconSizes(size);
      // ĐỐI CHỨNG DƯƠNG: phải tìm được icon, không thì phép kiểm vô nghĩa.
      expect(actual.length).toBeGreaterThan(0);
      expect(new Set(actual)).toEqual(new Set([expected]));
    }
  });

  it('ba size cho ba cỡ KHÁC nhau — không phải cùng một giá trị', () => {
    // Thiếu mục này thì một cài đặt trả cứng 'sm' cho mọi size vẫn xanh ở
    // hai mục trên nếu ai đó sửa bảng `SIZE_PAIRS` cho khớp.
    const actual = SIZE_PAIRS.map(([size]) => singleIconSizes(size)[0]);
    expect(new Set(actual).size).toBe(3);
  });

  /**
   * `ol-date-range-picker` khai `inputSizeClasses()` đủ ba nhánh nhưng template
   * KHOÁ CỨNG `text-sm rounded-md py-2.5` trên cả bốn ô nhập — computed viết
   * xong không ai đọc, nên `size="sm"` và `size="lg"` không đổi gì.
   *
   * Cùng họ lỗi với `ol-toast` khoá cứng `name="check-circle"`: mọi test ở
   * tầng computed vẫn xanh vì hàm trả đúng, chỉ là template không gọi. Guard
   * `check:computed-chet` nay gác cả hai.
   */
  const inputClasses = (size: string) => {
    const f = TestBed.createComponent(OlDateRangePicker);
    f.componentRef.setInput('size', size);
    f.detectChanges();
    const inp = (f.nativeElement as HTMLElement).querySelector('input');
    return inp ? [...inp.classList] : [];
  };

  /**
   * Cỡ chữ đọc từ BẢNG CHUẨN, không chép tay.
   *
   * Bản cũ khai `sm: 'text-xs'` ngay trong spec. Khi chuẩn hoá họ form đổi
   * `sm` thành `text-sm` (14px, khớp `ol-input`) thì spec đỏ — và nó đỏ vì
   * chép giá trị, không phải vì component sai. Đọc từ bảng thì spec đi theo.
   */
  it('ol-date-range-picker: ô nhập co theo size, không khoá cứng', () => {
    const expected = FIELD_TEXT;
    for (const [size] of SIZE_PAIRS) {
      const cls = inputClasses(size);
      // ĐỐI CHỨNG DƯƠNG: phải tìm được ô nhập
      expect(cls.length).toBeGreaterThan(0);
      expect(cls).toContain(expected[size as keyof typeof expected]);
    }
  });

  it('ba size cho ba bộ lớp ô nhập KHÁC nhau', () => {
    const actual = SIZE_PAIRS.map(([size]) =>
      inputClasses(size)
        .filter((c) => /^(text-|py-|px-|ps-|pe-|rounded-)/.test(c))
        .sort()
        .join(' '),
    );
    expect(new Set(actual).size).toBe(3);
  });
});
