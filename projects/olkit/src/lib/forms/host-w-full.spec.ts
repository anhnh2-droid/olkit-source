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
