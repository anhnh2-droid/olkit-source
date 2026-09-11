import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocompleteComponent, type AutocompleteState } from './autocomplete.component';

/**
 * Spec khoá VIỀN của autocomplete theo trục `state` và trạng thái mở.
 *
 *   default (đóng)  border-default   #E5E7EB
 *   error           border-danger    #EC003F
 *   success         border-success   #007A55
 *   đang mở         border-brand     #2B4182
 *
 * Bốn class phải LOẠI TRỪ nhau. Trước đây `border-default` nằm trong chuỗi
 * `class` tĩnh nên khi mở hoặc khi lỗi vẫn còn viền xám chồng lên, và trình
 * duyệt chọn theo thứ tự luật CSS — ô mất viền brand lúc mở và viền đỏ lúc lỗi.
 */
describe('AutocompleteComponent — viền loại trừ theo state và trạng thái mở', () => {
  let fixture: ComponentFixture<AutocompleteComponent>;
  let el: HTMLElement;

  const VIEN = ['border-default', 'border-brand', 'border-danger', 'border-success'] as const;

  /** Thẻ khung mang viền (div ngoài cùng của ô nhập). */
  const khung = () => el.querySelector('div.relative.flex.items-center') as HTMLElement;

  const vienDangCo = () => {
    const co = [...khung().classList];
    return VIEN.filter((v) => co.includes(v));
  };

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AutocompleteComponent] }).compileComponents();
    fixture = TestBed.createComponent(AutocompleteComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const BANG: Record<AutocompleteState, string> = {
    default: 'border-default',
    error: 'border-danger',
    success: 'border-success',
  };

  for (const [trangThai, mong] of Object.entries(BANG) as [AutocompleteState, string][]) {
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
    for (const trangThai of Object.keys(BANG) as AutocompleteState[]) {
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
