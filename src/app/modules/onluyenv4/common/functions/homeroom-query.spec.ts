import { convertToParamMap } from '@angular/router';
import { describe, expect, it } from 'vitest';
import {
  dateRangeOf,
  homeroomPresets,
  lastDays,
  rangeKeysOf,
  rangeLabel,
  readClassId,
  readRange,
  thisMonth,
  thisWeek,
  toDateKey,
  writeClassId,
  writeRange,
} from './homeroom-query';

describe('homeroom-query', () => {
  const FRIDAY = new Date(2026, 9, 2, 10, 0); // thứ Sáu 02/10/2026
  const FALLBACK = { from: '2026-10-01', to: '2026-10-31' };

  it('đối chứng dương: tháng này từ ngày 1 tới ngày cuối', () => {
    expect(thisMonth(FRIDAY)).toEqual(FALLBACK);
    expect(thisMonth(new Date(2026, 1, 10))).toEqual({ from: '2026-02-01', to: '2026-02-28' });
  });

  it('tuần này từ thứ Hai tới Chủ nhật, kể cả khi hôm nay là Chủ nhật', () => {
    expect(thisWeek(FRIDAY)).toEqual({ from: '2026-09-28', to: '2026-10-04' });
    expect(thisWeek(new Date(2026, 9, 4))).toEqual({ from: '2026-09-28', to: '2026-10-04' });
  });

  it('n ngày qua tính cả hôm nay', () => {
    expect(lastDays(FRIDAY, 7)).toEqual({ from: '2026-09-26', to: '2026-10-02' });
    expect(lastDays(FRIDAY, 1)).toEqual({ from: '2026-10-02', to: '2026-10-02' });
  });

  it('mốc nhanh trả đúng khoảng', () => {
    const presets = homeroomPresets(FRIDAY);
    expect(presets.map((p) => p.label)).toEqual([
      'Hôm nay',
      'Tuần này',
      '7 ngày qua',
      '30 ngày qua',
      'Tháng này',
    ]);
    const [from, to] = presets[4].range();
    expect([toDateKey(from), toDateKey(to)]).toEqual(['2026-10-01', '2026-10-31']);
  });

  it('đọc khoảng trên URL: thiếu / sai dạng về mặc định, ngược thì đảo lại', () => {
    expect(readRange(convertToParamMap({}), FALLBACK)).toEqual(FALLBACK);
    expect(readRange(convertToParamMap({ from: '2026-9-1', to: '2026-09-30' }), FALLBACK)).toEqual(
      FALLBACK,
    );
    expect(
      readRange(convertToParamMap({ from: '2026-09-30', to: '2026-09-01' }), FALLBACK),
    ).toEqual({ from: '2026-09-01', to: '2026-09-30' });
  });

  it('đọc lớp: lạ thì về lớp đầu', () => {
    const ids = ['6A1', '12-CP'];
    expect(readClassId(convertToParamMap({ class: '12-CP' }), ids)).toBe('12-CP');
    expect(readClassId(convertToParamMap({ class: '9Z' }), ids)).toBe('6A1');
    expect(readClassId(convertToParamMap({}), ids)).toBe('6A1');
  });

  it('ghi query và đổi qua lại với DateRange của olkit', () => {
    expect(writeRange(FALLBACK)).toEqual({ from: '2026-10-01', to: '2026-10-31' });
    expect(writeClassId('6A1')).toEqual({ class: '6A1' });
    expect(rangeKeysOf(dateRangeOf(FALLBACK))).toEqual(FALLBACK);
    expect(rangeKeysOf([new Date(2026, 9, 5), null])).toBeNull();
    expect(rangeKeysOf(null)).toBeNull();
    expect(rangeLabel(FALLBACK)).toBe('01/10 – 31/10');
  });
});
