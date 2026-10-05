import type {
  CompletionBand,
  CompletionTile,
  DateRangeKeys,
  HomeroomAssignment,
  HomeroomKpis,
  HomeroomStudent,
  HomeroomSubject,
  StudentAssignmentRow,
  StudentProgressRow,
  StudentSubmission,
  SubmissionFilter,
  SubmissionStatus,
} from '../models/homeroom.types';

/**
 * Số liệu màn Lớp chủ nhiệm — hàm thuần, chỉ đọc dữ liệu được truyền vào.
 *
 * Mọi con số của 4 thẻ KPI, bảng học sinh × môn, popup Tổng hợp nhanh và màn
 * một học sinh đều suy từ CÙNG danh sách bài + bài nộp, nên "Nguyễn Văn An
 * chưa nộp 9 bài" ở bảng luôn khớp số bài "Chưa nộp" khi mở trang của em.
 */

const DONE: ReadonlySet<SubmissionStatus> = new Set(['submitted', 'late']);

/** Đã nộp (đúng hạn hoặc muộn). */
export function isDone(status: SubmissionStatus): boolean {
  return DONE.has(status);
}

/** Ngày nằm trong khoảng — hai đầu tính cả. */
export function inRange(key: string, range: DateRangeKeys): boolean {
  return key >= range.from && key <= range.to;
}

/** Bài GIAO trong khoảng ngày. */
export function assignmentsInRange(
  assignments: readonly HomeroomAssignment[],
  range: DateRangeKeys,
): HomeroomAssignment[] {
  return assignments.filter((a) => inRange(a.assignedAt, range));
}

/** Bảng tra `studentId|assignmentId` → bài nộp. */
export function submissionIndex(
  submissions: readonly StudentSubmission[],
): Map<string, StudentSubmission> {
  return new Map(submissions.map((s) => [`${s.studentId}|${s.assignmentId}`, s]));
}

function statusOf(
  index: Map<string, StudentSubmission>,
  studentId: string,
  assignmentId: string,
): StudentSubmission | undefined {
  return index.get(`${studentId}|${assignmentId}`);
}

const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

/**
 * Bốn thẻ KPI.
 *
 * Theo công thức của thiết kế (Figma `79:8985`): tổng lượt = số bài × sĩ số;
 * lượt chưa nộp GỒM CẢ lượt quá hạn; tỉ lệ nộp = (tổng lượt − lượt chưa nộp)
 * ÷ tổng lượt.
 */
export function computeKpis(
  students: readonly HomeroomStudent[],
  assignments: readonly HomeroomAssignment[],
  submissions: readonly StudentSubmission[],
): HomeroomKpis {
  const index = submissionIndex(submissions);
  let pendingCount = 0;
  let overdueCount = 0;
  for (const student of students) {
    for (const a of assignments) {
      const status = statusOf(index, student.id, a.id)?.status ?? 'pending';
      if (!isDone(status)) pendingCount++;
      if (status === 'overdue') overdueCount++;
    }
  }
  const total = assignments.length * students.length;
  return {
    assignmentCount: assignments.length,
    subjectCount: new Set(assignments.map((a) => a.subjectId)).size,
    studentCount: students.length,
    submitRatePct: pct(total - pendingCount, total),
    pendingCount,
    overdueCount,
  };
}

/** Ô "nộp/giao" đủ bài → tô xanh; thiếu dù một bài → tô đỏ. */
export function isComplete(p: { submitted: number; assigned: number }): boolean {
  return p.submitted === p.assigned;
}

/**
 * Dòng bảng Báo cáo bài tập: học sinh × môn.
 *
 * Sắp theo số bài QUÁ HẠN giảm dần (ghi chú của thiết kế: "Học sinh xếp theo
 * số bài quá hạn"), bằng nhau thì theo số bài chưa nộp, rồi theo tên.
 */
