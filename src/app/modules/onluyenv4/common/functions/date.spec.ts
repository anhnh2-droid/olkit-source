import { describe, expect, it } from 'vitest';
import { dateKeyDaysAgo, epochInDays, epochMinutesAgo } from './date';

/**
 * Đổi độ lệch thời gian trong JSON mẫu ra ngày thật.
 *
 * Lệch đơn vị (giây ↔ mili giây) là mọi mốc giờ trên màn sai cả nghìn lần;
 * cắt ngày theo UTC là ô "hôm nay" lệch một ngày trước 7 giờ sáng ở Việt Nam.
 */
describe('date', () => {
  const NOW_MS = Date.UTC(2026, 9, 2, 3, 0, 0); // 10:00 ngày 02/10 giờ Việt Nam

  it('đối chứng dương: 0 phút trước là chính lúc này, tính bằng GIÂY', () => {
    expect(epochMinutesAgo(0, NOW_MS)).toBe(NOW_MS / 1000);
  });

  it('phút trước lùi lại, số âm là tương lai', () => {
    expect(epochMinutesAgo(90, NOW_MS)).toBe(NOW_MS / 1000 - 5400);
    expect(epochMinutesAgo(-30, NOW_MS)).toBe(NOW_MS / 1000 + 1800);
  });

  it('ngày nữa tiến lên, số âm là đã qua', () => {
    expect(epochInDays(2, NOW_MS)).toBe(NOW_MS / 1000 + 2 * 86400);
    expect(epochInDays(-1, NOW_MS)).toBe(NOW_MS / 1000 - 86400);
  });

  it('khoá ngày theo giờ ĐỊA PHƯƠNG, dạng YYYY-MM-DD', () => {
    const now = new Date(2026, 9, 2, 0, 30); // 00:30 địa phương — UTC vẫn là hôm qua ở múi +7
    expect(dateKeyDaysAgo(0, now)).toBe('2026-10-02');
    expect(dateKeyDaysAgo(2, now)).toBe('2026-09-30');
  });
});
