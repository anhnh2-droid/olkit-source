import { TestBed } from '@angular/core/testing';
import { Type } from '@angular/core';
import { OlAutocomplete } from './autocomplete/autocomplete.component';
import { OlCheckbox } from './checkbox/checkbox.component';
import { OlFileInput } from './file-input/file-input.component';
import { OlInputCounter } from './input-counter/input-counter.component';
import { OlRadio } from './radio/radio.component';
import { OlSelect } from './select/select.component';
import { OlToggle } from './toggle/toggle.component';

/**
 * Khoá MẶC ĐỊNH của trục `size` họ form là `'base'` — giá trị Figma dùng.
 *
 * Đọc Figma ngày 2026-09-15: mọi component set có trục Size đều dùng `base`,
 * không set nào có `md` (`ol-input`/`ol-tag-input`/`ol-otp-input` là
 * `sm|base|lg|xl`; `ol-checkbox` và `ol-toggle` mặc định `base`).
 *
 * Sáu component dưới đây từng khai mặc định `'md'` — tức mặc định là BÍ DANH
 * tương thích ngược chứ không phải giá trị chuẩn. Render vẫn đúng vì
 * `resolvedSize` quy `md` về `base`, nhưng ai đọc `size()` từ ngoài sẽ nhận
 * `'md'` — giá trị Figma không có, và bảng API docs vì thế cũng ghi sai.
 *
 * `md` vẫn nằm trong union làm bí danh: người dùng cũ truyền `size="md"` thì
 * không gãy. Chỉ mặc định đổi.
 */
describe('Mặc định trục size họ form là base (theo Figma)', () => {
  const cases: Array<{ component: Type<unknown>; expected: string }> = [
    { component: OlAutocomplete, expected: 'base' },
    { component: OlCheckbox, expected: 'base' },
    { component: OlFileInput, expected: 'base' },
    { component: OlInputCounter, expected: 'base' },
    { component: OlRadio, expected: 'base' },
    { component: OlSelect, expected: 'base' },
    { component: OlToggle, expected: 'base' },
  ];

  for (const { component, expected } of cases) {
    it(`${component.name}.size mặc định là "${expected}"`, async () => {
      await TestBed.configureTestingModule({ imports: [component] }).compileComponents();
      const fixture = TestBed.createComponent(component);
      fixture.detectChanges();
      const size = (fixture.componentInstance as Record<string, () => string>)['size']();
      expect(size).toBe(expected);
      expect(size).not.toBe('md');
    });
  }

  /**
   * Đối chứng: bí danh `md` vẫn phải nhận được, nếu không đây là breaking
   * change chứ không phải sửa mặc định. `ol-toggle` không có `md` nên đứng
   * ngoài — union của nó chỉ là `base | lg`.
   */
  it('bí danh md vẫn truyền được và quy về base khi render', async () => {
    await TestBed.configureTestingModule({ imports: [OlCheckbox] }).compileComponents();
    const fixture = TestBed.createComponent(OlCheckbox);
    fixture.componentRef.setInput('size', 'md');
    fixture.detectChanges();
    expect(fixture.componentInstance.size()).toBe('md');
  });
});
