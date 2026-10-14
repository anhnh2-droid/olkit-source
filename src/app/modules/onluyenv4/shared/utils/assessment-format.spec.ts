import { describe, expect, it } from 'vitest';
import { formatAssessmentTime, formatRatio } from './assessment-format';

describe('assessment-format', () => {
  it('formatAssessmentTime đệm số 0 cho ngày, tháng, giờ, phút', () => {
    expect(formatAssessmentTime(new Date(2026, 8, 6, 7, 5))).toBe('06/09/2026, 07:05');
    expect(formatAssessmentTime(new Date(2026, 11, 31, 16, 55))).toBe('31/12/2026, 16:55');
  });

  it('formatRatio', () => {
    expect(formatRatio(1, 5)).toBe('1/5');
  });
});
