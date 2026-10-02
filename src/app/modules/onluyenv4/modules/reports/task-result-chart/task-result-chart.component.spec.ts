import { describe, expect, it } from 'vitest';
import { TaskPoint, scoreSegments } from './task-result-chart.component';

const p = (avgScore: number | null): TaskPoint => ({
  code: 'NV',
  dueLabel: '1/9',
  completionPct: 50,
  avgScore,
  avgLabel: '',
  title: '',
});

describe('scoreSegments', () => {
  it('dãy liền cho một đoạn, x ở giữa cột, y = 100 − điểm × 10', () => {
    expect(scoreSegments([p(8), p(6)])).toEqual(['25.00,20.00 75.00,40.00']);
  });

  /** Vẽ null ở 0 thì đường cắm xuống đáy — trông như cả lớp 0 điểm. */
  it('nhiệm vụ chưa có điểm NGẮT đường thành hai đoạn', () => {
    const segs = scoreSegments([p(7), p(7), p(null), p(5), p(5)]);
    expect(segs).toHaveLength(2);
    expect(segs.join(' ')).not.toContain(',100.00');
  });

  it('toàn null thì không có đoạn nào', () => {
    expect(scoreSegments([p(null), p(null)])).toEqual([]);
  });
});
