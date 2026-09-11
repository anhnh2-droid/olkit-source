import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  FloatingLabelComponent,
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

  const VIEN = ['border-default', 'border-danger', 'border-success'] as const;

  const o = () => el.querySelector('input') as HTMLInputElement;

  const vienDangCo = () => {
    const co = [...o().classList];
    return VIEN.filter((v) => co.includes(v));
  };

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FloatingLabelComponent] }).compileComponents();
    fixture = TestBed.createComponent(FloatingLabelComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const BANG: Record<FloatingLabelState, string> = {
    default: 'border-default',
    error: 'border-danger',
    success: 'border-success',
  };

  const BIEN_THE: FloatingLabelVariant[] = ['outlined', 'filled', 'standard'];

  for (const bienThe of BIEN_THE) {
    for (const [trangThai, mong] of Object.entries(BANG) as [FloatingLabelState, string][]) {
      it(`variant=${bienThe} state=${trangThai} mang đúng MỘT class viền: ${mong}`, () => {
        dat({ variant: bienThe, state: trangThai });
        expect({ bienThe, trangThai, vien: vienDangCo() }).toEqual({
          bienThe,
          trangThai,
          vien: [mong],
        });
      });
    }
  }

  it('disabled thì không mang viền trạng thái ở bất kỳ biến thể nào', () => {
    for (const bienThe of BIEN_THE) {
      for (const trangThai of Object.keys(BANG) as FloatingLabelState[]) {
        dat({ variant: bienThe, state: trangThai, disabled: true });
        const co = vienDangCo();
        expect({ bienThe, trangThai, co }).toEqual({ bienThe, trangThai, co: [] });
      }
    }
  });
});
