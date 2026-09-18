import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlAutocomplete } from './autocomplete/autocomplete.component';
import { OlFileInput } from './file-input/file-input.component';
import { OlInput } from './input/input.component';
import { OlSelect } from './select/select.component';
import { OlTextarea } from './textarea/textarea.component';
import { OlTimepicker } from './timepicker/timepicker.component';

/**
 * **Một quy ước cho cả họ form**: host phải `block w-full`.
 *
 * Không khai `host` thì thẻ tuỳ biến mặc định là `display: inline` và bề rộng
 * chạy theo NỘI DUNG. `ol-autocomplete` lộ ra trước vì nó chèn thêm nút xoá /
 * spinner vào cụm icon phải: đo `/autocomplete`, gõ chữ vào ô thì host phình
 * **240 → 268px (+28)** trong khi `<input>` bên trong không đổi.
 *
 * Đo `/forms` cùng lượt: `ol-select`, `ol-file-input`, `ol-textarea` đều
 * `display: inline`. Tức 11 component form KHÔNG cái nào khai `host` — sửa
 * từng cái là vá lẻ, phải chốt một quy ước.
 *
 * `ol-carousel` cùng bệnh, đã sửa ở BUG-007 mục 2 (host co còn 58px trong cha
 * 818px).
 */
describe('họ form — host luôn block w-full', () => {
  const HO = [
    ['ol-input', OlInput],
    ['ol-select', OlSelect],
    ['ol-textarea', OlTextarea],
    ['ol-autocomplete', OlAutocomplete],
    ['ol-file-input', OlFileInput],
    ['ol-timepicker', OlTimepicker],
  ] as const;

  it.each(HO)('%s: host mang class block và w-full', (_ten, Comp) => {
    const f = TestBed.createComponent(Comp as never);
    f.detectChanges();
    const cls = [...(f.nativeElement as HTMLElement).classList];
    // ĐỐI CHỨNG DƯƠNG: host phải có class, rỗng nghĩa là chưa khai host
    expect(cls.length).toBeGreaterThan(0);
    expect(cls).toContain('block');
    expect(cls).toContain('w-full');
  });
});

describe('Họ form — thang cỡ đồng bộ Figma, `md` là bí danh của `base`', () => {
  /**
   * Figma dùng `sm | base | lg | xl` cho `ol-input`, `ol-tag-input`,
   * `ol-otp-input`. Code thì chia đôi: 5 component theo Figma, 6 component
   * dùng `sm | md | lg` — cùng khái niệm, hai thang khác nhau, người dùng
   * phải nhớ component nào ăn `md`, component nào ăn `base`.
   *
   * Nay cả 6 nhận `base` làm giá trị chuẩn và quy `md` về `base` qua
   * `resolvedSize()`. Bí danh giữ để mã cũ chạy tiếp, sẽ bỏ ở bản sau.
   *
   * Xem BUG-011.
   */
  const CAC_LOAI = [
    ['ol-select', OlSelect],
    ['ol-file-input', OlFileInput],
    ['ol-autocomplete', OlAutocomplete],
  ] as const;

  /**
   * Bỏ MỌI thuộc tính mang id tự sinh trước khi so — `id`, `for`, và họ
   * `aria-*` trỏ tới id. `ol-select-3` / `ol-select-4` tăng dần mỗi
   * lần `createComponent`, nên so nguyên `innerHTML` là luôn khác dù class
   * giống hệt — đúng bẫy đã mắc ở lượt đầu viết spec này.
   */
  const lopVoi = (loai: never, size: string) => {
    const f = TestBed.createComponent(loai);
    f.componentRef.setInput('size', size);
    f.detectChanges();
    return (f.nativeElement as HTMLElement).innerHTML.replace(
      /(id|for|aria-labelledby|aria-describedby|aria-controls)="[^"]*"/g,
      '$1="x"',
    );
  };

  it('ĐỐI CHỨNG DƯƠNG: đổi cỡ THẬT SỰ làm đổi DOM', () => {
    // Thiếu mục này thì một cài đặt bỏ qua `size` hoàn toàn cũng làm mục dưới
    // xanh — vì `sm` và `base` khi đó cũng "giống nhau".
    for (const [ten, loai] of CAC_LOAI) {
      expect(lopVoi(loai as never, 'sm'), ten).not.toBe(lopVoi(loai as never, 'lg'));
    }
  });

  it('`md` cho ra DOM y hệt `base` ở cả ba component', () => {
    for (const [ten, loai] of CAC_LOAI) {
      expect(lopVoi(loai as never, 'md'), ten).toBe(lopVoi(loai as never, 'base'));
    }
  });
});
