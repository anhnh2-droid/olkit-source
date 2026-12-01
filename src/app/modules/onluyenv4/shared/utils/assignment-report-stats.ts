import type {
  AssignmentDetailRow,
  AssignmentReportKpis,
  AssignmentReportRow,
  AssignmentTab,
  DateRangeFilterKeys,
  DetailFilter,
  DetailStatus,
  ReportAssignment,
  ReportAttempt,
  QuestionStat,
  ReportStudent,
  ScoreBin,
  ScoreDistribution,
  SortDirection,
  StudentReportRow,
  StudentSortKey,
} from '../models/assignment-report.types';
import { toDateKey } from './homeroom-query';

/**
 * Số liệu Báo cáo thống kê bài tập GVBM — hàm THUẦN, mọi khối của màn G01
 * (thẻ KPI, bảng học sinh, danh sách bài, file Excel) đều đi qua đây nên luôn
 * cùng một phạm vi và khớp nhau.
 *
 * Quy tắc lấy từ ghi chú trong Figma (đọc 10/11/2026):
 * - `618:1923`: phạm vi = bài của Môn + Lớp đang lọc có HẠN NỘP trong khoảng
 *   Thời gian; Đã nộp = có ≥ 1 lần nộp (làm lại vẫn đếm 1);
 *   Hoàn thành = ⌊Đã nộp ÷ Được giao × 100⌋ %; Điểm TB = TB cộng các bài đã có
 *   điểm, quy thang 10, lấy lần làm gần nhất; chờ chấm / chưa nộp không tính.
 * - `442:27207` (phổ điểm): lấy lần nộp gần nhất; lần đó chưa chấm xong thì
 *   chưa đưa vào phổ; chưa nộp không quy thành 0; đã chấm 0 điểm vẫn vào cột
 *   0–<1; Điểm TB = tổng điểm trong phổ ÷ số học sinh tương ứng.
 *
 * Tỉ lệ gộp nhiều bài = tổng tử ÷ tổng mẫu, KHÔNG trung bình cộng tỉ lệ từng bài.
 */

/** Hạn nộp nằm trong khoảng (so theo NGÀY địa phương, hai đầu đều tính). */
export function inDueRange(a: ReportAssignment, range: DateRangeFilterKeys): boolean {
  const key = toDateKey(new Date(a.dueAt));
  return key >= range.from && key <= range.to;
}

export function assignmentsInScope(
  assignments: readonly ReportAssignment[],
  classId: string,
  subjectId: string,
  range: DateRangeFilterKeys,
): ReportAssignment[] {
  return assignments
    .filter((a) => a.classId === classId && a.subjectId === subjectId && inDueRange(a, range))
    .sort(
      (a, b) => b.assignedAt.localeCompare(a.assignedAt) || a.title.localeCompare(b.title, 'vi'),
    );
}

/** `⌊tử ÷ mẫu × 100⌋` — mẫu số 0 là `null` (hiện "—"), không phải 0 %. */
export function percentFloor(numerator: number, denominator: number): number | null {
  if (denominator <= 0) return null;
  return Math.floor((numerator / denominator) * 100);
}

/** Lần nộp gần nhất của từng học sinh trong một bài — khoá là `studentId`. */
export function latestAttempts(
  attempts: readonly ReportAttempt[],
  assignmentId: string,
): Map<string, ReportAttempt> {
  const latest = new Map<string, ReportAttempt>();
  for (const at of attempts) {
    if (at.assignmentId !== assignmentId) continue;
    const prev = latest.get(at.studentId);
    if (!prev || at.submittedAt > prev.submittedAt) latest.set(at.studentId, at);
  }
  return latest;
}

/** Điểm quy về thang 10. */
export function toScale10(score: number, maxScore: number): number {
  return maxScore === 10 ? score : (score / maxScore) * 10;
}

function mean(values: readonly number[]): number | null {
  if (!values.length) return null;
  return values.reduce((s, v) => s + v, 0) / values.length;
}

/** Điểm hợp lệ (thang 10) của các học sinh trong danh sách nhận, theo lần nộp gần nhất. */
function scoresOf(a: ReportAssignment, latest: Map<string, ReportAttempt>): number[] {
  const out: number[] = [];
  for (const id of a.studentIds) {
    const at = latest.get(id);
    if (at && at.score !== null) out.push(toScale10(at.score, a.maxScore));
  }
  return out;
}

export function assignmentRow(
  a: ReportAssignment,
  attempts: readonly ReportAttempt[],
  now: Date,
): AssignmentReportRow {
  const latest = latestAttempts(attempts, a.id);
  let submitted = 0;
  let pendingGrade = 0;
  // Chỉ học sinh còn trong danh sách nhận — lần nộp của người đã bị bỏ khỏi
  // danh sách không làm tăng tử số vượt mẫu số.
  for (const id of a.studentIds) {
    const at = latest.get(id);
    if (!at) continue;
    submitted++;
    if (at.score === null) pendingGrade++;
  }
  const scores = scoresOf(a, latest);
  const remainingMs = Math.max(0, new Date(a.dueAt).getTime() - now.getTime());
  return {
    assignment: a,
    assigned: a.studentIds.length,
    submitted,
    notSubmitted: a.studentIds.length - submitted,
    graded: scores.length,
    pendingGrade,
    averageScore: mean(scores),
    deadline: remainingMs > 0 ? 'open' : 'expired',
    remainingMs,
  };
}

