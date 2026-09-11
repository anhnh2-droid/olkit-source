import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimepickerComponent, type TimepickerState } from './timepicker.component';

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
