import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TimepickerComponent,
  type TimepickerSize,
  type TimepickerState,
} from './timepicker.component';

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
describe('TimepickerComponent — viền loại trừ theo state và trạng thái mở', () => {
  let fixture: ComponentFixture<TimepickerComponent>;
  let el: HTMLElement;

  const VIEN = [
    'border-default',
    'border-brand',
    'border-danger-subtle',
    'border-success-subtle',
  ] as const;

  /** Thẻ combobox mang viền. */
  const khung = () => el.querySelector('[role=combobox]') as HTMLElement;

  const vienDangCo = () => {
    const co = [...khung().classList];
    return VIEN.filter((v) => co.includes(v));
  };

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TimepickerComponent] }).compileComponents();
    fixture = TestBed.createComponent(TimepickerComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const BANG: Record<TimepickerState, string> = {
    default: 'border-default',
    error: 'border-danger-subtle',
    success: 'border-success-subtle',
  };

  for (const [trangThai, mong] of Object.entries(BANG) as [TimepickerState, string][]) {
    it(`state=${trangThai} (đóng) mang đúng MỘT class viền: ${mong}`, () => {
      dat({ state: trangThai });
      expect({ trangThai, vien: vienDangCo() }).toEqual({ trangThai, vien: [mong] });
    });
  }

  it('đang mở thì viền brand, không còn viền mặc định', () => {
    fixture.componentInstance.isOpen.set(true);
    fixture.detectChanges();

    const co = vienDangCo();
    expect(co).toContain('border-brand');
    expect(co).not.toContain('border-default');
  });

  it('không bao giờ có hai class viền cùng lúc ở mọi tổ hợp', () => {
    for (const trangThai of Object.keys(BANG) as TimepickerState[]) {
      for (const mo of [false, true]) {
        dat({ state: trangThai });
        fixture.componentInstance.isOpen.set(mo);
        fixture.detectChanges();

        expect({ trangThai, mo, soVien: vienDangCo().length }).toEqual({
          trangThai,
          mo,
          soVien: 1,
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
describe('TimepickerComponent — trục Size khớp Figma', () => {
  let fixture: ComponentFixture<TimepickerComponent>;

  const CAO: Record<TimepickerSize, string> = {
    sm: 'h-9',
    base: 'h-10',
    lg: 'h-12',
    xl: 'h-13',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TimepickerComponent] }).compileComponents();
    fixture = TestBed.createComponent(TimepickerComponent);
  });

  const oKichHoat = () =>
    (fixture.nativeElement as HTMLElement).querySelector(
      'div.relative.flex.items-center.justify-between',
    ) as HTMLElement;

  const dat = (size: TimepickerSize) => {
    fixture.componentRef.setInput('size', size);
    fixture.detectChanges();
  };

  for (const [size, cao] of Object.entries(CAO) as [TimepickerSize, string][]) {
    it(`size=${size} -> ${cao}`, () => {
      dat(size);
      expect(oKichHoat().classList.contains(cao)).toBe(true);
    });
  }

  it('mỗi size chỉ mang đúng MỘT class chiều cao', () => {
    const tatCa = Object.values(CAO);
    for (const size of Object.keys(CAO) as TimepickerSize[]) {
      dat(size);
      const co = tatCa.filter((c) => oKichHoat().classList.contains(c));
      expect({ size, soCao: co.length }).toEqual({ size, soCao: 1 });
    }
  });

  it('bo góc 12px (rounded-md) ở cả bốn size, không còn lg/xl', () => {
    for (const size of Object.keys(CAO) as TimepickerSize[]) {
      dat(size);
      const c = oKichHoat().classList;
      expect({ size, md: c.contains('rounded-md') }).toEqual({ size, md: true });
      expect({
        size,
        thua: ['rounded-lg', 'rounded-xl'].filter((x) => c.contains(x)),
      }).toEqual({ size, thua: [] });
    }
  });

  /**
   * Bất biến so sánh toàn phần: khẳng định rời rạc ("xl có h-13") bỏ lọt các
   * class mà `xl` quên thừa hưởng — đúng kiểu lỗi đã bắt được ở floating-label,
   * nơi `xl` mất `text-base` vì một lookahead regex chặn nhầm.
   */
  it('xl thừa hưởng mọi thứ của lg trừ chiều cao', () => {
    const lay = (size: TimepickerSize) => {
      dat(size);
      return [...oKichHoat().classList].filter((c) => c !== 'h-12' && c !== 'h-13').sort();
    };
    expect(lay('xl')).toEqual(lay('lg'));
  });
});
