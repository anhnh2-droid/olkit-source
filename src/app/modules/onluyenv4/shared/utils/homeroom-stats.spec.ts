import { describe, expect, it } from 'vitest';
import type {
  HomeroomAssignment,
  HomeroomStudent,
  HomeroomSubject,
  StudentSubmission,
  SubmissionStatus,
} from '../models/homeroom.types';
import {
  assignmentsInRange,
  completionBand,
  completionTiles,
  computeKpis,
  filterBySubmission,
  inRange,
  isComplete,
  pageInfo,
  pageOf,
  studentAssignmentRows,
  studentProgressRows,
  submissionCounts,
} from './homeroom-stats';

const student = (id: string, name: string): HomeroomStudent => ({
  id,
  classId: '6A1',
  name,
  initials: '',
  account: '',
  lastLoginMinutesAgo: null,
  parentCode: '',
  birthday: null,
});
const subjects: HomeroomSubject[] = [
  { id: 'math', name: 'Toán', shortName: 'Toán', teacher: 'Cô A' },
  { id: 'english', name: 'Tiếng Anh', shortName: 'Anh', teacher: 'Thầy B' },
];
const assignment = (
  id: string,
  subjectId: string,
  assignedAt: string,
  dueAt: string,
): HomeroomAssignment => ({
  id,
  subjectId,
  title: `Bài ${id}`,
  assignedAt,
  dueAt,
});

// 2 học sinh × 3 bài. An: nộp 1, quá hạn 1, còn hạn 1. Bình: nộp đủ (1 muộn).
const students = [student('an', 'Nguyễn Văn An'), student('binh', 'Trần Thanh Bình')];
const assignments = [
  assignment('m1', 'math', '2026-09-01', '2026-09-07'),
  assignment('m2', 'math', '2026-09-20', '2026-09-26'),
  assignment('e1', 'english', '2026-09-28', '2026-10-04'),
];
const sub = (
  studentId: string,
  assignmentId: string,
  status: SubmissionStatus,
  score: number | null = null,
): StudentSubmission => ({
  studentId,
  assignmentId,
  status,
  score,
});
const submissions = [
  sub('an', 'm1', 'submitted', 8),
  sub('an', 'm2', 'overdue'),
  sub('an', 'e1', 'pending'),
  sub('binh', 'm1', 'submitted', 9),
  sub('binh', 'm2', 'late', 7),
  sub('binh', 'e1', 'submitted', 10),
];

describe('homeroom-stats', () => {
  it('đối chứng dương: KPI theo công thức thiết kế', () => {
    const kpis = computeKpis(students, assignments, submissions);
    // 3 bài × 2 HS = 6 lượt; chưa nộp 2 (gồm 1 quá hạn) → nộp 4/6 = 67%
    expect(kpis).toEqual({
      assignmentCount: 3,
      subjectCount: 2,
      studentCount: 2,
      submitRatePct: 67,
      pendingCount: 2,
      overdueCount: 1,
    });
  });

  it('KPI không chia cho 0 khi khoảng ngày không có bài', () => {
    expect(computeKpis(students, [], submissions).submitRatePct).toBe(0);
  });

  it('khoảng ngày tính cả hai đầu, lọc theo NGÀY GIAO', () => {
    const range = { from: '2026-09-20', to: '2026-09-28' };
    expect(inRange('2026-09-20', range)).toBe(true);
    expect(inRange('2026-09-29', range)).toBe(false);
    expect(assignmentsInRange(assignments, range).map((a) => a.id)).toEqual(['m2', 'e1']);
  });

  it('bảng học sinh × môn: đếm nộp/giao, xếp theo quá hạn nhiều nhất', () => {
    const rows = studentProgressRows(students, subjects, assignments, submissions);
    expect(rows.map((r) => r.student.id)).toEqual(['an', 'binh']);
    expect(rows[0].bySubject).toEqual([
      { subjectId: 'math', submitted: 1, assigned: 2 },
      { subjectId: 'english', submitted: 0, assigned: 1 },
    ]);
    expect(rows[0].pending).toBe(2);
    expect(rows[0].overdue).toBe(1);
    // Nộp muộn vẫn tính là đã nộp
    expect(rows[1].bySubject[0]).toEqual({ subjectId: 'math', submitted: 2, assigned: 2 });
    expect(isComplete(rows[1].bySubject[0])).toBe(true);
    expect(isComplete(rows[0].bySubject[0])).toBe(false);
  });

  it('dải hoàn thành đúng ngưỡng 90 · 75 · 50', () => {
    expect([100, 90, 89, 75, 74, 50, 49, 0].map(completionBand)).toEqual([
      'excellent',
      'excellent',
      'good',
      'good',
      'improve',
      'improve',
      'weak',
      'weak',
    ]);
  });

  it('ô Tổng hợp nhanh: làm nhiều lên đầu, thiếu và quá hạn đúng', () => {
    const tiles = completionTiles(students, assignments, submissions);
    expect(tiles.map((t) => [t.student.id, t.done, t.total, t.missing, t.overdue, t.band])).toEqual(
      [
        ['binh', 3, 3, 0, 0, 'excellent'],
        ['an', 1, 3, 2, 1, 'weak'],
      ],
    );
  });

  it('bài của một học sinh theo hạn nộp, kèm môn và điểm', () => {
    const rows = studentAssignmentRows('an', subjects, assignments, submissions);
    expect(rows.map((r) => [r.assignment.id, r.subject.name, r.status, r.score])).toEqual([
      ['m1', 'Toán', 'submitted', 8],
      ['m2', 'Toán', 'overdue', null],
      ['e1', 'Tiếng Anh', 'pending', null],
    ]);
  });

  it('lọc chưa nộp / đã nộp và đếm cho nút lọc', () => {
    const rows = studentAssignmentRows('an', subjects, assignments, submissions);
    expect(submissionCounts(rows)).toEqual({ all: 3, pending: 2, submitted: 1 });
    expect(filterBySubmission(rows, 'pending').map((r) => r.assignment.id)).toEqual(['m2', 'e1']);
    expect(filterBySubmission(rows, 'submitted').map((r) => r.assignment.id)).toEqual(['m1']);
    expect(filterBySubmission(rows, 'all').length).toBe(3);
  });

  it('phân trang và dòng "Hiển thị x–y trên n"', () => {
    const items = Array.from({ length: 37 }, (_, i) => i);
    expect(pageOf(items, 4, 10)).toEqual([30, 31, 32, 33, 34, 35, 36]);
    expect(pageInfo(1, 10, 37, 'học sinh')).toBe('Hiển thị 1–10 trên 37 học sinh');
    expect(pageInfo(4, 10, 37, 'học sinh')).toBe('Hiển thị 31–37 trên 37 học sinh');
    expect(pageInfo(1, 10, 0, 'bài')).toBe('Không có bài');
  });
});
