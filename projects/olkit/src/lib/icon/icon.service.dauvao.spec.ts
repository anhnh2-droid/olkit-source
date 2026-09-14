import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlIconService } from './icon.service';

/**
 * `getIconSync` sập khi `name` là `undefined`.
 *
 *   TypeError: Cannot read properties of undefined (reading 'trim')
 *     at OlIconService.normalizeKey
 *
 * `name` khai là `input.required<string>()`, nhưng **required không chặn được
 * `undefined` lúc chạy**: `[name]="bieuThuc"` mà biểu thức trả `undefined` thì
 * giá trị đó vẫn đi thẳng vào service. Build xanh, mọi test xanh — chỉ lộ ở
 * console trình duyệt, đúng họ [[script-don-class-de-lai-binding-rong]].
 *
 * Thư viện không được sập vì đầu vào xấu: tra không ra thì trả `null`, đúng như
 * khi tra một tên không tồn tại.
 */
describe('OlIconService chịu được đầu vào xấu', () => {
  it('không ném với undefined/null/rỗng, vẫn trả null như tên không tồn tại', () => {
    const svc = TestBed.inject(OlIconService);

    // ĐỐI CHỨNG DƯƠNG: tên hợp lệ nhưng không có trong registry -> null, KHÔNG ném.
    // (spec chạy trong môi trường chưa nạp registry nên mọi tra cứu sync đều null;
    //  điều cần khoá ở đây là "không ném", không phải "tra ra hình".)
    expect(() => svc.getIconSync('star')).not.toThrow();
    expect(svc.getIconSync('khong-he-ton-tai-xyz')).toBeNull();

    for (const xau of [undefined, null, '', '   ']) {
      expect(() => svc.getIconSync(xau as unknown as string)).not.toThrow();
      expect(svc.getIconSync(xau as unknown as string)).toBeNull();
    }
  });
});
