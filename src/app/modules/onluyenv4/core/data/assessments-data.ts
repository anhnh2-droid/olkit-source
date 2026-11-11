import {
  ASSESSMENT_SOURCE_LABELS,
  type AnswerBreakdown,
  type AssessmentClass,
  type AssessmentClassSource,
  type AssessmentStudentResult,
  type AssessmentTask,
} from '../../shared/models/assessment.types';
import { accountSlug, nameInitials } from '../../shared/utils/homeroom-format';
import { seeded } from '../../shared/utils/random';
import ASSESSMENTS from './assessments.json';

const HOUR_MS = 3_600_000;
const DEFAULT_QUESTIONS = 20;
const STUDENT_NAMES = ASSESSMENTS.studentNames as string[];
const BREAKDOWN_SUBJECTS = ASSESSMENTS.breakdownSubjects as string[];

/**
 * Bộ đọc dữ liệu mẫu màn Kiểm tra, đánh giá.
 *
 * JSON ghi ĐỘ LỆCH giờ (`assignedHoursAgo`, `dueInHours`) — đổi ra `Date` theo
 * `now` lúc đọc, để bài "còn hạn" luôn còn hạn dù mở màn tháng nào. Nối backend
 * thì thay các hàm này bằng service gọi `ApiService`; màn đọc qua
 * `AssessmentStore` nên không phải sửa.
 */
export function assessmentClasses(now = new Date()): AssessmentClass[] {
  // Làm tròn xuống phút: ô ngày/giờ của popup Gia hạn chỉ tới phút, để lẻ giây
  // thì mở popup ra đã tính là "có thay đổi".
  const t = Math.floor(now.getTime() / 60_000) * 60_000;
  return (ASSESSMENTS.classes as AssessmentClassSource[]).map((c) => ({
    id: c.id,
    name: c.name,
    grade: c.grade,
    subject: c.subject,
    tasks: c.tasks.map((task) => ({
      id: task.id,
      title: task.title,
      source: task.source,
      sourceLabel: task.sourceLabel ?? ASSESSMENT_SOURCE_LABELS[task.source],
      assignedAt: new Date(t - task.assignedHoursAgo * HOUR_MS),
      dueAt: new Date(t + task.dueInHours * HOUR_MS),
      submitted: task.submitted,
      total: task.total,
      graded: task.graded ?? null,
      durationMinutes: task.durationMinutes ?? null,
      questionCount: task.questionCount ?? DEFAULT_QUESTIONS,
      retake: task.retake ?? false,
      bilingual: task.bilingual ?? false,
      audience: 'all',
      showResult: 'after-submit',
    })),
  }));
}

/** Hạt số cho một chuỗi id — để `seeded` ra cùng kết quả mỗi lần tải. */
function hash(id: string): number {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 100_003;
  return h;
}

/**
 * Danh sách học sinh của một bài — SINH ra từ sĩ số và số đã nộp của bài.
 *
 * Tên lấy lần lượt từ `studentNames`; ai đã nộp chọn theo `seeded` (không
 * `Math.random()`), đúng `task.submitted` người. Học sinh chưa nộp có mọi cột
 * số `null` (bảng hiện "—").
 */
export function assessmentStudents(task: AssessmentTask): AssessmentStudentResult[] {
  const seed = hash(task.id);
  const names = STUDENT_NAMES.slice(0, Math.min(task.total, STUDENT_NAMES.length));
  const submittedIds = new Set(
    names
      .map((_, i) => ({ i, r: seeded(seed, i, 1) }))
      .sort((a, b) => a.r - b.r)
      .slice(0, task.submitted)
      .map((x) => x.i),
  );
  return names.map((name, i) => {
    const submitted = submittedIds.has(i);
    const rate = submitted ? Math.round(30 + seeded(seed, i, 2) * 70) : 0;
    return {
      id: `${task.id}-s${i + 1}`,
      name,
      // Bỏ ký tự không phải chữ ("Demo - Hiền" → "DH", không phải "-H").
      initials: nameInitials(name.replace(/[^\p{L}\s]/gu, ' ')),
      account: `${accountSlug(name).slice(0, 14)}${i + 1}@onluyen.vn`,
      submitted,
      retakes: submitted ? Math.floor(seeded(seed, i, 3) * 3) : null,
      score: submitted ? Math.round(rate) / 10 : null,
      answered: submitted ? task.questionCount : null,
      totalQuestions: submitted ? task.questionCount : null,
      correctRate: rate,
    };
  });
}

/** Biểu đồ "Tỉ lệ đúng sai" — số câu theo môn, sinh theo hạt của bài. */
export function answerBreakdown(task: AssessmentTask): AnswerBreakdown {
  const seed = hash(task.id);
  const pick = (i: number, k: number, max: number) => Math.round(seeded(seed, i, k) * max);
  return {
    subjects: [...BREAKDOWN_SUBJECTS],
    correct: BREAKDOWN_SUBJECTS.map((_, i) => 40 + pick(i, 11, 110)),
    wrong: BREAKDOWN_SUBJECTS.map((_, i) => 5 + pick(i, 12, 90)),
    partial: BREAKDOWN_SUBJECTS.map((_, i) => 10 + pick(i, 13, 40)),
    skipped: BREAKDOWN_SUBJECTS.map((_, i) => 5 + pick(i, 14, 25)),
  };
}
