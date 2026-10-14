import { describe, expect, it } from 'vitest';
import {
  columnWidth,
  columnsThatFit,
  DEFAULT_COLUMNS,
  scrollLeftForThumb,
  thumbMetrics,
} from './assessment-layout';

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

  it('con trượt: dải không tràn → 100% và không cuộn được', () => {
    expect(thumbMetrics(0, 1000, 1000)).toEqual({ size: 100, offset: 0 });
  });

  it('con trượt: bề ngang theo tỉ lệ khung nhìn, đầu / cuối dải', () => {
    const start = thumbMetrics(0, 3000, 1000);
    expect(start.size).toBeCloseTo(100 / 3);
    expect(start.offset).toBe(0);
    const end = thumbMetrics(2000, 3000, 1000);
    expect(end.offset + end.size).toBeCloseTo(100);
  });

  it('dải rất dài: con trượt không nhỏ hơn 8% rãnh', () => {
    expect(thumbMetrics(0, 100_000, 1000).size).toBe(8);
  });

  it('kéo con trượt → scrollLeft, đi một vòng với thumbMetrics', () => {
    const m = thumbMetrics(1000, 3000, 1000);
    expect(scrollLeftForThumb(m.offset, m.size, 3000, 1000)).toBe(1000);
    expect(scrollLeftForThumb(-5, m.size, 3000, 1000)).toBe(0);
    expect(scrollLeftForThumb(999, m.size, 3000, 1000)).toBe(2000);
  });
});
