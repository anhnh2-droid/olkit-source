import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlIconService } from '@edmicro/olkit-icons';
import type { FieldSize } from '@edmicro/olkit/forms-shared';
import { OlAutocomplete } from './autocomplete.component';

/**
 * Nhãn nổi của `ol-autocomplete` chọn nhiều lệch dọc so với đơn chọn — cùng
 * lỗi đã sửa ở `ol-select`.
 *
 * Khung chọn nhiều + nhãn nổi Bordered luôn mang `pt-2.5 pb-1` (đệm tránh
 * nhãn cho CHIP) kể cả khi chưa có chip → placeholder, ô gõ và nhãn nằm yên
 * (đo từ placeholder) thấp 3px ở mọi cỡ. Đệm tránh nhãn chỉ dành cho lúc
 * có chip, và theo cỡ: sm/base `pt-2.5 pb-1`, lg/xl `py-2.5`.
 *
 * jsdom không có layout nên khoá bằng class đệm dọc trên khung.
 */
const SIZES: FieldSize[] = ['sm', 'base', 'lg', 'xl'];
/** `pt-2.5` → 10 (thang Tailwind 4px). */
const spacing = (cls: string) => Number(cls.slice(cls.lastIndexOf('-') + 1)) * 4;

const OPTIONS = [
  { label: 'Toán', value: 'toan' },
  { label: 'Văn', value: 'van' },
];

describe('OlAutocomplete — nhãn nổi chọn nhiều thẳng hàng với đơn chọn', () => {
  let fixture: ComponentFixture<OlAutocomplete>;
  let el: HTMLElement;

  const box = () => el.querySelector('.ol-field-box') as HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  /** Đệm dọc (px) đọc từ class của khung. */
  const padY = () => {
    const cls = [...box().classList];
    const y = cls.find((c) => /^py-/.test(c));
    const t = cls.find((c) => /^pt-/.test(c)) ?? y;
    const b = cls.find((c) => /^pb-/.test(c)) ?? y;
    return { top: t ? spacing(t) : 0, bottom: b ? spacing(b) : 0 };
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlAutocomplete],
      providers: [OlIconService],
    }).compileComponents();
    fixture = TestBed.createComponent(OlAutocomplete);
    el = fixture.nativeElement as HTMLElement;
    setInputs({ options: OPTIONS, label: 'Môn học', floatingLabel: true, multiple: true });
  });

  it('trống: đệm đối xứng `py-1` ở mọi cỡ — placeholder (chỗ đo nhãn) đúng tâm', () => {
    for (const size of SIZES) {
      setInputs({ size });
      expect({ size, ...padY() }).toEqual({ size, top: 4, bottom: 4 });
    }
  });

  it('có chip, sm/base: `pt-2.5 pb-1` — chip tránh nhãn Bordered', () => {
    for (const size of ['sm', 'base'] as const) {
      setInputs({ size, value: ['toan'] });
      expect({ size, ...padY() }).toEqual({ size, top: 10, bottom: 4 });
    }
  });

  it('có chip, lg/xl: `py-2.5` — chip vừa tránh nhãn vừa đúng tâm', () => {
    for (const size of ['lg', 'xl'] as const) {
      setInputs({ size, value: ['toan'] });
      expect({ size, ...padY() }).toEqual({ size, top: 10, bottom: 10 });
    }
  });

  it('có chip, kiểu filled/standard: nhãn ở hàng riêng → đệm đối xứng', () => {
    for (const floatingVariant of ['filled', 'standard'] as const) {
      setInputs({ floatingVariant, value: ['toan'] });
      expect({ floatingVariant, ...padY() }).toEqual({ floatingVariant, top: 4, bottom: 4 });
    }
  });

  it('xoá hết chip: đệm về đối xứng', () => {
    setInputs({ value: ['toan'] });
    expect(padY()).toEqual({ top: 10, bottom: 4 });
    setInputs({ value: [] });
    expect(padY()).toEqual({ top: 4, bottom: 4 });
  });
});
