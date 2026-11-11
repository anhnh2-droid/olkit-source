import DATA from './assignment-report.json';
import { seeded } from '../../shared/utils/random';
import type {
  AssignmentMode,
  AssignmentSource,
  GradingMode,
  AnswerResult,
  ReportAssignment,
  ReportAttempt,
  ReportClass,
  ReportStudent,
  ReportSubject,
} from '../../shared/models/assignment-report.types';

/**
 * Dữ liệu MẪU của Báo cáo thống kê bài tập GVBM — chưa có API.
 *
 * Mọi mốc thời gian là ĐỘ LỆCH so với `now` (luật dữ liệu mẫu của module): mở
 * trang hôm nào cũng có bài còn hạn và bài đã hết hạn như thiết kế G01. Số
 * ngẫu nhiên đi qua `seeded()` — cùng `now` luôn ra cùng số, test viết được số
 * cụ thể.
 *
 * Mỗi (lớp, môn) nhận đủ 10 mẫu bài của Figma. `skipStudents` bỏ N học sinh
 * cuối khỏi danh sách nhận — để mẫu số "HS được giao" khác sĩ số như thực tế.
 */

interface Template {
  title: string;
  source: string;
  mode: AssignmentMode;
  grading: string;
  assignedDaysAgo: number;
  assignedTime: string;
  dueInDays: number;
  dueTime: string;
  submitShare: number;
  gradedShare: number;
  skipStudents: number;
}

export interface AssignmentReportData {
  teacher: string;
  subjects: ReportSubject[];
  classes: ReportClass[];
  students: ReportStudent[];
  assignments: ReportAssignment[];
  attempts: ReportAttempt[];
}

const MINUTE = 60_000;

/** Ngày `daysOffset` so với `now`, đặt giờ `HH:mm` địa phương. */
function at(now: Date, daysOffset: number, time: string): Date {
  const [h, m] = time.split(':').map(Number);
  const d = new Date(now);
  d.setDate(d.getDate() + daysOffset);
  d.setHours(h, m, 0, 0);
  return d;
}

/** Điểm thang 10 làm tròn 0,25 như điểm bài trắc nghiệm của Ôn Luyện. */
function scoreOf(r: number): number {
  const { min, max } = DATA.scoreRange;
  return Math.round((min + r * (max - min)) * 4) / 4;
}

/**
 * Kết quả từng câu của một lần làm — tất định theo (bài, học sinh, lần làm).
 * `ability` 0–1 là "sức học" của em đó, để điểm các bài của cùng một em gần nhau.
 */
function answersOf(n: number, ability: number, a: number, b: number, c: number): AnswerResult[] {
  return Array.from({ length: n }, (_, q) => {
    const r = seeded(a, b * 100 + q, c);
    if (r < ability * 0.85) return 'correct';
    if (r < ability * 0.85 + 0.07) return 'partial';
    if (r > 0.95) return 'skipped';
    return 'wrong';
  });
}

/** Điểm thang 10 từ kết quả câu: đúng 1 câu, đúng một phần nửa câu; làm tròn 0,25. */
function scoreFromAnswers(answers: readonly AnswerResult[]): number {
  const pts = answers.reduce((s, x) => s + (x === 'correct' ? 1 : x === 'partial' ? 0.5 : 0), 0);
  return Math.round((pts / answers.length) * 10 * 4) / 4;
}

function accountOf(name: string, classId: string, index: number): string {
  const slug = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z]+/g, '');
  return `${slug}${index + 1}.${classId.toLowerCase()}@onluyen.vn`;
}

function titleOf(template: Template, subjectId: string, index: number): string {
  if (subjectId !== 'physics') return template.title;
  const kind = template.title.split(' — ')[0];
  return `${kind} — ${DATA.physicsTopics[index]}`;
}

