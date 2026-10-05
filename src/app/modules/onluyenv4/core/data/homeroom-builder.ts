import { dateKeyDaysAgo } from '../../shared/utils/date';
import { accountSlug, nameInitials } from '../../shared/utils/homeroom-format';
import { seeded } from '../../shared/utils/random';
import type {
  HomeroomAssignment,
  HomeroomClass,
  HomeroomStudent,
  HomeroomSubject,
  StudentSubmission,
  SubmissionStatus,
} from '../../shared/models/homeroom.types';
import HOMEROOM from './homeroom.json';

/**
 * Bộ sinh dữ liệu mẫu màn Lớp chủ nhiệm — hàm thuần, đồng bộ.
 *
 * Đầu vào `homeroom.json`: lớp, tên học sinh, môn + tên bài, luật giao bài và
 * luật nộp bài. Bài giao ghi ĐỘ LỆCH so với `today` (giao cách nhau `everyDays`
 * ngày, hạn `dueInDays` ngày sau) — ghim ngày thì tháng sau mọi bài đều quá hạn.
 *
 * Nộp hay chưa sinh theo `seeded(lớp, học sinh, bài)`, không `Math.random()`:
 * tải lại ra đúng dữ liệu cũ, và mỗi học sinh có một mức chăm chỉ riêng nên đủ
 * bốn dải hoàn thành của popup Tổng hợp nhanh.
 */

interface ClassSource {
  id: string;
  name: string;
  emailSuffix: string;
  parentPrefix: string;
}

const CLASS_SOURCES = HOMEROOM.classes as ClassSource[];
const STUDENT_SOURCES = HOMEROOM.students as Record<
  string,
  { name: string; birthday: string | null }[]
>;
const SUBJECT_SOURCES = HOMEROOM.subjects;
const RULES = HOMEROOM.assignmentRules;
const SUBMIT = HOMEROOM.submissionRules;

export const HOMEROOM_CLASSES: readonly HomeroomClass[] = CLASS_SOURCES.map(({ id, name }) => ({
  id,
  name,
}));

export const HOMEROOM_SUBJECTS: readonly HomeroomSubject[] = SUBJECT_SOURCES.map(
  ({ id, name, shortName, teacher }) => ({ id, name, shortName, teacher }),
);

/** Mã phụ huynh: tiền tố lớp + 3 chữ cái tăng dần từ "ANB" (như thiết kế: HVANB, HVANC…). */
function parentCode(prefix: string, index: number): string {
  const START = 13 * 26 + 1; // "ANB": A·676 + N·26 + B
  let n = START + index;
  let letters = '';
  for (let k = 0; k < 3; k++) {
    letters = String.fromCharCode(65 + (n % 26)) + letters;
    n = Math.floor(n / 26);
  }
  return prefix + letters;
}

const LOGIN_RULES = HOMEROOM.loginRules as { neverRate: number; maxDaysAgo: number };

/**
 * Lần đăng nhập gần nhất — phút trước, theo hạt (tải lại ra cùng số).
 *
 * Lập phương hạt dồn phần lớn học sinh về gần đây (vài giờ, vài ngày), chỉ ít
 * em lâu không vào — giống lớp thật hơn chia đều. `neverRate` em chưa đăng nhập.
 */
function lastLoginMinutesAgo(ci: number, i: number): number | null {
  if (seeded(ci + 1, i, 13) < LOGIN_RULES.neverRate) return null;
  return Math.floor(seeded(ci + 1, i, 17) ** 3 * LOGIN_RULES.maxDaysAgo * 24 * 60);
}

const classIndexOf = (classId: string) => CLASS_SOURCES.findIndex((c) => c.id === classId);

const studentCache = new Map<string, HomeroomStudent[]>();

