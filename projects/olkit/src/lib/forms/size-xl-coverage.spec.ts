import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlSelect } from './select/select.component';
import { OlAutocomplete } from './autocomplete/autocomplete.component';
import { OlIconService } from '@edmicro/olkit-icons/icon.service';
import { FIELD_HEIGHT, FIELD_PADDING_X, FIELD_TEXT } from './shared/field-tokens';

/**
 * Trang docs `/select` và `/autocomplete` chỉ trưng ba cỡ (sm · base · lg) nên
 * phép đo DOM ngày 2026-09-24 KHÔNG chạm tới `xl`. Spec này bù đúng chỗ đó:
 * dựng component ở cả bốn cỡ, không phụ thuộc trang docs có demo hay không.
 */
describe('select + autocomplete — cỡ xl có thật, không chỉ khai trong union', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [OlSelect, OlAutocomplete],
      providers: [OlIconService],
    });
  });

  const SIZES = ['sm', 'base', 'lg', 'xl'] as const;

  const boxOf = <T>(t: Type<T>, size: string, sel: string) => {
    const f = TestBed.createComponent(t);
    f.componentRef.setInput('size', size);
    f.detectChanges();
    return (f.nativeElement as HTMLElement).querySelector(sel)!;
  };

  it('ol-select mang class chiều cao + cỡ chữ đúng bảng ở cả 4 cỡ', () => {
    for (const size of SIZES) {
      const box = boxOf(OlSelect, size, '[class*=min-h-]');
      const minHeight = FIELD_HEIGHT[size].replace(/^h-/, 'min-h-');
      expect({
        size,
        hasHeight: box.classList.contains(minHeight),
        hasTextSize: box.classList.contains(FIELD_TEXT[size]),
      }).toEqual({ size, hasHeight: true, hasTextSize: true });
    }
  });

  it('ol-autocomplete mang class đệm + cỡ chữ đúng bảng ở cả 4 cỡ', () => {
    for (const size of SIZES) {
      const box = boxOf(OlAutocomplete, size, '[class*=min-h-]');
      const inp = boxOf(OlAutocomplete, size, 'input');
      expect({
        size,
        hasPaddingX: box.classList.contains(FIELD_PADDING_X[size]),
        hasTextSize: inp.classList.contains(FIELD_TEXT[size]),
      }).toEqual({ size, hasPaddingX: true, hasTextSize: true });
    }
  });
});
