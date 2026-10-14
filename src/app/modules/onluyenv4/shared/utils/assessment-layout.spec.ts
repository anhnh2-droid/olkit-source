import { describe, expect, it } from 'vitest';
import { columnWidth, columnsThatFit, DEFAULT_COLUMNS } from './assessment-layout';

describe('assessment-layout', () => {
  it('chưa đo được bề ngang: dùng số cột Figma, không ép bề ngang cột', () => {
    expect(columnsThatFit(0)).toBe(DEFAULT_COLUMNS);
    expect(columnWidth(0, 4)).toBeNull();
  });

  it('khung Figma 1276px (1440, menu thu gọn): 4 cột ~304px', () => {
    expect(columnsThatFit(1276)).toBe(4);
    expect(columnWidth(1276, 4)).toBe(304);
  });

  it('1920px menu mở (vùng nội dung ~1586px): 5 cột, kín hàng', () => {
    expect(columnsThatFit(1586)).toBe(5);
    const w = columnWidth(1586, 5)!;
    expect(w * 5 + 20 * 4).toBeLessThanOrEqual(1586);
    expect(w).toBeGreaterThanOrEqual(288);
  });

  it('điện thoại 343px: 1 cột rộng hết khối', () => {
    expect(columnsThatFit(343)).toBe(1);
    expect(columnWidth(343, 1)).toBe(343);
  });
});
