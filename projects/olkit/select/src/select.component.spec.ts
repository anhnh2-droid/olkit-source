import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlSelect, type SelectState } from './select.component';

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
 *
 * 2026-09-17: `ol-select` viết lại thành combobox (tìm kiếm + đa chọn + cuộn
 * ảo) nên KHÔNG còn thẻ `<select>` gốc. Ràng buộc viền vẫn y nguyên, chỉ đổi
 * cách trỏ tới ô điều khiển: `[role=combobox]`.
 */
describe('OlSelect — viền loại trừ theo state', () => {
  let fixture: ComponentFixture<OlSelect>;
  let el: HTMLElement;

  const BORDERS = ['border-default-medium', 'border-danger', 'border-success'] as const;

  const control = () => el.querySelector('[role=combobox]') as HTMLElement;

  const currentBorders = () => {
    const found = [...control().classList];
    return BORDERS.filter((v) => found.includes(v));
  };

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlSelect] }).compileComponents();
    fixture = TestBed.createComponent(OlSelect);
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
      expect({ state, borders: currentBorders() }).toEqual({ state, borders: [expected] });
    });
  }

  it('disabled luôn về viền mặc định, không mang viền trạng thái', () => {
    for (const state of Object.keys(EXPECTED) as SelectState[]) {
      setInputs({ state: state, disabled: true });
      expect({ state, borders: currentBorders() }).toEqual({
        state,
        borders: ['border-default-medium'],
      });
    }
  });

  it('không bao giờ có hai class viền cùng lúc ở mọi tổ hợp', () => {
    for (const state of Object.keys(EXPECTED) as SelectState[]) {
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

describe('OlSelect — phím gửi biểu mẫu', () => {
  it('⌘/Ctrl + Enter không mở danh sách và không bị chặn; Enter thường vẫn mở', () => {
    const fixture = TestBed.createComponent(OlSelect);
    fixture.componentRef.setInput('options', [{ value: 1, label: 'Một' }]);
    fixture.detectChanges();
    const box = (fixture.nativeElement as HTMLElement).querySelector('[role=combobox]')!;
    const press = (init: KeyboardEventInit) => {
      const e = new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
        ...init,
      });
      box.dispatchEvent(e);
      return e.defaultPrevented;
    };
    expect(press({ metaKey: true })).toBe(false);
    expect(press({ ctrlKey: true })).toBe(false);
    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(press({})).toBe(true);
    expect(fixture.componentInstance.isOpen()).toBe(true);
  });
});
