import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { type FieldSize } from '@edmicro/olkit/forms-shared';
import { OlCascadeSelect, type CascadeOption } from './cascade-select.component';

/**
 * Đa chọn + nhãn nổi Bordered: trigger con từng luôn mang `pt-2.5 pb-1` (đệm
 * tránh nhãn cho CHIP) kể cả khi chưa có chip → placeholder và nhãn nằm yên
 * (đo từ placeholder) thấp 3px ở mọi cỡ. Cùng lỗi đã sửa ở `ol-select`.
 *
 * jsdom không có layout nên khoá bằng class đệm dọc của trigger con.
 */
const GRADES: CascadeOption[] = [{ label: 'Khối 10', value: 10 }];
const CLASSES: CascadeOption[] = [
  { label: '10A1', value: 101, grade: 10 },
  { label: '10A2', value: 102, grade: 10 },
];

/** `pt-2.5` → 10 (thang Tailwind 4px). */
const spacing = (cls: string) => Number(cls.slice(cls.lastIndexOf('-') + 1)) * 4;

describe('OlCascadeSelect — nhãn nổi đa chọn thẳng hàng với đơn chọn', () => {
  let fixture: ComponentFixture<OlCascadeSelect>;
  let el: HTMLElement;

  const childTrigger = () => el.querySelectorAll('[role=combobox]')[1] as HTMLElement;
  const chips = () => childTrigger().querySelectorAll('span.h-6');

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  /** Đệm dọc (px) đọc từ class của trigger con. */
  const padY = () => {
    const cls = [...childTrigger().classList];
    const y = cls.find((c) => /^py-/.test(c));
    const t = cls.find((c) => /^pt-/.test(c)) ?? y;
    const b = cls.find((c) => /^pb-/.test(c)) ?? y;
    return { top: t ? spacing(t) : 0, bottom: b ? spacing(b) : 0 };
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlCascadeSelect] }).compileComponents();
    fixture = TestBed.createComponent(OlCascadeSelect);
    el = fixture.nativeElement as HTMLElement;
    setInputs({
      label: 'Lớp',
      parentKey: 'grade',
      parentOptions: GRADES,
      options: CLASSES,
      parentValue: 10,
      floatingLabel: true,
      multiple: true,
    });
  });

  /** Có chip: sm/base đẩy chip xuống (`pt-2.5 pb-1`), lg/xl đủ chỗ căn giữa (`py-2.5`). */
  const CLEARANCE: Record<FieldSize, { top: number; bottom: number }> = {
    sm: { top: 10, bottom: 4 },
    base: { top: 10, bottom: 4 },
    lg: { top: 10, bottom: 10 },
    xl: { top: 10, bottom: 10 },
  };

  for (const size of ['sm', 'base', 'lg', 'xl'] as const) {
    it(`cỡ ${size}: chưa có giá trị con → đệm đối xứng py-1; có chip → khoảng tránh nhãn theo cỡ`, () => {
      setInputs({ size, value: [] });
      expect(chips().length).toBe(0);
      expect(padY()).toEqual({ top: 4, bottom: 4 });

      setInputs({ value: [101, 102] });
      expect(chips().length).toBe(2);
      expect(padY()).toEqual(CLEARANCE[size]);
    });
  }

  it('có cha nhưng chưa có con (nhãn đã nổi) — đệm vẫn đối xứng vì chưa có chip', () => {
    setInputs({ value: null });
    expect(padY()).toEqual({ top: 4, bottom: 4 });
  });

  it('có chip, kiểu filled/standard: nhãn nằm hàng riêng → đệm đối xứng', () => {
    for (const floatingVariant of ['filled', 'standard'] as const) {
      setInputs({ floatingVariant, value: [101] });
      expect({ floatingVariant, ...padY() }).toEqual({ floatingVariant, top: 4, bottom: 4 });
    }
  });

  it('gỡ hết chip: đệm về đối xứng', () => {
    setInputs({ value: [101] });
    expect(padY()).toEqual({ top: 10, bottom: 4 });
    setInputs({ value: [] });
    expect(padY()).toEqual({ top: 4, bottom: 4 });
  });
});
