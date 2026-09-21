import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, Type } from '@angular/core';
import { OlDateRangePicker } from './datepicker/date-range-picker.component';
import { OlDatepicker } from './datepicker/datepicker.component';
import { OlDrawer } from './drawer/drawer.component';
import { OlFloatingLabel } from './forms/floating-label/floating-label.component';

/**
 * Khoá các chuỗi mặc định HIỂN THỊ cho người dùng cuối phải là tiếng Việt.
 *
 * Thư viện này dựng 1:1 theo Ôn Luyện Design System — đọc Figma ngày
 * 2026-09-15 thì mọi trang, mọi text node đều tiếng Việt (trang Drawer dùng
 * "Tiêu đề ngăn kéo", trang Datepicker dùng "Ngày sinh", không có lấy một
 * chuỗi tiếng Anh nào). Bảy `input()` dưới đây từng khai mặc định tiếng Anh
 * ('Start date', 'From', 'Drawer'…) và vẫn được render thật, nên người dùng
 * không truyền giá trị sẽ thấy tiếng Anh lẫn vào giao diện Việt.
 *
 * Chỉ khoá chuỗi HIỂN THỊ. Giá trị kỹ thuật (tên icon, `labelKey`, `target`,
 * `routerLinkActive`) vẫn tiếng Anh — đó là API, không phải chữ trên màn hình.
 */
describe('Chuỗi mặc định hiển thị phải là tiếng Việt', () => {
  /** Ký tự ngoài ASCII — dùng chung để nhận diện chữ có dấu. */
  const hasVietnameseDiacritics = (s: string) => /[^\x00-\x7F]/.test(s);

  /** Đối chứng: phép đo phải phân biệt được hai chiều, không phải luôn đúng. */
  it('phép đo dấu tiếng Việt hoạt động hai chiều', () => {
    expect(hasVietnameseDiacritics('Từ')).toBe(true);
    expect(hasVietnameseDiacritics('Ngăn kéo')).toBe(true);
    expect(hasVietnameseDiacritics('From')).toBe(false);
    expect(hasVietnameseDiacritics('Start date')).toBe(false);
  });

  const cases: Array<{ component: Type<unknown>; input: string; expected: string }> = [
    { component: OlDateRangePicker, input: 'startPlaceholder', expected: 'Ngày bắt đầu' },
    { component: OlDateRangePicker, input: 'endPlaceholder', expected: 'Ngày kết thúc' },
    { component: OlDateRangePicker, input: 'fromLabel', expected: 'Từ' },
    { component: OlDateRangePicker, input: 'toLabel', expected: 'Đến' },
    { component: OlDatepicker, input: 'placeholder', expected: 'Chọn ngày' },
    { component: OlDrawer, input: 'ariaLabel', expected: 'Ngăn kéo' },
    { component: OlFloatingLabel, input: 'label', expected: 'Nhãn nổi' },
  ];

  for (const { component, input, expected } of cases) {
    it(`${component.name}.${input} mặc định là "${expected}"`, async () => {
      await TestBed.configureTestingModule({ imports: [component] }).compileComponents();
      const fixture: ComponentFixture<unknown> = TestBed.createComponent(component);
      fixture.detectChanges();
      const value = (fixture.componentInstance as Record<string, () => string>)[input]();
      expect(value).toBe(expected);
      expect(hasVietnameseDiacritics(value)).toBe(true);
    });
  }
});