export function studentProgressRows(
  students: readonly HomeroomStudent[],
  subjects: readonly HomeroomSubject[],
  assignments: readonly HomeroomAssignment[],
  submissions: readonly StudentSubmission[],
): StudentProgressRow[] {
  const index = submissionIndex(submissions);
  return students
    .map((student) => {
      let pending = 0;
      let overdue = 0;
      const bySubject = subjects.map((subject) => {
        const ofSubject = assignments.filter((a) => a.subjectId === subject.id);
        let submitted = 0;
        for (const a of ofSubject) {
          const status = statusOf(index, student.id, a.id)?.status ?? 'pending';
          if (isDone(status)) submitted++;
          else pending++;
          if (status === 'overdue') overdue++;
        }
        return { subjectId: subject.id, submitted, assigned: ofSubject.length };
      });
      return { student, bySubject, pending, overdue };
    })
    .sort(
      (a, b) =>
        b.overdue - a.overdue ||
        b.pending - a.pending ||
        a.student.name.localeCompare(b.student.name, 'vi'),
    );
}

/** Dải hoàn thành: ≥ 90 tốt · 75–89 khá · 50–74 cần cải thiện · < 50 cần cố gắng. */
export function completionBand(percent: number): CompletionBand {
  if (percent >= 90) return 'excellent';
  if (percent >= 75) return 'good';
  if (percent >= 50) return 'improve';
  return 'weak';
}

/** Ô học sinh popup Tổng hợp nhanh — làm nhiều bài nhất lên đầu. */
export function completionTiles(
  students: readonly HomeroomStudent[],
  assignments: readonly HomeroomAssignment[],
  submissions: readonly StudentSubmission[],
): CompletionTile[] {
  const index = submissionIndex(submissions);
  return students
    .map((student) => {
      let done = 0;
      let overdue = 0;
      for (const a of assignments) {
        const status = statusOf(index, student.id, a.id)?.status ?? 'pending';
        if (isDone(status)) done++;
        if (status === 'overdue') overdue++;
      }
      const total = assignments.length;
      return {
        student,
        done,
        total,
        missing: total - done,
        overdue,
        band: completionBand(pct(done, total)),
      };
    })
    .sort((a, b) => b.done - a.done || a.student.name.localeCompare(b.student.name, 'vi'));
}

/** Bài của MỘT học sinh, theo hạn nộp tăng dần. */
export function studentAssignmentRows(
  studentId: string,
  subjects: readonly HomeroomSubject[],
  assignments: readonly HomeroomAssignment[],
  submissions: readonly StudentSubmission[],
): StudentAssignmentRow[] {
  const index = submissionIndex(submissions);
  const subjectById = new Map(subjects.map((s) => [s.id, s]));
  return assignments
    .flatMap((assignment) => {
      const subject = subjectById.get(assignment.subjectId);
      if (!subject) return [];
      const sub = statusOf(index, studentId, assignment.id);
      return [{ assignment, subject, status: sub?.status ?? 'pending', score: sub?.score ?? null }];
    })
    .sort(
      (a, b) =>
        a.assignment.dueAt.localeCompare(b.assignment.dueAt) ||
        a.assignment.title.localeCompare(b.assignment.title, 'vi'),
    );
}

/** Lọc theo trạng thái nộp: tất cả · chưa nộp (gồm quá hạn) · đã nộp (gồm muộn). */
export function filterBySubmission(
  rows: readonly StudentAssignmentRow[],
  filter: SubmissionFilter,
): StudentAssignmentRow[] {
  if (filter === 'all') return [...rows];
  return rows.filter((r) => isDone(r.status) === (filter === 'submitted'));
}

/** Số bài cho ba nút lọc "Tất cả (81) · Chưa nộp (23) · Đã nộp (58)". */
export function submissionCounts(
  rows: readonly StudentAssignmentRow[],
): Record<SubmissionFilter, number> {
  const submitted = rows.filter((r) => isDone(r.status)).length;
  return { all: rows.length, pending: rows.length - submitted, submitted };
}

/** Một trang của danh sách (trang đếm từ 1). */
export function pageOf<T>(items: readonly T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

/** "Hiển thị 1–10 trên 37 học sinh". */
export function pageInfo(page: number, pageSize: number, total: number, unit: string): string {
  if (!total) return `Không có ${unit}`;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return `Hiển thị ${from}–${to} trên ${total} ${unit}`;
}
