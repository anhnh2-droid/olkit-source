import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FIELD_PADDING_X, FIELD_TEXT } from '@edmicro/olkit/forms-shared';
import { OlTimepicker, type TimepickerSize, type TimepickerState } from './timepicker.component';

/**
 * Spec khoá VIỀN của timepicker theo trục `state` và trạng thái mở.
 *
 *   default (đóng)  border-default          #E5E7EB
 *   error           border-danger-subtle    #FFCCD3
 *   success         border-success-subtle   #A4F4CF
 *   đang mở         border-brand            #2B4182
 *
 * Bốn class phải LOẠI TRỪ nhau — `border-default` từng nằm trong chuỗi `class`
 * tĩnh nên chồng lên ba class kia; trình duyệt chọn theo thứ tự luật CSS chứ
 * không theo thứ tự class trên thẻ.
 */
describe('OlTimepicker — viền loại trừ theo state và trạng thái mở', () => {
  let fixture: ComponentFixture<OlTimepicker>;
  let el: HTMLElement;

  const BORDERS = [
    'border-default-medium',
    'border-brand',
    'border-danger-subtle',
    'border-success-subtle',
  ] as const;

  /** Thẻ combobox mang viền. */
  const box = () => el.querySelector('[role=combobox]') as HTMLElement;

  const currentBorders = () => {
    const found = [...box().classList];
    return BORDERS.filter((v) => found.includes(v));
  };

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlTimepicker] }).compileComponents();
    fixture = TestBed.createComponent(OlTimepicker);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const EXPECTED: Record<TimepickerState, string> = {
    default: 'border-default-medium',
    error: 'border-danger-subtle',
    success: 'border-success-subtle',
  };

  for (const [state, expected] of Object.entries(EXPECTED) as [TimepickerState, string][]) {
    it(`state=${state} (đóng) mang đúng MỘT class viền: ${expected}`, () => {
      setInputs({ state: state });
      expect({ state, borders: currentBorders() }).toEqual({ state, borders: [expected] });
    });
  }

  it('đang mở thì viền brand, không còn viền mặc định', () => {
    fixture.componentInstance.isOpen.set(true);
    fixture.detectChanges();

    const found = currentBorders();
    expect(found).toContain('border-brand');
    expect(found).not.toContain('border-default');
  });

  it('không bao giờ có hai class viền cùng lúc ở mọi tổ hợp', () => {
    for (const state of Object.keys(EXPECTED) as TimepickerState[]) {
      for (const open of [false, true]) {
        setInputs({ state: state });
        fixture.componentInstance.isOpen.set(open);
        fixture.detectChanges();

        expect({ state, open, borderCount: currentBorders().length }).toEqual({
          state,
          open,
          borderCount: 1,
        });
      }
    }
  });
});

/**
 * Trục `Size` của Figma `ol-timepicker` (#1149:52243) là `[sm|base|lg|xl]`;
 * code từng thiếu `xl`. Đo Figma: cao 36/40/48/52px và **bo góc 12px ở CẢ
 * BỐN size** — code trước đây dùng rounded-lg (16px) cho sm/base và
 * rounded-xl (24px) cho lg, đúng con lỗi đã sửa ở `ol-input`.
 */
