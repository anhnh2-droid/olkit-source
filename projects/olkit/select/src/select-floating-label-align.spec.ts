import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { FIELD_MIN_HEIGHT, type FieldSize } from '@edmicro/olkit/forms-shared';
import { OlSelect } from './select.component';

/**
 * Nhãn nổi của `ol-select` chọn nhiều lệch dọc so với đơn chọn.
 *
 * Nguyên nhân: khung chọn nhiều + nhãn nổi Bordered luôn mang `pt-2.5 pb-1`
 * (đệm tránh nhãn cho CHIP) — kể cả khi chưa có chip. Đệm lệch 6px đẩy cả
 * placeholder xuống 3px, mà `OlFieldFrame` đo vị trí nhãn nằm yên từ chính
 * placeholder (`[data-ol-field-text]`) → nhãn nằm yên thấp 3px ở mọi cỡ.
 * Có chip thì lg/xl cũng thấp 3px dù chip căn giữa đã đủ tránh nhãn.
 *
 * jsdom không có layout nên khoá bằng class: đọc đệm dọc trên khung rồi tính
 * lại hình học (viền 1px, chip 24px, dòng chữ 20px, nhãn nổi lấn 10px).
 */
const SIZES: FieldSize[] = ['sm', 'base', 'lg', 'xl'];
const BORDER = 1;
const CHIP = 24;
const LINE = 20;
/** Nhãn Bordered `top: -10px`, cao 20px → đáy nhãn cách mép trên khung 10px. */
const LABEL_BOTTOM = 10;

/** `min-h-10` → 40, `pt-2.5` → 10 (thang Tailwind 4px). */
const spacing = (cls: string) => Number(cls.slice(cls.lastIndexOf('-') + 1)) * 4;

const OPTIONS = [
  { label: 'Toán', value: 'toan' },
  { label: 'Văn', value: 'van' },
];

describe('OlSelect — nhãn nổi chọn nhiều thẳng hàng với đơn chọn', () => {
  let fixture: ComponentFixture<OlSelect>;
  let el: HTMLElement;

  const box = () => el.querySelector('[role=combobox]') as HTMLElement;
  const shell = () => el.querySelector('ol-field-frame > div') as HTMLElement;
  const chips = () => box().querySelectorAll(':scope > span.h-6');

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

  /** Hình học một dòng — khung `min-h` co giãn, nội dung `content-center`. */
  const row = (size: FieldSize, itemH: number) => {
    const { top, bottom } = padY();
    const minH = spacing(FIELD_MIN_HEIGHT[size]);
    const height = Math.max(minH, 2 * BORDER + top + itemH + bottom);
    const itemTop = BORDER + top + (height - 2 * BORDER - top - bottom - itemH) / 2;
    return { height, itemTop, itemMid: itemTop + itemH / 2, firstRowTop: BORDER + top };
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlSelect] }).compileComponents();
    fixture = TestBed.createComponent(OlSelect);
    el = fixture.nativeElement as HTMLElement;
    setInputs({ options: OPTIONS, label: 'Môn học', floatingLabel: true });
  });

  for (const size of SIZES) {
    describe(`cỡ ${size}`, () => {
      it('đơn chọn (chuẩn so sánh): không đệm dọc, chữ đúng tâm khung', () => {
        setInputs({ size });
        expect(padY()).toEqual({ top: 0, bottom: 0 });
        expect(box().classList).toContain('items-center');
        expect(row(size, LINE).itemMid).toBe(spacing(FIELD_MIN_HEIGHT[size]) / 2);
      });

      it('chọn nhiều, trống, nhãn nằm yên: đệm đối xứng — placeholder (chỗ đo nhãn) đúng tâm như đơn chọn', () => {
        setInputs({ size, multiple: true });
        expect(shell().hasAttribute('data-floated')).toBe(false);
        expect(box().querySelector(':scope > [data-ol-field-text]')).not.toBeNull();
        expect(box().classList).toContain('items-center');
        expect(box().classList).toContain('content-center');
        expect(padY()).toEqual({ top: 4, bottom: 4 });
        expect(row(size, LINE).itemMid).toBe(spacing(FIELD_MIN_HEIGHT[size]) / 2);
      });

      it('chọn nhiều, trống, đang focus: nhãn nổi, đệm vẫn đối xứng', () => {
        setInputs({ size, multiple: true });
        box().dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        fixture.detectChanges();
        expect(shell().hasAttribute('data-floated')).toBe(true);
        expect(padY()).toEqual({ top: 4, bottom: 4 });
      });

      it('chọn nhiều, có chip: chip tránh nhãn nổi Bordered, cả khi xuống dòng', () => {
        setInputs({ size, multiple: true, value: ['toan', 'van'] });
        expect(shell().hasAttribute('data-floated')).toBe(true);
        expect(chips().length).toBe(2);
        expect(row(size, CHIP).itemTop).toBeGreaterThanOrEqual(LABEL_BOTTOM);
        expect(row(size, CHIP).firstRowTop).toBeGreaterThanOrEqual(LABEL_BOTTOM);
      });
    });
  }

  it('có chip, lg/xl: chip đúng tâm và khung giữ chiều cao như đơn chọn', () => {
    for (const size of ['lg', 'xl'] as const) {
      setInputs({ size, multiple: true, value: ['toan'] });
      const minH = spacing(FIELD_MIN_HEIGHT[size]);
      expect({ size, ...padY() }).toEqual({ size, top: 10, bottom: 10 });
      expect({ size, height: row(size, CHIP).height }).toEqual({ size, height: minH });
      expect({ size, mid: row(size, CHIP).itemMid }).toEqual({ size, mid: minH / 2 });
    }
  });

  /**
   * sm/base: chip 24px căn giữa khung 36/40px chỉ cách mép trên 6/8px — đè
   * nhãn. Không có cách nào vừa căn giữa vừa tránh nhãn, nên chip lệch xuống;
   * base vẫn giữ 40px, sm buộc giãn 40px. Khoá lại để đổi là phải chủ ý.
   */
  it('có chip, sm/base: chip căn giữa sẽ đè nhãn → đẩy xuống, base giữ 40px', () => {
    for (const size of ['sm', 'base'] as const) {
      const minH = spacing(FIELD_MIN_HEIGHT[size]);
      expect((minH - CHIP) / 2).toBeLessThan(LABEL_BOTTOM);
      setInputs({ size, multiple: true, value: ['toan'] });
      expect({ size, ...padY() }).toEqual({ size, top: 10, bottom: 4 });
      expect({ size, height: row(size, CHIP).height }).toEqual({ size, height: 40 });
    }
  });

  it('có chip, kiểu filled/standard: nhãn nổi ở hàng riêng phía trên → đệm đối xứng', () => {
    for (const floatingVariant of ['filled', 'standard'] as const) {
      for (const size of SIZES) {
        setInputs({ size, multiple: true, floatingVariant, value: ['toan'] });
        expect({ floatingVariant, size, ...padY() }).toEqual({
          floatingVariant,
          size,
          top: 4,
          bottom: 4,
        });
      }
    }
  });

  it('xoá hết chip: đệm về đối xứng, nhãn nằm yên đúng tâm trở lại', () => {
    setInputs({ multiple: true, value: ['toan'] });
    expect(padY()).toEqual({ top: 10, bottom: 4 });
    setInputs({ value: [] });
    expect(shell().hasAttribute('data-floated')).toBe(false);
    expect(padY()).toEqual({ top: 4, bottom: 4 });
  });
});
