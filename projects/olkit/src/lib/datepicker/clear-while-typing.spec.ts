import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OlDatepicker } from './datepicker.component';
import { OlDateRangePicker } from './date-range-picker.component';

/**
 * Nút xoá phải hiện NGAY KHI GÕ, kể cả lúc chữ chưa thành ngày hợp lệ.
 *
 * ## Lỗi
 *
 * Điều kiện cũ dựa vào `value()`, mà `value` chỉ được đặt khi chuỗi phân tích
 * được — `if (parsed)` trong `onInputChange` / `onStartInputChange`. Gõ dở
 * "15/0" thì ô đã có chữ nhưng `value` vẫn rỗng, nên nút xoá KHÔNG hiện, đúng
 * lúc người dùng gõ sai và cần xoá đi gõ lại.
 *
 * Đo /datepicker trước khi sửa: gõ "15/0" nút không hiện (6 → 6), gõ đủ
 * "15/03/2026" mới hiện (6 → 7).
 *
 * Nay `hasContent()` nhìn cả chữ trong ô lẫn `value`.
 *
 * ## Vì sao spec này cần thiết
 *
 * Bốn ô nhập của thư viện có `clearable`, hai trong số đó phân tích chuỗi
 * thành kiểu khác (ngày). Lỗi chỉ lộ khi gõ DỞ — gõ đủ thì nút hiện bình
 * thường, nên một test gõ trọn "15/03/2026" sẽ xanh mà không chứng minh gì.
 */
describe('ol-datepicker — nút xoá hiện khi đang gõ', () => {
  const build = <T>(t: new () => T, props: Record<string, unknown> = {}) => {
    TestBed.configureTestingModule({ imports: [t as never] });
    const f = TestBed.createComponent(t);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  const clearButtons = (f: ComponentFixture<unknown>) =>
    (f.nativeElement as HTMLElement).querySelectorAll('button[aria-label*="Xoá"]').length;

  /** Gõ vào ô thứ `i` đúng như trình duyệt: đặt value rồi bắn `input`. */
  const type = (f: ComponentFixture<unknown>, text: string, i = 0) => {
    const input = (f.nativeElement as HTMLElement).querySelectorAll('input')[i];
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    f.detectChanges();
  };

  it('ô rỗng thì KHÔNG có nút — đối chứng âm', () => {
    const f = build(OlDatepicker, { clearable: true });
    expect(clearButtons(f)).toBe(0);
  });

  /**
   * Ca chính. "15/0" không phân tích được thành ngày, nên `value` vẫn null —
   * điều kiện cũ ra `false` ở đây.
   */
  it('gõ DỞ (chưa thành ngày hợp lệ) vẫn có nút xoá', () => {
    const f = build(OlDatepicker, { clearable: true });

    type(f, '15/0');

    expect(clearButtons(f)).toBe(1);
  });

  it('gõ ĐỦ thì tất nhiên cũng có — đối chứng dương', () => {
    const f = build(OlDatepicker, { clearable: true });

    type(f, '15/03/2026');

    expect(clearButtons(f)).toBe(1);
  });

  it('xoá hết chữ thì nút biến mất trở lại', () => {
    const f = build(OlDatepicker, { clearable: true });

    type(f, '15/0');
    expect(clearButtons(f), 'phải có nút trước đã — đối chứng dương').toBe(1);

    type(f, '');
    expect(clearButtons(f)).toBe(0);
  });

  it('clearable=false thì không nút nào dù đang gõ', () => {
    const f = build(OlDatepicker, { clearable: false });

    type(f, '15/0');

    expect(clearButtons(f)).toBe(0);
  });
});

describe('ol-date-range-picker — nút xoá hiện khi đang gõ', () => {
  const build = (props: Record<string, unknown> = {}) => {
    TestBed.configureTestingModule({ imports: [OlDateRangePicker] });
    const f = TestBed.createComponent(OlDateRangePicker);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  const clearButtons = (f: ComponentFixture<unknown>) =>
    (f.nativeElement as HTMLElement).querySelectorAll('button[aria-label*="Xoá"]').length;

  const type = (f: ComponentFixture<unknown>, text: string, i = 0) => {
    const input = (f.nativeElement as HTMLElement).querySelectorAll('input')[i];
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    f.detectChanges();
  };

  it('ô rỗng thì KHÔNG có nút — đối chứng âm', () => {
    expect(clearButtons(build({ clearable: true }))).toBe(0);
  });

  it('gõ DỞ vào ô ĐẦU vẫn có nút xoá', () => {
    const f = build({ clearable: true });

    type(f, '01/0', 0);

    expect(clearButtons(f)).toBeGreaterThan(0);
  });

  /**
   * Ô thứ hai cũng phải tính: `hasContent()` nhìn cả `endInputValue`, thiếu
   * vế đó thì gõ mỗi ô "đến ngày" là nút không hiện.
   */
  it('gõ DỞ vào ô SAU cũng có nút xoá', () => {
    const f = build({ clearable: true });

    type(f, '05/0', 1);

    expect(clearButtons(f)).toBeGreaterThan(0);
  });
});