export function assignmentRows(
  assignments: readonly ReportAssignment[],
  attempts: readonly ReportAttempt[],
  now: Date,
): AssignmentReportRow[] {
  return assignments.map((a) => assignmentRow(a, attempts, now));
}

export function computeReportKpis(rows: readonly AssignmentReportRow[]): AssignmentReportKpis {
  const sum = (pick: (r: AssignmentReportRow) => number) => rows.reduce((s, r) => s + pick(r), 0);
  const assignedTurns = sum((r) => r.assigned);
  const submittedTurns = sum((r) => r.submitted);
  return {
    assignmentCount: rows.length,
    openCount: rows.filter((r) => r.deadline === 'open').length,
    expiredCount: rows.filter((r) => r.deadline === 'expired').length,
    assignedTurns,
    submittedTurns,
    submitRatePct: percentFloor(submittedTurns, assignedTurns),
    pendingGradeTurns: sum((r) => (r.assignment.grading === 'manual' ? r.pendingGrade : 0)),
    autoGradedTurns: sum((r) => (r.assignment.grading === 'auto' ? r.submitted : 0)),
  };
}

export function matchesTab(row: AssignmentReportRow, tab: AssignmentTab): boolean {
  switch (tab) {
    case 'open':
      return row.deadline === 'open';
    case 'expired':
      return row.deadline === 'expired';
    case 'grading':
      return row.pendingGrade > 0;
    default:
      return true;
  }
}

export function tabCounts(rows: readonly AssignmentReportRow[]): Record<AssignmentTab, number> {
  const count = (tab: AssignmentTab) => rows.filter((r) => matchesTab(r, tab)).length;
  return {
    all: rows.length,
    open: count('open'),
    expired: count('expired'),
    grading: count('grading'),
  };
}

export function studentRows(
  students: readonly ReportStudent[],
  assignments: readonly ReportAssignment[],
  attempts: readonly ReportAttempt[],
): StudentReportRow[] {
  const latestByAssignment = new Map(
    assignments.map((a) => [a.id, latestAttempts(attempts, a.id)]),
  );
  return students.map((student) => {
    let assigned = 0;
    let submitted = 0;
    const scores: number[] = [];
    for (const a of assignments) {
      if (!a.studentIds.includes(student.id)) continue;
      assigned++;
      const at = latestByAssignment.get(a.id)?.get(student.id);
      if (!at) continue;
      submitted++;
      if (at.score !== null) scores.push(toScale10(at.score, a.maxScore));
    }
    return {
      student,
      assigned,
      submitted,
      completionPct: percentFloor(submitted, assigned),
      averageScore: mean(scores),
    };
  });
}

/**
 * Sắp bảng học sinh. Mặc định (ghi chú `618:1923`): theo % Hoàn thành, bằng
 * nhau thì tên A–Z; dòng "—" (không có bài / chưa có điểm) luôn ở cuối dù
 * sắp tăng hay giảm.
 */
export function sortStudentRows(
  rows: readonly StudentReportRow[],
  key: StudentSortKey,
  direction: SortDirection,
): StudentReportRow[] {
  const valueOf = (r: StudentReportRow) =>
    key === 'completion' ? r.completionPct : r.averageScore;
  const sign = direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const va = valueOf(a);
    const vb = valueOf(b);
    if (va === null || vb === null) {
      if (va === vb) return a.student.name.localeCompare(b.student.name, 'vi');
      return va === null ? 1 : -1;
    }
    return (va - vb) * sign || a.student.name.localeCompare(b.student.name, 'vi');
  });
}

/** Mười cột 0–<1 … 8–<9 và 9–10 (cột cuối gồm điểm 10, không đếm trùng điểm biên). */
export function scoreDistribution(
  a: ReportAssignment,
  attempts: readonly ReportAttempt[],
): ScoreDistribution {
  const latest = latestAttempts(attempts, a.id);
  const scores = scoresOf(a, latest);
  const bins: ScoreBin[] = Array.from({ length: 10 }, (_, i) => ({
    label: `${i}–${i + 1}`,
    from: i,
    to: i + 1,
    count: 0,
  }));
  for (const s of scores) bins[Math.min(9, Math.floor(s))].count++;
  let submitted = 0;
  for (const id of a.studentIds) if (latest.has(id)) submitted++;
  return {
    bins,
    scoredCount: scores.length,
    averageScore: mean(scores),
    pendingCount: submitted - scores.length,
    notSubmittedCount: a.studentIds.length - submitted,
  };
}

