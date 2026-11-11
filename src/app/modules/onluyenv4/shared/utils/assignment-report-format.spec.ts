import {
  dateKeyLabel,
  dateTimeComma,
  dayMonthTime,
  fullDateTime,
  modeLabel,
  percentText,
  scoreText,
} from './assignment-report-format';

describe('assignment-report-format', () => {
  it('hình thức / thời lượng đúng nhãn Figma', () => {
    expect(modeLabel({ kind: 'practice', minutes: null })).toBe('Không giới hạn');
    expect(modeLabel({ kind: 'test', minutes: 45 })).toBe('Kiểm tra · 45 phút');
  });

  it('ngày giờ', () => {
    expect(dayMonthTime('2026-10-26T07:00:00')).toBe('26/10 · 07:00');
    expect(fullDateTime('2026-10-29T23:59:00')).toBe('29/10/2026 23:59');
    expect(dateKeyLabel('2026-11-01')).toBe('01/11/2026');
  });

  it('điểm 1 chữ số thập phân, dấu phẩy; không có điểm là "—"', () => {
    expect(scoreText(6.84)).toBe('6,8');
    expect(scoreText(7)).toBe('7,0');
    expect(scoreText(null)).toBe('—');
  });

  it('phần trăm', () => {
    expect(percentText(85)).toBe('85%');
    expect(percentText(null)).toBe('—');
  });

  it('ngày giờ có dấu phẩy cho màn chi tiết', () => {
    expect(dateTimeComma('2026-09-16T16:55:00')).toBe('16/09/2026, 16:55');
  });
});
