import { describe, expect, it } from 'vitest';
import type { AssessmentClass, AssessmentTask } from '../models/assessment.types';
import {
  filterAssessmentClasses,
  gradeOptions,
  isOverdue,
  matchesStatus,
  needsGrading,
} from './assessment-filter';

const NOW = new Date(2026, 9, 14, 9, 0);
const HOUR = 3_600_000;

function task(id: string, title: string, dueInHours: number, extra: Partial<AssessmentTask> = {}) {
  return {
    id,
    title,
    source: 'library',
    sourceLabel: 'Thư viện câu hỏi',
    assignedAt: new Date(NOW.getTime() - 24 * HOUR),
    dueAt: new Date(NOW.getTime() + dueInHours * HOUR),
    submitted: 2,
    total: 5,
    graded: null,
    durationMinutes: null,
    questionCount: 20,
    retake: false,
    bilingual: false,
    audience: 'all',
    showResult: 'after-submit',
    ...extra,
  } satisfies AssessmentTask;
}

const CLASSES: AssessmentClass[] = [
  {
    id: 'a',
    name: '12-T',
    grade: 12,
    subject: 'Toán',
    tasks: [
      task('open', 'Hàm số bậc ba', 5),
      task('late', 'Đạo hàm', -5),
      task('grade', 'Tự luận tích phân', 5, { graded: 1 }),
    ],
  },
  { id: 'b', name: '5-A', grade: 5, subject: 'Toán', tasks: [task('b1', 'Phân số', 5)] },
  { id: 'empty', name: '6-A', grade: 6, subject: 'Địa lí', tasks: [] },
];

const NONE = { query: '', status: null, grade: null };

describe('assessment-filter', () => {
  it('isOverdue so hạn nộp với mốc hiện tại', () => {
    expect(isOverdue(task('x', 'x', -1), NOW)).toBe(true);
    expect(isOverdue(task('x', 'x', 1), NOW)).toBe(false);
  });

  it('needsGrading chỉ đúng với bài chấm tay còn bài chưa chấm', () => {
    expect(needsGrading(task('x', 'x', 1))).toBe(false);
    expect(needsGrading(task('x', 'x', 1, { graded: 1 }))).toBe(true);
    expect(needsGrading(task('x', 'x', 1, { graded: 2 }))).toBe(false);
  });

  it('matchesStatus: null nhận mọi bài', () => {
    expect(matchesStatus(task('x', 'x', -1), null, NOW)).toBe(true);
  });

  it('không lọc gì: giữ nguyên mọi lớp, kể cả lớp chưa giao bài', () => {
    expect(filterAssessmentClasses(CLASSES, NONE, NOW).map((c) => c.id)).toEqual([
      'a',
      'b',
      'empty',
    ]);
  });

  it('từ khoá không phân biệt dấu, bỏ cột không còn thẻ', () => {
    const out = filterAssessmentClasses(CLASSES, { ...NONE, query: 'dao ham' }, NOW);
    expect(out.map((c) => c.id)).toEqual(['a']);
    expect(out[0].tasks.map((t) => t.id)).toEqual(['late']);
  });

  it('trạng thái Hết hạn / Cần chấm lọc thẻ', () => {
    const closed = filterAssessmentClasses(CLASSES, { ...NONE, status: 'closed' }, NOW);
    expect(closed.flatMap((c) => c.tasks.map((t) => t.id))).toEqual(['late']);
    const grading = filterAssessmentClasses(CLASSES, { ...NONE, status: 'needs-grading' }, NOW);
    expect(grading.flatMap((c) => c.tasks.map((t) => t.id))).toEqual(['grade']);
  });

  it('khối lọc cột, không bỏ lớp rỗng khi không lọc thẻ', () => {
    expect(filterAssessmentClasses(CLASSES, { ...NONE, grade: 6 }, NOW).map((c) => c.id)).toEqual([
      'empty',
    ]);
  });

  it('không lớp nào khớp → mảng rỗng', () => {
    expect(filterAssessmentClasses(CLASSES, { ...NONE, query: 'không có' }, NOW)).toEqual([]);
  });

  it('gradeOptions: khối duy nhất, lớn → nhỏ', () => {
    expect(gradeOptions(CLASSES)).toEqual([12, 6, 5]);
  });
});
