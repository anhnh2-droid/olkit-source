import { describe, expect, it } from 'vitest';
import { seeded } from './random';

/** Số có hạt — dữ liệu mẫu phải ra y hệt sau mỗi lần tải lại. */
describe('seeded', () => {
  it('đối chứng dương: nằm trong [0, 1)', () => {
    for (let i = 0; i < 200; i++) {
      const v = seeded(i, i * 3, 7);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('cùng đầu vào cùng kết quả, khác đầu vào khác kết quả', () => {
    expect(seeded(4, 5, 6)).toBe(seeded(4, 5, 6));
    expect(seeded(4, 5, 6)).not.toBe(seeded(4, 5, 7));
  });

  it('trải đều — không dồn về một phía', () => {
    const values = Array.from({ length: 1000 }, (_, i) => seeded(i, 1, 2));
    const below = values.filter((v) => v < 0.5).length;
    expect(below).toBeGreaterThan(400);
    expect(below).toBeLessThan(600);
  });
});
