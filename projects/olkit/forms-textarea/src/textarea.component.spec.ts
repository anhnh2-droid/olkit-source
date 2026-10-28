import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlTextarea, type TextareaState } from './textarea.component';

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
describe('OlTextarea — viền loại trừ theo state', () => {
  let fixture: ComponentFixture<OlTextarea>;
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
    await TestBed.configureTestingModule({ imports: [OlTextarea] }).compileComponents();
    fixture = TestBed.createComponent(OlTextarea);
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
      expect({ state, borders: currentBorders() }).toEqual({ state, borders: [expected] });
    });
  }

  it('disabled luôn về viền mặc định, không mang viền trạng thái', () => {
    for (const state of Object.keys(EXPECTED) as TextareaState[]) {
      setInputs({ state: state, disabled: true });
      expect({ state, borders: currentBorders() }).toEqual({
        state,
        borders: ['border-default-medium'],
      });
    }
  });

  it('không bao giờ có hai class viền cùng lúc ở mọi tổ hợp', () => {
    for (const state of Object.keys(EXPECTED) as TextareaState[]) {
      for (const off of [false, true]) {
        setInputs({ state: state, disabled: off });
        expect({ state, off, borderCount: currentBorders().length }).toEqual({
          state,
          off,
          borderCount: 1,
        });
      }
    }
  });
});

describe('OlTextarea — value undefined không làm nổ onSubmit (BUG-009)', () => {
  /**
   * Cùng lớp lỗi với `ol-badge`: `value` khai mặc định `''`, nhưng bind
   * `[value]="undefined"` đè mất giá trị mặc định (Angular chỉ dùng default
   * khi input KHÔNG được bind), rồi `.trim()` ném.
   *
   * Chưa nổ trên docs vì `/forms` không bind `value` từ playground — nhưng
   * consumer bind là nổ ngay.
   */
  it('gọi onSubmit với value undefined không ném', () => {
    const f = TestBed.createComponent(OlTextarea);
    f.componentRef.setInput('value', undefined);
    f.detectChanges();
    expect(() => f.componentInstance.onSubmit()).not.toThrow();
  });

  it('value undefined thì KHÔNG phát submitComment', () => {
    const f = TestBed.createComponent(OlTextarea);
    f.componentRef.setInput('value', undefined);
    f.detectChanges();
    let emitCount = 0;
    f.componentInstance.submitComment.subscribe(() => emitCount++);
    f.componentInstance.onSubmit();
    expect(emitCount).toBe(0);
  });

  it('ĐỐI CHỨNG DƯƠNG: có chữ thì vẫn phát bình thường', () => {
    // Thiếu mục này thì một cài đặt "không bao giờ phát" cũng làm mục trên xanh.
    const f = TestBed.createComponent(OlTextarea);
    f.componentRef.setInput('value', 'Bài làm của em');
    f.detectChanges();
    const emitted: string[] = [];
    f.componentInstance.submitComment.subscribe((v) => emitted.push(v));
    f.componentInstance.onSubmit();
    expect(emitted).toEqual(['Bài làm của em']);
  });
});
