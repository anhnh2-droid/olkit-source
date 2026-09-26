import { describe, expect, it } from 'vitest';
import {
  TEACHER_REPORT_CONTEXT,
  buildClassStudents,
  buildClassTasks,
  buildClassesReport,
  isWeak,
  rateStudent,
} from './teacher-report.data';

const CTX = TEACHER_REPORT_CONTEXT;
const SEM1 = 'sem_1';

/**
 * Dữ liệu giả phải KHỚP NHAU giữa các endpoint — con số ở biểu đồ khối phải
 * bằng con số khi mở chi tiết lớp. Lệch là màn trông như hỏng, và lỗi đó sẽ
 * bị đổ oan cho giao diện.
 */
describe('teacher-report.data', () => {
  it('đối chứng dương: đủ 8 lớp, 2 khối', () => {
    const r = buildClassesReport(SEM1);
    expect(r.classes).toHaveLength(8);
    expect(r.grades.map((g) => g.label)).toEqual(['Khối 10', 'Khối 11']);
  });

  it('sĩ số mỗi lớp khớp với context', () => {
    const r = buildClassesReport(SEM1);
    for (const c of CTX.classes) {
      expect(r.classes.find((x) => x.classId === c.id)?.studentCount).toBe(c.studentCount);
    }
  });

  it('tỉ lệ hoàn thành của lớp ở /classes bằng ở /tasks', () => {
    const all = buildClassesReport(SEM1);
    for (const c of all.classes) {
      expect(buildClassTasks(c.classId, SEM1).summary.completionPct).toBe(c.completionPct);
    }
  });

  it('mỗi nhiệm vụ đủ 20 cột phổ điểm, tổng cột bằng số bài nộp', () => {
    for (const t of buildClassTasks('cls_10a1', SEM1).tasks) {
      expect(t.scoreBins).toHaveLength(20);
      const sum = t.scoreBins.reduce((a, b) => a + b.studentCount, 0);
      expect(sum).toBe(t.submissionCount);
    }
  });

  it('nhiệm vụ chưa ai nộp có điểm null, không phải 0', () => {
    const tasks = CTX.periods.flatMap((p) =>
      CTX.classes.flatMap((c) => buildClassTasks(c.id, p.id).tasks),
    );
    for (const t of tasks.filter((x) => x.submissionCount === 0)) {
      expect(t.avgScore).toBeNull();
      expect(t.highScore).toBeNull();
    }
  });

  it('ba nhiệm vụ điểm thấp nhất đúng thứ tự tăng dần', () => {
    const r = buildClassTasks('cls_10a4', SEM1);
    const avgs = r.summary.lowestScoringTaskIds.map(
      (id) => r.tasks.find((t) => t.taskId === id)!.avgScore!,
    );
    expect(avgs.length).toBeLessThanOrEqual(CTX.thresholds.lowScoreTaskCount);
    expect(avgs).toEqual([...avgs].sort((a, b) => a - b));
  });

  it('cùng lớp cùng kỳ luôn ra cùng số — tải lại không nhảy', () => {
    expect(buildClassTasks('cls_11b2', 'year')).toEqual(buildClassTasks('cls_11b2', 'year'));
  });

  it('đổi kỳ thì số liệu đổi, nhưng TÊN học sinh giữ nguyên', () => {
    const q = { sort: 'name_asc' as const, weakOnly: false };
    const a = buildClassStudents('cls_10a2', 'sem_1', q).students;
    const b = buildClassStudents('cls_10a2', 'sem_2', q).students;
    expect(a.map((s) => s.name)).toEqual(b.map((s) => s.name));
    expect(a.map((s) => s.completionPct)).not.toEqual(b.map((s) => s.completionPct));
  });

  it('weakOnly chỉ giữ học sinh đúng điều kiện của hợp đồng', () => {
    const r = buildClassStudents('cls_10a4', SEM1, { sort: 'completion_asc', weakOnly: true });
    expect(r.students.length).toBeGreaterThan(0);
    expect(r.students.every(isWeak)).toBe(true);
    expect(r.meta.total).toBe(r.students.length);
  });

  it('completion_asc xếp yếu lên đầu, name_asc theo bảng chữ tiếng Việt', () => {
    const asc = buildClassStudents('cls_10a1', SEM1, {
      sort: 'completion_asc',
      weakOnly: false,
    }).students.map((s) => s.completionPct);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));

    const names = buildClassStudents('cls_10a1', SEM1, {
      sort: 'name_asc',
      weakOnly: false,
    }).students.map((s) => s.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'vi')));
  });

  it('xếp loại theo ngưỡng của context', () => {
    const t = CTX.thresholds;
    expect(rateStudent(0, null, t)).toBe('CHUA_LAM_BAI');
    expect(rateStudent(85, 8, t)).toBe('TOT');
    expect(rateStudent(85, 7.9, t)).toBe('DAT');
    expect(rateStudent(60, 9, t)).toBe('DAT');
    expect(rateStudent(59, 9, t)).toBe('CAN_CHU_Y');
  });
});
