import { describe, expect, it } from 'vitest';
import type { ReportThresholds } from '../../../data/api.types';
import {
  completionTone,
  formatDayMonth,
  formatMinutes,
  formatScore,
  initialOf,
  scoreTone,
} from './report-format';

/** Ngưỡng y hệt `/teacher/report/context` của mẫu API. */
const T: ReportThresholds = {
  score: { good: 8, pass: 6.5 },
  completion: { good: 80, ok: 60, warn: 40 },
  rating: { good: { completionPct: 85, score: 8 }, pass: { completionPct: 60 } },
  lowScoreTaskCount: 3,
  needSupportStudentCount: 3,
};

describe('report-format', () => {
  it('điểm dùng dấu thập phân của môn, null thành gạch ngang', () => {
    expect(formatScore(7.1)).toBe('7,1');
    expect(formatScore(7, '.')).toBe('7.0');
    expect(formatScore(null)).toBe('—');
    // 0 điểm là điểm THẬT, không phải "chưa có" — không được ra gạch ngang.
    expect(formatScore(0)).toBe('0,0');
  });

  it('phút thành giờ-phút, 0 phút là chưa tự học', () => {
    expect(formatMinutes(125)).toBe('2h05');
    expect(formatMinutes(38)).toBe('0h38');
    expect(formatMinutes(0)).toBe('—');
  });

  it('ngày ISO thành ngày/tháng không đệm số 0', () => {
    expect(formatDayMonth('2026-09-05T08:00:00+07:00')).toBe('5/9');
    expect(formatDayMonth('2026-12-19T23:59:00+07:00')).toBe('19/12');
  });

  it('chữ cái đầu lấy từ TÊN, không phải họ', () => {
    expect(initialOf('Nguyễn Thị An')).toBe('A');
    expect(initialOf('  Phan Văn Nam ')).toBe('N');
  });

  /** Biên là chỗ hay sai nhất: `>=` hay `>`. */
  it('tông điểm đúng ở từng biên ngưỡng', () => {
    expect(scoreTone(8, T)).toBe('success');
    expect(scoreTone(7.9, T)).toBe('neutral');
    expect(scoreTone(6.5, T)).toBe('neutral');
    expect(scoreTone(6.4, T)).toBe('danger');
    expect(scoreTone(null, T)).toBe('muted');
  });

  it('tông hoàn thành đúng ở từng biên ngưỡng', () => {
    expect(completionTone(80, T)).toBe('success');
    expect(completionTone(79, T)).toBe('brand');
    expect(completionTone(60, T)).toBe('brand');
    expect(completionTone(59, T)).toBe('warning');
    expect(completionTone(40, T)).toBe('warning');
    expect(completionTone(39, T)).toBe('danger');
  });

  it('ngưỡng đọc từ tham số — backend đổi ngưỡng thì tông đổi theo', () => {
    const strict = { ...T, score: { good: 9, pass: 7 } };
    expect(scoreTone(8, T)).toBe('success');
    expect(scoreTone(8, strict)).toBe('neutral');
  });
});
