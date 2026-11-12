import { describe, expect, it } from 'vitest';
import type { LmsMetric, LmsMetricValue } from '../models/lms-hanoi-report.types';
import {
  formatCount,
  formatMinutesValue,
  formatHourlyPeak,
  formatNumber,
  formatRatio,
  formatSnapshotTime,
  hourlyPeak,
  isLmsConnected,
  metricBadge,
  metricFigure,
  metricValueText,
  percentTone,
  ratioPercent,
} from './lms-hanoi-report-format';

/** Một dòng bảng tối giản — chỉ phần spec cần. */
const metric = (id: string, value: LmsMetric['value']): LmsMetric => ({
  id,
  group: 'connection',
  label: id,
  description: 'diễn giải',
  value,
});

describe('formatNumber', () => {
  it('ngăn nghìn bằng dấu chấm kiểu Việt', () => {
    expect(formatNumber(58600)).toBe('58.600');
    expect(formatNumber(0)).toBe('0');
  });
});

describe('formatCount', () => {
  it('số kèm đơn vị', () => {
    expect(formatCount(2450, 'tài khoản')).toBe('2.450 tài khoản');
  });

  it('đơn vị rỗng thì chỉ còn số', () => {
    expect(formatCount(96, '')).toBe('96');
  });
});

describe('formatRatio và ratioPercent', () => {
  it('tử / mẫu', () => {
    expect(formatRatio(2187, 2450)).toBe('2.187 / 2.450');
  });

  it('phần trăm làm tròn', () => {
    expect(ratioPercent(120, 128)).toBe(94);
  });

  it('mẫu số 0 thì ra 0, không chia cho 0', () => {
    expect(ratioPercent(5, 0)).toBe(0);
  });
});

describe('formatMinutesValue', () => {
  it('để nguyên PHÚT, không quy ra giờ', () => {
    expect(formatMinutesValue(268400)).toBe('268.400 phút');
    expect(formatMinutesValue(90)).toBe('90 phút');
  });

  it('0 phút vẫn là một con số, KHÔNG phải "—"', () => {
    expect(formatMinutesValue(0)).toBe('0 phút');
  });
});
describe('hourlyPeak', () => {
  const byHour = [0, 0, 5, 40, 12, 40];

  it('lấy đỉnh và giờ đạt đỉnh, gặp bằng nhau thì lấy giờ sớm hơn', () => {
    expect(hourlyPeak(byHour)).toEqual({ value: 40, hour: 3 });
  });

  it('chuỗi toàn 0 thì không có đỉnh', () => {
    expect(hourlyPeak([0, 0, 0])).toBeNull();
  });

  it('chuỗi rỗng cũng không ném', () => {
    expect(hourlyPeak([])).toBeNull();
  });
});

describe('formatHourlyPeak', () => {
  it('đỉnh kèm giờ đệm số 0', () => {
    const byHour = Array.from({ length: 24 }, (_, h) => (h === 8 ? 412 : 0));

    expect(formatHourlyPeak(byHour, 'HS')).toBe('412 HS · lúc 08:00');
  });

  it('chưa ai trực tuyến thì nói thẳng, không hiện "0 HS"', () => {
    expect(formatHourlyPeak(new Array(24).fill(0), 'HS')).toBe('Chưa có HS trực tuyến');
  });
});

describe('percentTone', () => {
  it('đủ bốn tông theo ngưỡng', () => {
    expect(percentTone(83)).toBe('success');
    expect(percentTone(71)).toBe('brand');
    expect(percentTone(52)).toBe('warning');
    expect(percentTone(48)).toBe('danger');
  });

  it('đúng ngay tại ngưỡng thì thuộc tông cao hơn', () => {
    expect(percentTone(80)).toBe('success');
    expect(percentTone(65)).toBe('brand');
    expect(percentTone(50)).toBe('warning');
  });
});

describe('metricValueText', () => {
  it('quy sáu kiểu về chữ đọc được cho trình đọc màn hình', () => {
    expect(metricValueText({ kind: 'flag', value: true })).toBe('Có');
    expect(metricValueText({ kind: 'flag', value: false })).toBe('Không');
    expect(metricValueText({ kind: 'count', value: 1840, unit: 'tiết' })).toBe('1.840 tiết');
    expect(metricValueText({ kind: 'ratio', value: 120, total: 128 })).toBe('120 / 128 (94%)');
    expect(metricValueText({ kind: 'percent', value: 83 })).toBe('83%');
    expect(metricValueText({ kind: 'duration', minutes: 90 })).toBe('90 phút');
    expect(metricValueText({ kind: 'hourly', byHour: [0, 7], unit: 'HS' })).toBe(
      '7 HS · lúc 01:00',
    );
  });
});

describe('isLmsConnected', () => {
  it('chỉ số lms-operating bằng Có → đang kết nối', () => {
    expect(isLmsConnected([metric('lms-operating', { kind: 'flag', value: true })])).toBe(true);
  });

  it('bằng Không → chưa kết nối, màn thay bảng bằng app-page-state', () => {
    expect(isLmsConnected([metric('lms-operating', { kind: 'flag', value: false })])).toBe(false);
  });

  it('thiếu chỉ số đó thì coi như chưa kết nối, không ném', () => {
    expect(isLmsConnected([])).toBe(false);
  });
});

