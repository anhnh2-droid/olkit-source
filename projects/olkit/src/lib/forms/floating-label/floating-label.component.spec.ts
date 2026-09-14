import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  FloatingLabelComponent,
  type FloatingLabelSize,
  type FloatingLabelState,
  type FloatingLabelVariant,
} from './floating-label.component';

/**
 * Spec khoá VIỀN của nhãn nổi theo trục `state`, cho CẢ BA biến thể.
 *
 *   default   border-default   #E5E7EB
 *   error     border-danger    #EC003F
 *   success   border-success   #007A55
 *
 * Mỗi biến thể (`outlined` · `filled` · `standard`) render một thẻ `<input>`
 * riêng, và cả ba từng mang `border-default` trong chuỗi `class` tĩnh — trong
 * đó hai thẻ còn khai TRÙNG tên với chính `[class.border-default]` sẵn có.
 * Ba class viền phải loại trừ nhau ở mọi biến thể.
 */
describe('FloatingLabelComponent — viền loại trừ theo state ở cả 3 biến thể', () => {
  let fixture: ComponentFixture<FloatingLabelComponent>;
  let el: HTMLElement;

  const BORDERS = ['border-default', 'border-danger', 'border-success'] as const;

  const control = () => el.querySelector('input') as HTMLInputElement;

  const currentBorders = () => {
    const found = [...control().classList];
    return BORDERS.filter((v) => found.includes(v));
  };

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FloatingLabelComponent] }).compileComponents();
    fixture = TestBed.createComponent(FloatingLabelComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const EXPECTED: Record<FloatingLabelState, string> = {
    default: 'border-default',
    error: 'border-danger',
    success: 'border-success',
  };

  // `standard` đã xoá khỏi union: Figma #1149:50454 trục `Type` chỉ có
  // Default | With background | Bordered, và template không có nhánh nào cho nó.
  const VARIANTS: FloatingLabelVariant[] = ['outlined', 'filled'];

  for (const variant of VARIANTS) {
    for (const [state, expected] of Object.entries(EXPECTED) as [FloatingLabelState, string][]) {
      it(`variant=${variant} state=${state} mang đúng MỘT class viền: ${expected}`, () => {
        setInputs({ variant: variant, state: state });
        expect({ variant, state, vien: currentBorders() }).toEqual({
          variant,
          state,
          vien: [expected],
        });
      });
    }
  }

  it('disabled thì không mang viền trạng thái ở bất kỳ biến thể nào', () => {
    for (const variant of VARIANTS) {
      for (const state of Object.keys(EXPECTED) as FloatingLabelState[]) {
        setInputs({ variant: variant, state: state, disabled: true });
        const found = currentBorders();
        expect({ variant, state, found }).toEqual({ variant, state, found: [] });
      }
    }
  });
});

/**
 * Trục `Size` của Figma `ol-floating-label` (#1149:50454) là
 * `[sm|base|lg|xl]`; code từng thiếu `xl`. Đo trên Figma: `xl` giống hệt
 * `lg` trừ chiều cao (48 -> 52px, tức h-12 -> h-13) và padding dọc
 * (12 -> 14px) — cùng gap 8, cùng icon 20px, cùng cỡ chữ 16px, cùng bo 12px.
 */
describe('FloatingLabelComponent — trục Size khớp Figma', () => {
  let fixture: ComponentFixture<FloatingLabelComponent>;

  const HEIGHTS: Record<FloatingLabelSize, string> = {
    sm: 'h-9',
    base: 'h-10',
    lg: 'h-12',
    xl: 'h-13',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FloatingLabelComponent] }).compileComponents();
    fixture = TestBed.createComponent(FloatingLabelComponent);
  });

  const control = () =>
    (fixture.nativeElement as HTMLElement).querySelector('input') as HTMLInputElement;

  for (const [size, cao] of Object.entries(HEIGHTS) as [FloatingLabelSize, string][]) {
    it(`size=${size} -> ${cao}`, () => {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      expect(control().classList.contains(cao)).toBe(true);
    });
  }

  it('mỗi size chỉ mang đúng MỘT class chiều cao', () => {
    const all = Object.values(HEIGHTS);
    for (const size of Object.keys(HEIGHTS) as FloatingLabelSize[]) {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      const found = all.filter((c) => control().classList.contains(c));
      expect({ size, soCao: found.length }).toEqual({ size, soCao: 1 });
    }
  });

  it('xl thừa hưởng mọi thứ của lg trừ chiều cao', () => {
    const get = (size: FloatingLabelSize) => {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      return [...control().classList].filter((c) => c !== 'h-12' && c !== 'h-13').sort();
    };
    expect(get('xl')).toEqual(get('lg'));
  });
});
