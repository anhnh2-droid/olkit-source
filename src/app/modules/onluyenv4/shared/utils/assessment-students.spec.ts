import { describe, expect, it } from 'vitest';
import type { AssessmentStudentResult } from '../models/assessment.types';
import { averageCorrectRate, filterStudentResults, submissionRate } from './assessment-students';

const student = (
  name: string,
  submitted: boolean,
  correctRate: number,
): AssessmentStudentResult => ({
  id: name,
  name,
  initials: '',
  account: name.toLowerCase().replace(/\s+/g, '') + '@onluyen.vn',
  submitted,
  retakes: submitted ? 0 : null,
  score: submitted ? correctRate / 10 : null,
  answered: submitted ? 20 : null,
  totalQuestions: submitted ? 20 : null,
  correctRate,
});

const LIST = [
  student('Vũ Văn Thuận', true, 55),
  student('Mark Lee', false, 0),
  student('Bùi Minh Nghĩa', false, 0),
];

describe('assessment-students', () => {
  it('tìm theo tên không dấu', () => {
    expect(filterStudentResults(LIST, 'vu van', 'all').map((s) => s.name)).toEqual([
      'Vũ Văn Thuận',
    ]);
  });

  it('lọc đã nộp / chưa làm', () => {
    expect(filterStudentResults(LIST, '', 'submitted')).toHaveLength(1);
    expect(filterStudentResults(LIST, '', 'not-submitted')).toHaveLength(2);
  });

  it('trung bình tính cả học sinh chưa nộp (0%)', () => {
    expect(averageCorrectRate(LIST)).toBe(18);
    expect(averageCorrectRate([])).toBe(0);
  });

  it('tỉ lệ nộp bài, sĩ số 0 → 0', () => {
    expect(submissionRate(1, 5)).toBe(20);
    expect(submissionRate(0, 0)).toBe(0);
  });
});
