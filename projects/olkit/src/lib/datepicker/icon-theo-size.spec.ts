import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlDatepicker } from './datepicker.component';
import { OlDateRangePicker } from './date-range-picker.component';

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
const cacCo = [
  ['sm', 'xs'],
  ['base', 'sm'],
  ['lg', 'base'],
] as const;

describe('Datepicker — icon lịch co theo size của ô', () => {
  const doTuFixture = (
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

  const coDon = (size: string) => doTuFixture(TestBed.createComponent(OlDatepicker) as never, size);
  const coKhoang = (size: string) =>
    doTuFixture(TestBed.createComponent(OlDateRangePicker) as never, size);

  it('ol-datepicker: mỗi size cho đúng một cỡ icon riêng', () => {
    for (const [size, mong] of cacCo) {
      expect(coDon(size)).toEqual([mong]);
    }
  });

  it('ol-date-range-picker: cả bốn icon lịch cùng co theo', () => {
    for (const [size, mong] of cacCo) {
      const ra = coKhoang(size);
      // ĐỐI CHỨNG DƯƠNG: phải tìm được icon, không thì phép kiểm vô nghĩa.
      expect(ra.length).toBeGreaterThan(0);
      expect(new Set(ra)).toEqual(new Set([mong]));
    }
  });

  it('ba size cho ba cỡ KHÁC nhau — không phải cùng một giá trị', () => {
    // Thiếu mục này thì một cài đặt trả cứng 'sm' cho mọi size vẫn xanh ở
    // hai mục trên nếu ai đó sửa bảng `cacCo` cho khớp.
    const ra = cacCo.map(([size]) => coDon(size)[0]);
    expect(new Set(ra).size).toBe(3);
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
  const lopO = (size: string) => {
    const f = TestBed.createComponent(OlDateRangePicker);
    f.componentRef.setInput('size', size);
    f.detectChanges();
    const inp = (f.nativeElement as HTMLElement).querySelector('input');
    return inp ? [...inp.classList] : [];
  };

  it('ol-date-range-picker: ô nhập co theo size, không khoá cứng', () => {
    const mong: Record<string, string> = {
      sm: 'text-xs',
      base: 'text-sm',
      lg: 'text-base',
    };
    for (const [size] of cacCo) {
      const cls = lopO(size);
      // ĐỐI CHỨNG DƯƠNG: phải tìm được ô nhập
      expect(cls.length).toBeGreaterThan(0);
      expect(cls).toContain(mong[size]);
    }
  });

  it('ba size cho ba bộ lớp ô nhập KHÁC nhau', () => {
    const ra = cacCo.map(([size]) =>
      lopO(size)
        .filter((c) => /^(text-|py-|px-|rounded-)/.test(c))
        .sort()
        .join(' '),
    );
    expect(new Set(ra).size).toBe(3);
  });
});
