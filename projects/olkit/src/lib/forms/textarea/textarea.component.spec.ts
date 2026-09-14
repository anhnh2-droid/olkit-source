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

  const BORDERS = ['border-default-medium', 'border-danger', 'border-success'] as const;

  const control = () => el.querySelector('textarea') as HTMLTextAreaElement;

  const currentBorders = () => {
    const found = [...control().classList];
    return BORDERS.filter((v) => found.includes(v));
  };

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TextareaComponent] }).compileComponents();
    fixture = TestBed.createComponent(TextareaComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const EXPECTED: Record<TextareaState, string> = {
    default: 'border-default-medium',
    error: 'border-danger',
    success: 'border-success',
  };

  for (const [state, expected] of Object.entries(EXPECTED) as [TextareaState, string][]) {
    it(`state=${state} mang đúng MỘT class viền: ${expected}`, () => {
      setInputs({ state: state });
      expect({ state, vien: currentBorders() }).toEqual({ state, vien: [expected] });
    });
  }

  it('disabled luôn về viền mặc định, không mang viền trạng thái', () => {
    for (const state of Object.keys(EXPECTED) as TextareaState[]) {
      setInputs({ state: state, disabled: true });
      expect({ state, vien: currentBorders() }).toEqual({
        state,
        vien: ['border-default-medium'],
      });
    }
  });

  it('không bao giờ có hai class viền cùng lúc ở mọi tổ hợp', () => {
    for (const state of Object.keys(EXPECTED) as TextareaState[]) {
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