describe('metricFigure', () => {
  it('bỏ đơn vị lặp lại tên chỉ số', () => {
    expect(metricFigure({ kind: 'count', value: 2450, unit: 'tài khoản' })).toBe('2.450');
    expect(metricFigure({ kind: 'percent', value: 83 })).toBe('83%');
  });

  it('tỷ lệ ra TỬ SỐ — mẫu số đã là một dòng riêng của bảng', () => {
    expect(metricFigure({ kind: 'ratio', value: 120, total: 128 })).toBe('120');
    expect(metricFigure({ kind: 'ratio', value: 2187, total: 2450 })).toBe('2.187');
  });

  it('thời lượng để nguyên PHÚT — không quy ra giờ, không rụng phút lẻ', () => {
    expect(metricFigure({ kind: 'duration', minutes: 268400 })).toBe('268.400 phút');
    expect(metricFigure({ kind: 'duration', minutes: 90 })).toBe('90 phút');
    expect(metricFigure({ kind: 'duration', minutes: 45 })).toBe('45 phút');
  });

  it('cờ ra Có / Không — không phải số nhưng vẫn là giá trị của chỉ số', () => {
    expect(metricFigure({ kind: 'flag', value: true })).toBe('Có');
    expect(metricFigure({ kind: 'flag', value: false })).toBe('Không');
  });

  it('chỉ số theo giờ ra ĐỈNH, chuỗi toàn 0 thì ra "0" chứ không bỏ trống', () => {
    expect(metricFigure({ kind: 'hourly', byHour: [0, 7, 3], unit: 'HS' })).toBe('7');
    expect(metricFigure({ kind: 'hourly', byHour: [0, 0, 0], unit: 'HS' })).toBe('0');
  });
});

describe('metricBadge', () => {
  it('cờ ra badge hai màu khác nhau', () => {
    expect(metricBadge({ kind: 'flag', value: true })).toEqual({ label: 'Có', color: 'success' });
    expect(metricBadge({ kind: 'flag', value: false })).toEqual({
      label: 'Không',
      color: 'gray',
    });
  });

  it('kiểu số CŨNG ra badge — cả cột là badge, nhãn là chuỗi của metricFigure', () => {
    expect(metricBadge({ kind: 'count', value: 2450, unit: 'tài khoản' })).toEqual({
      label: '2.450',
      color: 'gray',
    });
    // Tỷ lệ ra TỬ SỐ, nên màu không chạy theo phần trăm ẩn phía sau
    expect(metricBadge({ kind: 'ratio', value: 120, total: 128 })).toEqual({
      label: '120',
      color: 'gray',
    });
    expect(metricBadge({ kind: 'duration', minutes: 44232 })).toEqual({
      label: '44.232 phút',
      color: 'gray',
    });
    expect(metricBadge({ kind: 'hourly', byHour: [0, 7, 3], unit: 'HS' })).toEqual({
      label: '7',
      color: 'gray',
    });
  });

  it('phần trăm tô theo ngưỡng — bốn tên tông dùng thẳng làm màu badge', () => {
    expect(metricBadge({ kind: 'percent', value: 83 })).toEqual({ label: '83%', color: 'success' });
    expect(metricBadge({ kind: 'percent', value: 71 })).toEqual({ label: '71%', color: 'brand' });
    expect(metricBadge({ kind: 'percent', value: 52 })).toEqual({ label: '52%', color: 'warning' });
    expect(metricBadge({ kind: 'percent', value: 48 })).toEqual({ label: '48%', color: 'danger' });
  });

  it('không kiểu nào trả null — template không còn nhánh chữ trần', () => {
    const values: LmsMetricValue[] = [
      { kind: 'flag', value: true },
      { kind: 'count', value: 5, unit: 'tiết' },
      { kind: 'ratio', value: 1, total: 2 },
      { kind: 'percent', value: 50 },
      { kind: 'duration', minutes: 0 },
      { kind: 'hourly', byHour: [0, 0, 0], unit: 'HS' },
    ];

    for (const value of values) {
      expect(metricBadge(value).label).not.toBe('');
    }
  });
});

describe('formatSnapshotTime', () => {
  it('có GIỜ chứ không chỉ ngày — Trục chụp nhiều lần một ngày', () => {
    const at = Math.floor(new Date(2026, 10, 11, 14, 32, 0).getTime() / 1000);

    expect(formatSnapshotTime(at)).toBe('14:32 · 11/11/2026');
  });

  it('đệm số 0 cho giờ, phút, ngày và tháng một chữ số', () => {
    const at = Math.floor(new Date(2026, 0, 5, 9, 7, 0).getTime() / 1000);

    expect(formatSnapshotTime(at)).toBe('09:07 · 05/01/2026');
  });
});
