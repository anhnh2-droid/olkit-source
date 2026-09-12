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

  const BORDERS = ['border-default-medium', 'border-danger', 'border-success'] as const;

  const control = () => el.querySelector('select') as HTMLSelectElement;

  const currentBorders = () => {
    const found = [...control().classList];
    return BORDERS.filter((v) => found.includes(v));
  };

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SelectComponent] }).compileComponents();
    fixture = TestBed.createComponent(SelectComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const EXPECTED: Record<SelectState, string> = {
    default: 'border-default-medium',
    error: 'border-danger',
    success: 'border-success',
  };

  for (const [state, expected] of Object.entries(EXPECTED) as [SelectState, string][]) {
    it(`state=${state} mang đúng MỘT class viền: ${expected}`, () => {
      setInputs({ state: state });
      expect({ state, vien: currentBorders() }).toEqual({ state, vien: [expected] });
    });
  }

  it('disabled luôn về viền mặc định, không mang viền trạng thái', () => {
    for (const state of Object.keys(EXPECTED) as SelectState[]) {
      setInputs({ state: state, disabled: true });
      expect({ state, vien: currentBorders() }).toEqual({
        state,
        vien: ['border-default-medium'],
      });
    }
  });

  it('không bao giờ có hai class viền cùng lúc ở mọi tổ hợp', () => {
    for (const state of Object.keys(EXPECTED) as SelectState[]) {
      for (const off of [false, true]) {
        setInputs({ state: state, disabled: off });
        expect({ state, off, soVien: currentBorders().length }).toEqual({
          state,
          off,
          soVien: 1,
        });
      }
    }
  });
});
