import type {
  AssignmentDetailRow,
  ReportAssignment,
  ReportAttempt,
  ReportStudent,
} from '../models/assignment-report.types';
import {
  assignmentRow,
  assignmentsInScope,
  averageCorrectPct,
  computeReportKpis,
  detailCounts,
  detailRows,
  sortDetailRowsByName,
  filterDetailRows,
  questionStats,
  latestAttempts,
  percentFloor,
  remainingLabel,
  scoreDistribution,
  sortStudentRows,
  studentRows,
  tabCounts,
} from './assignment-report-stats';

const NOW = new Date('2026-11-10T09:00:00');

function assignment(over: Partial<ReportAssignment> = {}): ReportAssignment {
  return {
    id: 'a1',
    classId: '10A1',
    subjectId: 'math',
    title: 'Bài 1',
    source: 'question-bank',
    mode: { kind: 'practice', minutes: null },
    grading: 'auto',
    maxScore: 10,
    assignedAt: '2026-11-01T07:00:00',
    dueAt: '2026-11-05T23:59:00',
    studentIds: Array.from({ length: 10 }, (_, i) => `s${i + 1}`),
    questionCount: null,
    retakeAllowed: false,
    bilingual: false,
    ...over,
  };
}

function attempt(
  studentId: string,
  submittedAt: string,
  score: number | null,
  assignmentId = 'a1',
): ReportAttempt {
  return { assignmentId, studentId, submittedAt, score };
}

