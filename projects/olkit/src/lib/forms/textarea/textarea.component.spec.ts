import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TextareaComponent, type TextareaState } from './textarea.component';

/**
 * Spec khoá VIỀN của textarea theo trục `state`.
 *
 *   default   border-default-medium  #E5E7EB
 *   error     border-danger          #EC003F
 *   success   border-success         #007A55
 *
 * Ba class phải LOẠI TRỪ nhau — xem chú thích cùng loại ở
 * `select.component.spec.ts`: class màu trong chuỗi `class` tĩnh và class gắn
 * qua `[class.X]` cùng tồn tại trên thẻ, thắng thua theo thứ tự luật CSS.
 */
describe('TextareaComponent — viền loại trừ theo state', () => {
  let fixture: ComponentFixture<TextareaComponent>;
  let el: HTMLElement;

  const VIEN = ['border-default-medium', 'border-danger', 'border-success'] as const;

  const o = () => el.querySelector('textarea') as HTMLTextAreaElement;

  const vienDangCo = () => {
    const co = [...o().classList];
    return VIEN.filter((v) => co.includes(v));
  };

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TextareaComponent] }).compileComponents();
    fixture = TestBed.createComponent(TextareaComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const BANG: Record<TextareaState, string> = {
    default: 'border-default-medium',
    error: 'border-danger',
    success: 'border-success',
  };

  for (const [trangThai, mong] of Object.entries(BANG) as [TextareaState, string][]) {
    it(`state=${trangThai} mang đúng MỘT class viền: ${mong}`, () => {
      dat({ state: trangThai });
      expect({ trangThai, vien: vienDangCo() }).toEqual({ trangThai, vien: [mong] });
    });
  }

  it('disabled luôn về viền mặc định, không mang viền trạng thái', () => {
    for (const trangThai of Object.keys(BANG) as TextareaState[]) {
      dat({ state: trangThai, disabled: true });
      expect({ trangThai, vien: vienDangCo() }).toEqual({
        trangThai,
        vien: ['border-default-medium'],
      });
    }
  });

  it('không bao giờ có hai class viền cùng lúc ở mọi tổ hợp', () => {
    for (const trangThai of Object.keys(BANG) as TextareaState[]) {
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
