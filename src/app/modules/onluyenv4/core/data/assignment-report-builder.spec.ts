import { buildAssignmentReport } from './assignment-report-builder';

const NOW = new Date('2026-11-10T09:00:00');

describe('assignment-report-builder', () => {
  const data = buildAssignmentReport(NOW);

  it('tất định: cùng mốc thời gian ra cùng dữ liệu', () => {
    expect(buildAssignmentReport(NOW)).toEqual(data);
  });

  it('mỗi (lớp, môn) có 10 bài; có bài còn hạn và bài đã hết hạn', () => {
    const pairs = data.classes.reduce((s, c) => s + c.subjectIds.length, 0);
    expect(data.assignments.length).toBe(pairs * 10);
    const due = data.assignments.map((a) => new Date(a.dueAt).getTime());
    expect(due.some((t) => t > NOW.getTime())).toBe(true);
    expect(due.some((t) => t <= NOW.getTime())).toBe(true);
  });

  it('không lần nộp nào sau hạn hay sau hiện tại; chỉ học sinh trong danh sách nhận', () => {
    const byId = new Map(data.assignments.map((a) => [a.id, a]));
    for (const at of data.attempts) {
      const a = byId.get(at.assignmentId)!;
      expect(a.studentIds).toContain(at.studentId);
      expect(at.submittedAt <= a.dueAt).toBe(true);
      expect(new Date(at.submittedAt).getTime()).toBeLessThanOrEqual(NOW.getTime());
    }
  });

  it('có bài với số HS được giao khác sĩ số (skipStudents)', () => {
    const sizes = new Set(
      data.assignments.filter((a) => a.classId === '10A1').map((a) => a.studentIds.length),
    );
    expect(sizes.size).toBeGreaterThan(1);
  });

  it('bài chấm tay có lượt chờ chấm (score null); bài tự động thì không', () => {
    const grading = new Map(data.assignments.map((a) => [a.id, a.grading]));
    const pending = data.attempts.filter((at) => at.score === null);
    expect(pending.length).toBeGreaterThan(0);
    expect(pending.every((at) => grading.get(at.assignmentId) === 'manual')).toBe(true);
  });
});
