import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { IconComponent } from './icon.component';

/**
 * `ol-icon` phải chịu được `color` và `name` là `undefined`.
 *
 * Hai lỗi runtime đo được trên console trình duyệt, build và test đều xanh:
 *
 *   TypeError: Cannot read properties of undefined (reading 'trim')
 *     at OlIconService.normalizeKey
 *   TypeError: Cannot read properties of undefined (reading 'startsWith')
 *     at IconComponent.colorClasses
 *
 * `input<IconColor>('current')` có mặc định, `input.required<string>()` là bắt
 * buộc — **cả hai đều không chặn được `undefined` lúc chạy**: `[color]="bieuThuc"`
 * mà biểu thức trả `undefined` thì giá trị đó đi thẳng vào `computed()`.
 *
 * `isCustomColor()` đã chặn `typeof c !== 'string'` nên `undefined` rơi xuống
 * nhánh `default`, nơi gọi thẳng `.startsWith`.
 */
describe('ol-icon chịu được đầu vào undefined', () => {
  it('color undefined không làm sập colorClasses', () => {
    const f = TestBed.createComponent(IconComponent);
    f.componentRef.setInput('name', 'star');

    // ĐỐI CHỨNG DƯƠNG: giá trị hợp lệ cho ra class đúng
    f.componentRef.setInput('color', 'brand');
    expect(f.componentInstance.colorClasses()).toBe('text-fg-brand');
    f.componentRef.setInput('color', 'text-tuy-y');
    expect(f.componentInstance.colorClasses()).toBe('text-tuy-y');

    f.componentRef.setInput('color', undefined);
    expect(() => f.componentInstance.colorClasses()).not.toThrow();
    expect(f.componentInstance.colorClasses()).toBe('text-current');
  });

  it('name undefined không làm sập svgContent', () => {
    const f = TestBed.createComponent(IconComponent);
    f.componentRef.setInput('name', undefined);
    expect(() => f.componentInstance.svgContent()).not.toThrow();
    expect(() => f.detectChanges()).not.toThrow();
  });
});
