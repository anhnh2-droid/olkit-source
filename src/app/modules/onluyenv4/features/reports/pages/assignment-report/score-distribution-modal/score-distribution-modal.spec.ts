import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import type {
  AssignmentReportRow,
  ReportAttempt,
} from '../../../../../shared/models/assignment-report.types';
import { ScoreDistributionModal } from './score-distribution-modal';

const row: AssignmentReportRow = {
  assignment: {
    id: 'a1',
    classId: '10A1',
    subjectId: 'math',
    title: 'Ôn tập chương II',
    source: 'exam-bank',
    mode: { kind: 'practice', minutes: null },
    grading: 'manual',
    maxScore: 10,
    assignedAt: '2026-11-01T07:00:00',
    dueAt: '2026-11-05T23:59:00',
    studentIds: ['s1', 's2', 's3', 's4'],
    questionCount: null,
    retakeAllowed: false,
    bilingual: false,
  },
  assigned: 4,
  submitted: 3,
  notSubmitted: 1,
  graded: 2,
  pendingGrade: 1,
  averageScore: 7.5,
  deadline: 'expired',
  remainingMs: 0,
};

const attempts: ReportAttempt[] = [
  { assignmentId: 'a1', studentId: 's1', submittedAt: '2026-11-02T10:00:00', score: 6 },
  { assignmentId: 'a1', studentId: 's2', submittedAt: '2026-11-02T10:00:00', score: 9 },
  { assignmentId: 'a1', studentId: 's3', submittedAt: '2026-11-02T10:00:00', score: null },
];

describe('ScoreDistributionModal', () => {
  it('chỉ đếm bài có điểm; chờ chấm và chưa nộp không vào phổ', () => {
    const f = TestBed.createComponent(ScoreDistributionModal);
    f.componentRef.setInput('row', row);
    f.componentRef.setInput('attempts', attempts);
    f.detectChanges();
    const c = f.componentInstance;
    expect(c.bars().reduce((s, b) => s + b.count, 0)).toBe(2);
    expect(c.average()).toBe('7,5');
    expect(c.summary()).toBe('2 bài làm có điểm · lần làm gần nhất · chưa tính 1 bài chưa chấm');
    expect(c.bars()[9].aria).toBe('Từ 9 đến 10 điểm: 1 học sinh');
    expect(c.bars()[6].pct).toBeGreaterThan(0);
    expect(c.bars()[0].pct).toBe(0);
    // Figma 375:2627: trục Y tối thiểu 0–10, chia 5 nấc
    expect(c.yMax()).toBe(10);
    expect(c.yTicks()).toEqual([10, 8, 6, 4, 2, 0]);
  });

  it('chưa chọn bài thì không có cột', () => {
    const f = TestBed.createComponent(ScoreDistributionModal);
    f.componentRef.setInput('attempts', []);
    f.detectChanges();
    expect(f.componentInstance.bars()).toEqual([]);
  });
});