/** `"Còn 15 giờ"` · `"Còn 1 ngày 15 giờ"` · `"Còn 40 phút"` · `"Đã hết hạn"`. */
export function remainingLabel(remainingMs: number): string {
  if (remainingMs <= 0) return 'Đã hết hạn';
  const minutes = Math.floor(remainingMs / 60_000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return hours > 0 ? `Còn ${days} ngày ${hours} giờ` : `Còn ${days} ngày`;
  if (hours > 0) return `Còn ${hours} giờ`;
  return `Còn ${Math.max(1, minutes)} phút`;
}

// ── Màn Chi tiết bài tập — Figma `211:2670` ─────────────────────────────────

function correctPctOf(at: ReportAttempt | undefined): number | null {
  if (!at?.answers?.length) return null;
  return percentFloor(at.answers.filter((x) => x === 'correct').length, at.answers.length);
}

/**
 * Một dòng / học sinh trong danh sách nhận, theo lần nộp GẦN NHẤT:
 * chưa nộp → "—" ở mọi cột số (không phải 0); đã nộp mà chưa chấm → `pending`.
 */
export function detailRows(
  a: ReportAssignment,
  students: readonly ReportStudent[],
  attempts: readonly ReportAttempt[],
): AssignmentDetailRow[] {
  const mine = attempts.filter((at) => at.assignmentId === a.id);
  const latest = latestAttempts(mine, a.id);
  const byId = new Map(students.map((s) => [s.id, s]));
  return a.studentIds.flatMap((id) => {
    const student = byId.get(id);
    if (!student) return [];
    const at = latest.get(id);
    if (!at) {
      return [
        {
          student,
          status: 'not-submitted',
          retakes: null,
          score: null,
          answered: null,
          correctPct: null,
        } as AssignmentDetailRow,
      ];
    }
    const count = mine.filter((x) => x.studentId === id).length;
    return [
      {
        student,
        status: at.score === null ? 'pending' : 'done',
        retakes: count - 1,
        score: at.score === null ? null : toScale10(at.score, a.maxScore),
        answered: at.answers ? at.answers.filter((x) => x !== 'skipped').length : null,
        correctPct: correctPctOf(at),
      } as AssignmentDetailRow,
    ];
  });
}

/** TB tỉ lệ làm đúng của các học sinh ĐÃ NỘP và có dữ liệu câu — chưa nộp không tính là 0 %. */
export function averageCorrectPct(rows: readonly AssignmentDetailRow[]): number | null {
  const v = rows.map((r) => r.correctPct).filter((x): x is number => x !== null);
  return v.length ? Math.round(v.reduce((s, x) => s + x, 0) / v.length) : null;
}

/** Số lượt theo bốn nhóm cho từng câu, trên lần nộp gần nhất của học sinh trong danh sách nhận. */
export function questionStats(
  a: ReportAssignment,
  attempts: readonly ReportAttempt[],
): QuestionStat[] {
  if (!a.questionCount) return [];
  const latest = latestAttempts(attempts, a.id);
  const stats: QuestionStat[] = Array.from({ length: a.questionCount }, (_, i) => ({
    index: i + 1,
    correct: 0,
    wrong: 0,
    partial: 0,
    skipped: 0,
    total: 0,
  }));
  for (const id of a.studentIds) {
    const answers = latest.get(id)?.answers;
    if (!answers) continue;
    answers.forEach((x, i) => {
      const st = stats[i];
      if (!st) return;
      st[x === 'skipped' ? 'skipped' : x]++;
      st.total++;
    });
  }
  return stats;
}

/** Lọc theo trạng thái + tìm theo tên / tài khoản (không phân biệt dấu, hoa thường). */
export function filterDetailRows(
  rows: readonly AssignmentDetailRow[],
  filter: DetailFilter,
  query: string,
): AssignmentDetailRow[] {
  const fold = (s: string) =>
    s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
  const q = fold(query.trim());
  return rows.filter(
    (r) =>
      (filter === 'all' || r.status === filter) &&
      (!q || fold(r.student.name).includes(q) || fold(r.student.account).includes(q)),
  );
}

export function detailCounts(rows: readonly AssignmentDetailRow[]): Record<DetailFilter, number> {
  const count = (s: DetailStatus) => rows.filter((r) => r.status === s).length;
  return {
    all: rows.length,
    done: count('done'),
    pending: count('pending'),
    'not-submitted': count('not-submitted'),
  };
}

/**
 * Sắp danh sách học sinh theo TÊN kiểu Việt: so tên gọi (từ cuối) trước, trùng thì so cả họ tên
 * ("Bùi Minh Nghĩa" xếp theo "Nghĩa"). Không đổi mảng gốc.
 */
export function sortDetailRowsByName(rows: readonly AssignmentDetailRow[]): AssignmentDetailRow[] {
  const given = (name: string) => name.trim().split(/\s+/).pop() ?? '';
  return [...rows].sort(
    (a, b) =>
      given(a.student.name).localeCompare(given(b.student.name), 'vi') ||
      a.student.name.localeCompare(b.student.name, 'vi'),
  );
}