describe('assignment-report-stats', () => {
  it('percentFloor: cắt phần lẻ, mẫu số 0 là null (hiện "—")', () => {
    expect(percentFloor(341, 400)).toBe(85); // 85,25 %
    expect(percentFloor(2, 3)).toBe(66); // 66,67 % — cắt, không làm tròn lên 67
    expect(percentFloor(0, 0)).toBeNull();
  });

  it('làm lại vẫn là MỘT lượt nộp, điểm lấy lần gần nhất', () => {
    const atts = [
      attempt('s1', '2026-11-02T10:00:00', 4),
      attempt('s1', '2026-11-03T10:00:00', 8),
      attempt('s2', '2026-11-02T10:00:00', 6),
    ];
    expect(latestAttempts(atts, 'a1').get('s1')?.score).toBe(8);
    const row = assignmentRow(assignment(), atts, NOW);
    expect(row.submitted).toBe(2);
    expect(row.notSubmitted).toBe(8);
    expect(row.averageScore).toBe(7); // (8 + 6) / 2 — không tính lần 4 điểm
  });

  it('lần gần nhất đang chờ chấm thì loại khỏi điểm, KHÔNG lấy điểm lần trước thay thế', () => {
    const atts = [
      attempt('s1', '2026-11-02T10:00:00', 9),
      attempt('s1', '2026-11-03T10:00:00', null),
    ];
    const row = assignmentRow(assignment({ grading: 'manual' }), atts, NOW);
    expect(row.submitted).toBe(1);
    expect(row.pendingGrade).toBe(1);
    expect(row.graded).toBe(0);
    expect(row.averageScore).toBeNull();
  });

  it('chưa nộp / chờ chấm không thành 0; điểm 0 đã chấm vẫn tính', () => {
    const atts = [
      attempt('s1', '2026-11-02T10:00:00', 0),
      attempt('s2', '2026-11-02T10:00:00', 10),
    ];
    const row = assignmentRow(assignment(), atts, NOW);
    expect(row.averageScore).toBe(5);
    const dist = scoreDistribution(assignment(), atts);
    expect(dist.bins[0].count).toBe(1); // 0 điểm vào cột 0–<1
    expect(dist.bins[9].count).toBe(1); // 10 điểm vào cột cuối 9–10
    expect(dist.scoredCount).toBe(2);
    expect(dist.notSubmittedCount).toBe(8);
    expect(dist.bins.reduce((s, b) => s + b.count, 0)).toBe(dist.scoredCount);
  });

  it('điểm biên 1,0 vào cột 1–<2, không đếm hai lần', () => {
    const dist = scoreDistribution(assignment(), [attempt('s1', '2026-11-02T10:00:00', 1)]);
    expect(dist.bins[0].count).toBe(0);
    expect(dist.bins[1].count).toBe(1);
  });

  it('quy điểm về thang 10 trước khi tính trung bình', () => {
    const atts = [attempt('s1', '2026-11-02T10:00:00', 50)];
    expect(assignmentRow(assignment({ maxScore: 100 }), atts, NOW).averageScore).toBe(5);
  });

  it('ví dụ bàn giao: 10 lượt đã đến hạn, 7 nộp (2 chờ chấm), 3 chưa nộp', () => {
    const atts = [
      ...['s1', 's2', 's3', 's4', 's5'].map((s) => attempt(s, '2026-11-02T10:00:00', 7)),
      attempt('s6', '2026-11-02T10:00:00', null),
      attempt('s7', '2026-11-02T10:00:00', null),
      attempt('s7', '2026-11-01T10:00:00', 5), // lần làm cũ hơn — không tạo thêm lượt
    ];
    const row = assignmentRow(assignment({ grading: 'manual' }), atts, NOW);
    expect(row.deadline).toBe('expired');
    expect(row.submitted).toBe(7);
    expect(row.notSubmitted).toBe(3);
    expect(row.pendingGrade).toBe(2);
    expect(row.graded).toBe(5);
  });

  it('KPI gộp nhiều bài = tổng tử ÷ tổng mẫu, không trung bình tỉ lệ', () => {
    const a = assignment({ id: 'a', studentIds: ['s1', 's2'] });
    const b = assignment({ id: 'b', studentIds: Array.from({ length: 98 }, (_, i) => `t${i}`) });
    const atts = [
      attempt('s1', '2026-11-02T10:00:00', 7, 'a'),
      attempt('s2', '2026-11-02T10:00:00', 7, 'a'),
    ];
    const kpis = computeReportKpis([assignmentRow(a, atts, NOW), assignmentRow(b, atts, NOW)]);
    // TB tỉ lệ từng bài sẽ là (100 % + 0 %) / 2 = 50 % — sai; đúng là 2 / 100.
    expect(kpis.submitRatePct).toBe(2);
    expect(kpis.assignedTurns).toBe(100);
  });

  it('lọc theo HẠN NỘP trong khoảng, hai đầu đều tính', () => {
    const list = [
      assignment({ id: 'in-start', dueAt: '2026-11-01T08:00:00' }),
      assignment({ id: 'in-end', dueAt: '2026-11-30T23:59:00' }),
      assignment({ id: 'out', dueAt: '2026-12-01T00:10:00' }),
      assignment({ id: 'other-class', classId: '10A2' }),
    ];
    const ids = assignmentsInScope(list, '10A1', 'math', {
      from: '2026-11-01',
      to: '2026-11-30',
    }).map((a) => a.id);
    expect(ids.sort()).toEqual(['in-end', 'in-start']);
  });

  it('tab: còn hạn / đã hết hạn / cần chấm', () => {
    const open = assignmentRow(assignment({ id: 'o', dueAt: '2026-11-12T23:59:00' }), [], NOW);
    const pending = assignmentRow(
      assignment({ id: 'p', grading: 'manual' }),
      [attempt('s1', '2026-11-02T10:00:00', null, 'p')],
      NOW,
    );
    expect(tabCounts([open, pending])).toEqual({ all: 2, open: 1, expired: 1, grading: 1 });
  });

  it('bảng học sinh: Hoàn thành ⌊⌋, "—" luôn ở cuối, bằng nhau thì tên A–Z', () => {
    const students: ReportStudent[] = [
      { id: 's1', classId: '10A1', name: 'Bình', account: 'b' },
      { id: 's2', classId: '10A1', name: 'An', account: 'a' },
      { id: 'x', classId: '10A1', name: 'Không được giao', account: 'x' },
    ];
    const list = [
      assignment({ id: 'a', studentIds: ['s1', 's2'] }),
      assignment({ id: 'b', studentIds: ['s1', 's2'] }),
    ];
    const atts = [
      attempt('s1', '2026-11-02T10:00:00', 6, 'a'),
      attempt('s2', '2026-11-02T10:00:00', 8, 'b'),
    ];
    const rows = studentRows(students, list, atts);
    expect(rows.map((r) => r.completionPct)).toEqual([50, 50, null]);
    const asc = sortStudentRows(rows, 'completion', 'asc').map((r) => r.student.name);
    expect(asc).toEqual(['An', 'Bình', 'Không được giao']);
    const desc = sortStudentRows(rows, 'completion', 'desc').map((r) => r.student.name);
    expect(desc[2]).toBe('Không được giao');
    expect(sortStudentRows(rows, 'score', 'desc').map((r) => r.averageScore)).toEqual([8, 6, null]);
  });

  it('nhãn thời gian còn lại', () => {
    expect(remainingLabel(0)).toBe('Đã hết hạn');
    expect(remainingLabel(15 * 3_600_000 + 5 * 60_000)).toBe('Còn 15 giờ');
    expect(remainingLabel(39 * 3_600_000)).toBe('Còn 1 ngày 15 giờ');
    expect(remainingLabel(40 * 60_000)).toBe('Còn 40 phút');
  });

  describe('Chi tiết bài tập', () => {
    const students: ReportStudent[] = [
      { id: 's1', classId: '10A1', name: 'Vũ Văn Thuận', account: 'thuanvv@onluyen.vn' },
      { id: 's2', classId: '10A1', name: 'Đỗ Ngọc Anh', account: 'anhdn@onluyen.vn' },
      { id: 's3', classId: '10A1', name: 'Mark Lee', account: 'leem@onluyen.vn' },
    ];
    const a = assignment({ studentIds: ['s1', 's2', 's3'], questionCount: 4 });
    const atts: ReportAttempt[] = [
      {
        ...attempt('s1', '2026-11-02T10:00:00', 2),
        answers: ['wrong', 'wrong', 'wrong', 'correct'],
      },
      {
        ...attempt('s1', '2026-11-03T10:00:00', 7.5),
        answers: ['correct', 'correct', 'partial', 'skipped'],
      },
      {
        ...attempt('s2', '2026-11-02T10:00:00', 5),
        answers: ['correct', 'wrong', 'correct', 'wrong'],
      },
    ];

    it('chưa nộp → "—" ở mọi cột số; làm lại = số lần nộp − 1; lấy lần gần nhất', () => {
      const rows = detailRows(a, students, atts);
      const [thuan, anh, mark] = rows;
      expect(thuan).toMatchObject({
        status: 'done',
        retakes: 1,
        score: 7.5,
        answered: 3,
        correctPct: 50,
      });
      expect(anh).toMatchObject({ status: 'done', retakes: 0, correctPct: 50 });
      expect(mark).toMatchObject({
        status: 'not-submitted',
        retakes: null,
        score: null,
        answered: null,
        correctPct: null,
      });
    });

    it('TB tỉ lệ đúng chỉ trên bài đã nộp — không coi chưa nộp là 0 %', () => {
      // (50 + 50) / 2 = 50; nếu tính Mark là 0 thì sai thành 33.
      expect(averageCorrectPct(detailRows(a, students, atts))).toBe(50);
      expect(averageCorrectPct([])).toBeNull();
    });

    it('thống kê theo câu dùng lần nộp gần nhất; tổng mỗi câu = số em có dữ liệu', () => {
      const q = questionStats(a, atts);
      expect(q).toHaveLength(4);
      expect(q[0]).toMatchObject({ correct: 2, wrong: 0, total: 2 });
      expect(q[2]).toMatchObject({ correct: 1, partial: 1, total: 2 });
      expect(q[3]).toMatchObject({ skipped: 1, wrong: 1, total: 2 });
      expect(questionStats(assignment({ questionCount: null }), atts)).toEqual([]);
    });

    it('bài chấm tay chưa chấm → "Chờ chấm", không có điểm', () => {
      const m = assignment({ id: 'm', grading: 'manual', studentIds: ['s1'] });
      const [row] = detailRows(m, students, [attempt('s1', '2026-11-02T10:00:00', null, 'm')]);
      expect(row).toMatchObject({ status: 'pending', score: null, answered: null });
    });

    it('lọc trạng thái + tìm không dấu', () => {
      const rows = detailRows(a, students, atts);
      expect(detailCounts(rows)).toEqual({ all: 3, done: 2, pending: 0, 'not-submitted': 1 });
      expect(filterDetailRows(rows, 'not-submitted', '').map((r) => r.student.id)).toEqual(['s3']);
      expect(filterDetailRows(rows, 'all', 'thuan').map((r) => r.student.id)).toEqual(['s1']);
      expect(filterDetailRows(rows, 'all', 'DO NGOC').map((r) => r.student.id)).toEqual(['s2']);
    });
  });

  it('sortDetailRowsByName: xếp theo tên gọi kiểu Việt, không đổi mảng gốc', () => {
    const mk = (name: string) => ({ student: { id: name, name } }) as AssignmentDetailRow;
    const rows = [mk('Trần Quang Trung'), mk('Bùi Minh Nghĩa'), mk('Mark Lee'), mk('Lê Minh Anh')];
    expect(sortDetailRowsByName(rows).map((r) => r.student.name)).toEqual([
      'Lê Minh Anh',
      'Mark Lee',
      'Bùi Minh Nghĩa',
      'Trần Quang Trung',
    ]);
    expect(rows[0].student.name).toBe('Trần Quang Trung');
  });
});