/** Học sinh của một lớp, đúng thứ tự trong JSON. Lớp lạ → mảng rỗng. */
export function homeroomStudents(classId: string): HomeroomStudent[] {
  const cached = studentCache.get(classId);
  if (cached) return cached;
  const ci = classIndexOf(classId);
  if (ci < 0) return [];
  const source = CLASS_SOURCES[ci];
  const students = (STUDENT_SOURCES[classId] ?? []).map((s, i) => ({
    id: `${classId}-${String(i + 1).padStart(2, '0')}`,
    classId,
    name: s.name,
    initials: nameInitials(s.name),
    account: `${accountSlug(s.name)}.${source.emailSuffix}@onluyen.vn`,
    lastLoginMinutesAgo: lastLoginMinutesAgo(ci, i),
    parentCode: parentCode(source.parentPrefix, i),
    birthday: s.birthday,
  }));
  studentCache.set(classId, students);
  return students;
}

/** Tìm một học sinh ở mọi lớp. */
export function findHomeroomStudent(studentId: string): HomeroomStudent | undefined {
  for (const c of CLASS_SOURCES) {
    const found = homeroomStudents(c.id).find((s) => s.id === studentId);
    if (found) return found;
  }
  return undefined;
}

/**
 * Bài đã giao trong `historyDays` ngày qua, tính tới `today`.
 *
 * Môn thứ `s` giao bài đầu tiên lệch `s` ngày để các môn không cùng rơi vào
 * một ngày. Tên bài xoay vòng theo danh sách của môn.
 */
export function homeroomAssignments(today = new Date()): HomeroomAssignment[] {
  const out: HomeroomAssignment[] = [];
  SUBJECT_SOURCES.forEach((subject, s) => {
    let k = 0;
    for (let daysAgo = RULES.historyDays - s; daysAgo >= 0; daysAgo -= subject.everyDays) {
      const t = k % subject.titles.length;
      out.push({
        id: `${subject.id}-${k}`,
        subjectId: subject.id,
        title: `Bài ${t + 1} — ${subject.titles[t]}`,
        assignedAt: dateKeyDaysAgo(daysAgo, today),
        dueAt: dateKeyDaysAgo(daysAgo - RULES.dueInDays, today),
      });
      k++;
    }
  });
  return out.sort((a, b) => a.assignedAt.localeCompare(b.assignedAt) || a.id.localeCompare(b.id));
}

/**
 * Bài nộp của cả lớp với mọi bài đã giao.
 *
 * Mỗi học sinh có mức chăm chỉ trong `[diligenceMin, diligenceMax]`. Bài được
 * nộp nếu số có hạt nhỏ hơn mức đó; nộp rồi thì một phần (`lateShare`) là nộp
 * muộn. Chưa nộp: qua hạn → `overdue`, còn hạn → `pending`.
 */
const submissionCache = new Map<string, StudentSubmission[]>();

export function homeroomSubmissions(classId: string, today = new Date()): StudentSubmission[] {
  const todayKey = dateKeyDaysAgo(0, today);
  const cacheKey = `${classId}|${todayKey}`;
  const cached = submissionCache.get(cacheKey);
  if (cached) return cached;
  const ci = classIndexOf(classId) + 1;
  const assignments = homeroomAssignments(today);
  const out: StudentSubmission[] = [];
  homeroomStudents(classId).forEach((student, i) => {
    const diligence =
      SUBMIT.diligenceMin + seeded(ci, i, 1) * (SUBMIT.diligenceMax - SUBMIT.diligenceMin);
    assignments.forEach((a, n) => {
      const roll = seeded(ci, i * 977 + n, 3);
      let status: SubmissionStatus;
      let score: number | null = null;
      if (roll < diligence) {
        const pastDue = a.dueAt < todayKey;
        status = pastDue && seeded(ci, i * 977 + n, 5) < SUBMIT.lateShare ? 'late' : 'submitted';
        const raw =
          SUBMIT.scoreMin +
          (SUBMIT.scoreMax - SUBMIT.scoreMin) *
            (0.4 * diligence + 0.6 * seeded(ci, i * 977 + n, 7));
        score = Math.round(Math.min(SUBMIT.scoreMax, raw) * 10) / 10;
      } else {
        status = a.dueAt < todayKey ? 'overdue' : 'pending';
      }
      out.push({ assignmentId: a.id, studentId: student.id, status, score });
    });
  });
  submissionCache.set(cacheKey, out);
  return out;
}
