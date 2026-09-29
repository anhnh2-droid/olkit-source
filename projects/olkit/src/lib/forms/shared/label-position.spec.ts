import { provideZonelessChangeDetection, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OlInput } from '../input/input.component';
import { OlTextarea } from '../textarea/textarea.component';
import { OlTagInput } from '../tag-input/tag-input.component';
import { OlSelect } from '../select/select.component';
import { OlAutocomplete } from '../autocomplete/autocomplete.component';
import { OlTimepicker } from '../timepicker/timepicker.component';
import { OlDatepicker } from '../../datepicker/datepicker.component';
import { OlDateRangePicker } from '../../datepicker/date-range-picker.component';
import { FIELD_LABEL_BESIDE, fieldLabelLayout } from './field-tokens';

/**
 * `labelPosition="left"` + `labelWidth` — cùng một hành vi ở tám host:
 *   - khung ngoài thành lưới 2 cột, cột nhãn rộng theo `--ol-label-w`;
 *   - nhãn bỏ lề dưới, cao bằng ô (`min-h-*`) để chữ căn giữa dọc với ô;
 *   - `top` (mặc định) và nhãn nổi → không lưới (đối chứng).
 */
const HOSTS: [string, Type<unknown>][] = [
  ['input', OlInput],
  ['textarea', OlTextarea],
  ['tag-input', OlTagInput],
  ['select', OlSelect],
  ['autocomplete', OlAutocomplete],
  ['timepicker', OlTimepicker],
  ['datepicker', OlDatepicker],
  ['date-range', OlDateRangePicker],
];

const mount = (type: Type<unknown>, inputs: Record<string, unknown>) => {
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  const f = TestBed.createComponent(type);
  f.componentRef.setInput('label', 'Họ và tên');
  for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
  f.detectChanges();
  return f.nativeElement as HTMLElement;
};
/** Khung mang lưới = phần tử cha trực tiếp của `ol-field-label`. */
const layoutOf = (el: HTMLElement) =>
  el.querySelector('ol-field-label')?.parentElement as HTMLElement | undefined;
const labelRow = (el: HTMLElement) => el.querySelector('ol-field-label > div') as HTMLElement;

describe('fieldLabelLayout', () => {
  it('left → lưới; top → rỗng; nhãn nổi thắng', () => {
    expect(fieldLabelLayout('left', false)).toBe(FIELD_LABEL_BESIDE);
    expect(fieldLabelLayout('top', false)).toBe('');
    expect(fieldLabelLayout('left', true)).toBe('');
  });
});

describe.each(HOSTS)('%s — labelPosition', (_name, type) => {
  it('mặc định (top): không lưới, hàng nhãn không ép cao bằng ô', () => {
    const el = mount(type, {});
    expect(layoutOf(el)!.classList).not.toContain('grid');
    expect(labelRow(el).classList).not.toContain('min-h-10');
  });

  it('left: khung lưới 2 cột, độ rộng cột theo labelWidth', () => {
    const el = mount(type, { labelPosition: 'left', labelWidth: '160px' });
    const layout = layoutOf(el)!;
    expect(layout.classList).toContain('grid');
    expect(layout.classList).toContain('grid-cols-[var(--ol-label-w,8rem)_minmax(0,1fr)]');
    // Biến đặt trên khung này hoặc một khung tổ tiên trong host (date-range 2 ô).
    const holder = layout.closest('[style*="--ol-label-w"]') as HTMLElement;
    expect(holder.style.getPropertyValue('--ol-label-w')).toBe('160px');
  });

  it('left: nhãn không lề dưới, cao bằng ô cỡ base', () => {
    const el = mount(type, { labelPosition: 'left' });
    expect(labelRow(el).classList).not.toContain('mb-1.5');
    expect(labelRow(el).classList).toContain('min-h-10');
  });

  it('left + nhãn nổi: nhãn nổi thắng, không lưới', () => {
    const el = mount(type, { labelPosition: 'left', floatingLabel: true });
    expect(el.querySelector('ol-field-label')).toBeNull();
    expect(el.querySelector('[class*="grid-cols-[var(--ol-label-w"]')).toBeNull();
  });
});