export function buildAssignmentReport(now: Date = new Date()): AssignmentReportData {
  const classes: ReportClass[] = DATA.classes.map(({ id, name, subjectIds }) => ({
    id,
    name,
    subjectIds,
  }));

  const students: ReportStudent[] = DATA.classes.flatMap((c) =>
    DATA.studentNames.slice(0, c.size).map((name, i) => ({
      id: `${c.id}-${i + 1}`,
      classId: c.id,
      name,
      account: accountOf(name, c.id, i),
    })),
  );

  const assignments: ReportAssignment[] = [];
  const attempts: ReportAttempt[] = [];
  const templates = DATA.templates as Template[];

  DATA.classes.forEach((c, ci) => {
    const roster = students.filter((s) => s.classId === c.id);
    c.subjectIds.forEach((subjectId) => {
      const si = DATA.subjects.findIndex((s) => s.id === subjectId);
      templates.forEach((t, ti) => {
        const assignedAt = at(now, -t.assignedDaysAgo, t.assignedTime);
        const dueAt = at(now, -t.assignedDaysAgo + t.dueInDays, t.dueTime);
        const receivers = roster.slice(0, roster.length - t.skipStudents);
        const assignment: ReportAssignment = {
          id: `${c.id}-${subjectId}-${ti + 1}`,
          classId: c.id,
          subjectId,
          title: titleOf(t, subjectId, ti),
          source: t.source as AssignmentSource,
          mode: t.mode,
          grading: t.grading as GradingMode,
          maxScore: 10,
          assignedAt: assignedAt.toISOString(),
          dueAt: dueAt.toISOString(),
          studentIds: receivers.map((s) => s.id),
          // Bài nộp tệp (PDF/DOCX) không có dữ liệu từng câu; bài 15 phút 10 câu, còn lại 20.
          questionCount:
            t.source === 'pdf' || t.source === 'docx' ? null : t.mode.minutes === 15 ? 10 : 20,
          retakeAllowed: t.mode.kind === 'practice',
          bilingual: ti % 3 === 1,
        };
        assignments.push(assignment);

        // Bài còn hạn: chỉ nộp được tới hiện tại, nên cửa sổ nộp là [giao, now].
        const windowEnd = Math.min(dueAt.getTime(), now.getTime());
        const span = Math.max(windowEnd - assignedAt.getTime(), MINUTE);
        receivers.forEach((student, k) => {
          const seed = [ci * 10 + si + 1, ti + 1, k + 1] as const;
          if (seeded(...seed) >= t.submitShare) return;
          const last = assignedAt.getTime() + seeded(seed[0], seed[1], k + 101) * span;
          const graded =
            assignment.grading === 'auto' || seeded(seed[0], seed[1], k + 201) < t.gradedShare;
          const n = assignment.questionCount;
          const ability = 0.3 + 0.65 * seeded(ci + 1, 999, k + 1);
          const attempt = (offset: number, at: number, gradedNow: boolean): ReportAttempt => {
            if (n) {
              const answers = answersOf(n, ability, seed[0], seed[1], k + offset);
              return {
                assignmentId: assignment.id,
                studentId: student.id,
                submittedAt: new Date(at).toISOString(),
                score: scoreFromAnswers(answers),
                answers,
              };
            }
            return {
              assignmentId: assignment.id,
              studentId: student.id,
              submittedAt: new Date(at).toISOString(),
              score: gradedNow ? scoreOf(seeded(seed[0], seed[1], k + offset)) : null,
            };
          };
          if (seeded(seed[0], seed[1], k + 301) < DATA.retakeShare) {
            // Lần làm trước — làm lại vẫn chỉ là MỘT lượt nộp, điểm lấy lần gần nhất.
            attempts.push(
              attempt(401, assignedAt.getTime() + (last - assignedAt.getTime()) / 2, true),
            );
          }
          attempts.push(attempt(501, last, graded));
        });
      });
    });
  });

  return {
    teacher: DATA.teacher,
    subjects: DATA.subjects,
    classes,
    students,
    assignments,
    attempts,
  };
}
