import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StorageService } from './storage.service';

/**
 * Bọc `localStorage`: ghi/đọc đúng kiểu, và KHÔNG ném lỗi khi kho hỏng
 * (ẩn danh, bị chặn, hết hạn mức) — ứng dụng chạy tiếp như kho trống.
 */
describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(StorageService);
  });

  afterEach(() => vi.restoreAllMocks());

  it('đối chứng dương: ghi rồi đọc lại đúng giá trị và kiểu', () => {
    service.set('obj', { a: 1, b: ['x'] });

    expect(service.get('obj')).toEqual({ a: 1, b: ['x'] });
  });

  it('khoá chưa có thì trả null', () => {
    expect(service.get('missing')).toBeNull();
  });

  it('khoá có tiền tố onluyenv4. — không đè dữ liệu của trang khác cùng origin', () => {
    service.set('token', 'abc');

    expect(localStorage.getItem('onluyenv4.token')).toBe('"abc"');
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('remove xoá khoá', () => {
    service.set('token', 'abc');
    service.remove('token');

    expect(service.get('token')).toBeNull();
  });

  it('JSON hỏng trong kho thì trả null, không ném', () => {
    localStorage.setItem('onluyenv4.bad', '{not json');

    expect(service.get('bad')).toBeNull();
  });

  it('localStorage ném lỗi thì cả ba thao tác đều không ném', () => {
    const boom = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(boom);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(boom);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(boom);

    expect(service.get('x')).toBeNull();
    expect(() => service.set('x', 1)).not.toThrow();
    expect(() => service.remove('x')).not.toThrow();
  });
});
