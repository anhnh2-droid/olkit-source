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

  const BORDERS = ['border-default', 'border-brand', 'border-danger', 'border-success'] as const;

  /** Thẻ box mang viền (div ngoài cùng của ô nhập). */
  const box = () => el.querySelector('div.relative.flex.items-center') as HTMLElement;

  const currentBorders = () => {
    const found = [...box().classList];
    return BORDERS.filter((v) => found.includes(v));
  };

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AutocompleteComponent] }).compileComponents();
    fixture = TestBed.createComponent(AutocompleteComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const EXPECTED: Record<AutocompleteState, string> = {
    default: 'border-default',
    error: 'border-danger',
    success: 'border-success',
  };

  for (const [state, expected] of Object.entries(EXPECTED) as [AutocompleteState, string][]) {
    it(`state=${state} (đóng) mang đúng MỘT class viền: ${expected}`, () => {
      setInputs({ state: state });
      expect({ state, vien: currentBorders() }).toEqual({ state, vien: [expected] });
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
    for (const state of Object.keys(EXPECTED) as AutocompleteState[]) {
      for (const open of [false, true]) {
        setInputs({ state: state });
        fixture.componentInstance.isOpen.set(open);
        fixture.detectChanges();

        expect({ state, open, soVien: currentBorders().length }).toEqual({
          state,
          open,
          soVien: 1,
        });
      }
    }
  });
});
