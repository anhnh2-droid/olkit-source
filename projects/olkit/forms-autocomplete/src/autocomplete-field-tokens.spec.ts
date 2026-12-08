import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlAutocomplete } from './autocomplete.component';
import { FIELD_PADDING_X, FIELD_TEXT } from '@edmicro/olkit/forms-shared';
import { OlIconService } from '@edmicro/olkit-icons';

/**
 * Đệm ngang và cỡ chữ lấy từ BẢNG CHUẨN họ form, không bind lẻ từng cỡ.
 *
 * Ba lỗi đã đo trên /autocomplete ngày 2026-09-24, cùng một gốc là bind lẻ:
 *   sm    `[class.px-2.5]` — Angular CẮT tên class ở dấu chấm nên render
 *         `px-2` = 8px thay vì 10px. Build xanh, DOM sai.
 *   base  dùng chung `px-3.5` với `lg` = 14px; bảng chuẩn quy định 12px.
 *   xl    `[class.text-base]` chỉ khai cho `lg`, `xl` không có nhánh nào nên
 *         rơi về 16px MẶC ĐỊNH — trùng giá trị đúng một cách tình cờ.
 */
describe('OlAutocomplete — đệm ngang và cỡ chữ theo bảng chuẩn', () => {
  const SIZES = ['sm', 'base', 'lg', 'xl'] as const;

  // Cấu hình MỘT lần cho cả describe: `configureTestingModule` gọi lần thứ hai
  // sau khi module đã dựng thì ném "Cannot configure the test module".
  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [OlAutocomplete], providers: [OlIconService] });
  });

  const build = (size: string) => {
    const f = TestBed.createComponent(OlAutocomplete);
    f.componentRef.setInput('size', size);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('ô bao ngoài mang đúng class đệm của từng cỡ', () => {
    for (const size of SIZES) {
      const box = build(size).querySelector('[class*=min-h-]')!;
      expect({ size, has: box.classList.contains(FIELD_PADDING_X[size]) }).toEqual({
        size,
        has: true,
      });
    }
  });

  it('ô nhập mang đúng class cỡ chữ của từng cỡ', () => {
    for (const size of SIZES) {
      const inp = build(size).querySelector('input')!;
      expect({ size, has: inp.classList.contains(FIELD_TEXT[size]) }).toEqual({ size, has: true });
    }
  });

  /**
   * Chốt riêng cái bẫy dấu chấm: `px-2.5` KHÔNG được xuất hiện nguyên vẹn
   * trong classList, và `px-2` (mảnh vỡ của nó) cũng không.
   */
  it('không để lại mảnh vỡ px-2 của [class.px-2.5] cũ', () => {
    const box = build('sm').querySelector('[class*=min-h-]')!;
    expect([...box.classList].filter((c) => c === 'px-2')).toEqual([]);
  });
});