describe('OlTimepicker — trục Size khớp Figma', () => {
  let fixture: ComponentFixture<OlTimepicker>;

  const HEIGHTS: Record<TimepickerSize, string> = {
    sm: 'h-9',
    base: 'h-10',
    lg: 'h-12',
    xl: 'h-13',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlTimepicker] }).compileComponents();
    fixture = TestBed.createComponent(OlTimepicker);
  });

  const trigger = () =>
    (fixture.nativeElement as HTMLElement).querySelector(
      'div.relative.flex.items-center.justify-between',
    ) as HTMLElement;

  const setInputs = (size: TimepickerSize) => {
    fixture.componentRef.setInput('size', size);
    fixture.detectChanges();
  };

  for (const [size, height] of Object.entries(HEIGHTS) as [TimepickerSize, string][]) {
    it(`size=${size} -> ${height}`, () => {
      setInputs(size);
      expect(trigger().classList.contains(height)).toBe(true);
    });
  }

  it('mỗi size chỉ mang đúng MỘT class chiều cao', () => {
    const all = Object.values(HEIGHTS);
    for (const size of Object.keys(HEIGHTS) as TimepickerSize[]) {
      setInputs(size);
      const found = all.filter((c) => trigger().classList.contains(c));
      expect({ size, heightCount: found.length }).toEqual({ size, heightCount: 1 });
    }
  });

  it('bo góc 12px (rounded-md) ở cả bốn size, không còn lg/xl', () => {
    for (const size of Object.keys(HEIGHTS) as TimepickerSize[]) {
      setInputs(size);
      const c = trigger().classList;
      expect({ size, md: c.contains('rounded-md') }).toEqual({ size, md: true });
      expect({
        size,
        extraRadii: ['rounded-lg', 'rounded-xl', 'rounded-2xl'].filter((x) => c.contains(x)),
      }).toEqual({ size, extraRadii: [] });
    }
  });

  /**
   * Bất biến so sánh toàn phần: khẳng định rời rạc ("xl có h-13") bỏ lọt các
   * class mà `xl` quên thừa hưởng — đúng kiểu lỗi đã bắt được ở floating-label,
   * nơi `xl` mất `text-base` vì một lookahead regex chặn nhầm.
   *
   * Loại trừ CHIỀU CAO và ĐỆM NGANG: cả hai là thứ `xl` được phép khác `lg`
   * theo bảng chuẩn họ form (`FIELD_HEIGHT` 48/52px, `FIELD_PADDING_X`
   * 14/16px). Mọi class còn lại — cỡ chữ, bo góc, viền — phải y hệt.
   */
  it('xl thừa hưởng mọi thứ của lg trừ chiều cao và đệm ngang', () => {
    const sizeSpecific = new Set(['h-12', 'h-13', FIELD_PADDING_X['lg'], FIELD_PADDING_X['xl']]);
    const get = (size: TimepickerSize) => {
      setInputs(size);
      return [...trigger().classList].filter((c) => !sizeSpecific.has(c)).sort();
    };
    expect(get('xl')).toEqual(get('lg'));
  });

  /**
   * Đệm ngang và cỡ chữ lấy từ BẢNG CHUẨN, không ghim cứng trong template.
   *
   * Trước 2026-09-24 template ghim `px-3.5` cho mọi cỡ và không đặt cỡ chữ nào
   * — đo trên /datepicker mục 8, ô timepicker hiện chữ 16px trong khi ba ô
   * cùng hàng (`ol-input`, `ol-select`, `ol-datepicker`) hiện 14px ở sm/base.
   */
  it('đệm ngang và cỡ chữ lấy từ bảng chuẩn họ form', () => {
    for (const size of Object.keys(HEIGHTS) as TimepickerSize[]) {
      setInputs(size);
      const c = trigger().classList;
      expect({
        size,
        hasPaddingX: c.contains(FIELD_PADDING_X[size]),
        hasTextSize: c.contains(FIELD_TEXT[size]),
      }).toEqual({ size, hasPaddingX: true, hasTextSize: true });
    }
  });
});

/**
 * `addonIcon` là input KHAI RA MÀ TEMPLATE KHÔNG ĐỌC — icon bị khoá cứng
 * `clock-circle` ở ba chỗ. `addonText` ngay cạnh nó thì render bình thường,
 * nên đây là bỏ sót chứ không phải quyết định thiết kế.
 */
describe('OlTimepicker — addonIcon đổi được icon', () => {
  /**
   * Icon đặt qua `[name]` binding nên `getAttribute('name')` trả `null` —
   * phải đọc qua instance của component con. Lượt đo đầu dùng attribute và
   * trả `[null, 'chevron-down']`, trông y như "component không render icon".
   */
  const iconNamesOf = (f: ComponentFixture<OlTimepicker>) =>
    f.debugElement
      .queryAll(By.css('ol-icon'))
      .map((d) => (d.componentInstance as { name: () => string }).name());

  const build = (inputs: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlTimepicker);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  it('không đặt thì giữ icon mặc định clock-circle', () => {
    expect(iconNamesOf(build({}))).toContain('clock-circle');
  });

  it('đặt addonIcon thì đổi thật, và KHÔNG còn icon mặc định', () => {
    const iconNames = iconNamesOf(build({ addonIcon: 'calendar' }));
    // ĐỐI CHỨNG DƯƠNG: phải render ra ít nhất một icon
    expect(iconNames.length).toBeGreaterThan(0);
    expect(iconNames).toContain('calendar');
    expect(iconNames).not.toContain('clock-circle');
  });

  it('addonText vẫn thắng addonIcon ở ô addon — chữ thay cho icon', () => {
    const f = build({ addonType: 'left', addonText: 'GMT', addonIcon: 'calendar' });
    expect((f.nativeElement as HTMLElement).textContent).toContain('GMT');
  });
});
