import { describe, expect, it } from 'vitest';
import { TestStatus } from '../../../../data/api.types';
import { testStatusView } from './test-status';

describe('testStatusView', () => {
  it('ba trạng thái chính ra ba việc khác nhau', () => {
    expect(testStatusView(TestStatus.Todo).action).toBe('start');
    expect(testStatusView(TestStatus.Doing).action).toBe('resume');
    expect(testStatusView(TestStatus.Finish).action).toBe('result');
  });

  it('đang chấm (4, 6, 7) vẫn là "Đã làm" — bài đã nộp', () => {
    for (const s of [TestStatus.CheckPoint, TestStatus.RetryCheckPoint, TestStatus.CheckpointAi]) {
      expect(testStatusView(s).label).toBe('Đã làm');
    }
  });

  it('làm lại từ đầu và chưa mở là "Chưa làm"', () => {
    expect(testStatusView(TestStatus.BackStart).label).toBe('Chưa làm');
    expect(testStatusView(TestStatus.NotYetStart).label).toBe('Chưa làm');
  });
});
