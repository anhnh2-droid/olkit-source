import { describe, expect, it } from 'vitest';
import { histogramColumns } from './score-histogram.component';

const bins = (counts: number[]) =>
  counts.map((studentCount, i) => ({ from: i * 0.5, to: i * 0.5 + 0.5, studentCount }));

describe('histogramColumns', () => {
  it('cột cao nhất 100%, cột không người 0', () => {
    const cols = histogramColumns(bins([0, 4, 2]));
    expect(cols.map((c) => c.height)).toEqual([0, 100, 50]);
  });

  /** Một em giữa 20 em vẽ đúng tỉ lệ còn 1–2px, mắt đọc như "không ai". */
  it('cột có người mà quá thấp thì ép tối thiểu 10%', () => {
    expect(histogramColumns(bins([1, 40]))[0].height).toBe(10);
  });

  it('chú thích dùng dấu phẩy thập phân', () => {
    expect(histogramColumns(bins([0, 3]))[1].title).toBe('0,5 – 1,0 điểm: 3 HS');
  });
});
