import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectComponent, type SelectState } from './select.component';

/**
 * Spec khoá VIỀN của select theo trục `state` của Figma `ol-select`.
 *
 *   default   border-default-medium  #E5E7EB
 *   error     border-danger          #EC003F
 *   success   border-success         #007A55
 *
 * Ba class này phải LOẠI TRỪ nhau. Trước đây `border-default-medium` nằm
 * trong chuỗi `class` tĩnh còn hai class kia gắn qua `[class.X]`, nên cả hai
 * cùng nằm trên thẻ và trình duyệt chọn theo THỨ TỰ LUẬT trong file CSS chứ
 * không theo thứ tự class — trạng thái `error` mất viền đỏ. Đo trên DOM thật
 * mới lộ; đọc template thì hoàn toàn hợp lý.
 */
describe('SelectComponent — viền loại trừ theo state', () => {
  let fixture: ComponentFixture<SelectComponent>;
  let el: HTMLElement;

  const VIEN = ['border-default-medium', 'border-danger', 'border-success'] as const;

  const o = () => el.querySelector('select') as HTMLSelectElement;

  const vienDangCo = () => {
    const co = [...o().classList];
    return VIEN.filter((v) => co.includes(v));
  };

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SelectComponent] }).compileComponents();
    fixture = TestBed.createComponent(SelectComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const BANG: Record<SelectState, string> = {
    default: 'border-default-medium',
    error: 'border-danger',
    success: 'border-success',
  };

  for (const [trangThai, mong] of Object.entries(BANG) as [SelectState, string][]) {
    it(`state=${trangThai} mang đúng MỘT class viền: ${mong}`, () => {
      dat({ state: trangThai });
      expect({ trangThai, vien: vienDangCo() }).toEqual({ trangThai, vien: [mong] });
    });
  }

  it('disabled luôn về viền mặc định, không mang viền trạng thái', () => {
    for (const trangThai of Object.keys(BANG) as SelectState[]) {
      dat({ state: trangThai, disabled: true });
      expect({ trangThai, vien: vienDangCo() }).toEqual({
        trangThai,
        vien: ['border-default-medium'],
      });
    }
  });

  it('không bao giờ có hai class viền cùng lúc ở mọi tổ hợp', () => {
    for (const trangThai of Object.keys(BANG) as SelectState[]) {
      for (const tat of [false, true]) {
        dat({ state: trangThai, disabled: tat });
        expect({ trangThai, tat, soVien: vienDangCo().length }).toEqual({
          trangThai,
          tat,
          soVien: 1,
        });
      }
    }
  });
});
