import {
  ClassReportSummary,
  ClassStudentsReport,
  ClassTaskReport,
  ClassTasksReport,
  GradeReportSummary,
  ReportClassRef,
  ReportPeriod,
  ReportTaskType,
  ReportThresholds,
  ScoreBin,
  StudentRating,
  StudentReportRow,
  StudentSort,
  TeacherReportClasses,
  TeacherReportContext,
} from '../api.types';
import CONTEXT_JSON from './teacher-report-context.json';

/**
 * Dữ liệu giả cho màn "Báo cáo giáo viên bộ môn".
 *
 * ## Vì sao SINH chứ không chép JSON mẫu
 *
 * `api-samples/` của thiết kế chỉ có một lớp (10A1), một kỳ (Học kỳ I), bốn
 * nhiệm vụ và năm học sinh — đủ để đọc hợp đồng, không đủ để bấm thử: chọn
 * lớp khác hay đổi kỳ là rỗng. Nên ở đây mô phỏng cả 8 lớp × 6 kỳ theo đúng
 * thuật toán của bản thiết kế, rồi GÓI thành đúng hình dạng từng endpoint.
 *
 * ## Vì sao mọi con số suy ra từ MỘT lượt mô phỏng
 *
 * Tổng cả lớp, từng nhiệm vụ, từng học sinh phải khớp nhau: "10A1 hoàn thành
 * 76%" ở biểu đồ khối phải bằng đúng con số khi mở chi tiết 10A1. Sinh riêng
 * từng endpoint thì ba con số lệch nhau và màn trông như hỏng. Nên
 * `simulateClass()` chạy một lần, ba hàm `build*` chỉ đọc lại kết quả.
 *
 * Ngẫu nhiên có HẠT (`seeded`) chứ không `Math.random`: cùng lớp cùng kỳ luôn
 * ra cùng số, tải lại trang không nhảy — và test viết được.
 */

export const TEACHER_REPORT_CONTEXT = CONTEXT_JSON as TeacherReportContext;

/** Trùng danh sách màn "Báo cáo quá trình học tập" của thiết kế. */
const NAME_POOL = [
  'Nguyễn Thị An',
  'Ngô Khánh Linh',
  'Đỗ Thùy Dung',
  'Hoàng Thu Hà',
  'Mai Ngọc Quỳnh',
  'Lý Thảo Nguyên',
  'Trịnh Mai Ly',
  'Trần Minh Bảo',
  'Vũ Minh Đức',
  'Cao Bảo Sơn',
  'Đặng Tuấn Kiệt',
  'Lê Hoàng Chi',
  'Bùi Gia Hân',
  'Phạm Quốc Cường',
  'Phan Văn Nam',
  'Nguyễn Minh Anh',
  'Trần Gia Bảo',
  'Lê Thị Cẩm Tú',
  'Phạm Đức Huy',
  'Hoàng Diệu Linh',
  'Vũ Quang Khải',
  'Đặng Hồng Nhung',
  'Đỗ Ngọc Ánh',
  'Dương Thu Hà',
  'Lưu Đăng Khoa',
];

const TOPICS = [
  'Mệnh đề và tập hợp',
  'Bất phương trình bậc nhất hai ẩn',
  'Hàm số bậc nhất',
  'Hàm số bậc hai',
  'Dấu của tam thức bậc hai',
  'Giá trị lượng giác của một góc',
  'Định lí sin và cosin',
  'Giải tam giác',
  'Vectơ và các phép toán',
  'Tích vô hướng của hai vectơ',
  'Số gần đúng và sai số',
  'Các số đặc trưng của mẫu số liệu',
  'Phương trình đường thẳng',
  'Đường tròn trong mặt phẳng toạ độ',
  'Ba đường conic',
  'Xác suất của biến cố',
];

const TASK_TYPES: { type: ReportTaskType; label: string }[] = [
  { type: 'KIEM_TRA', label: 'Kiểm tra' },
  { type: 'TU_LUYEN', label: 'Tự luyện' },
  { type: 'ON_TAP', label: 'Ôn tập' },
];

const RATING_LABELS: Record<StudentRating, string> = {
  TOT: 'Tốt',
  DAT: 'Đạt',
  CAN_CHU_Y: 'Cần chú ý',
  CHUA_LAM_BAI: 'Chưa làm bài',
};

// ── Mô phỏng ────────────────────────────────────────────────────────────

interface SimStudent {
  id: string;
  name: string;
  /** Chỉ số nhiệm vụ đã làm. */
  attempted: Set<number>;
  onTime: number;
  /** Điểm TB, `null` khi chưa nộp bài nào. */
  score: number | null;
  selfCount: number;
  selfMinutes: number;
}

interface SimTask {
  index: number;
  scores: number[];
  lateCount: number;
  type: (typeof TASK_TYPES)[number];
  questionCount: number;
  topic: string;
}

interface SimClass {
  ref: ReportClassRef;
  students: SimStudent[];
  tasks: SimTask[];
}

/** Số giả ngẫu nhiên 0–1 có hạt — cùng đầu vào luôn cùng kết quả. */
export function seeded(a: number, b: number, c: number): number {
  const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return x - Math.floor(x);
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round1 = (v: number) => Math.round(v * 10) / 10;
const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, v) => a + v, 0) / xs.length : null);

function hashName(name: string): number {
  let h = 0;
  for (let k = 0; k < name.length; k++) h = (h + name.charCodeAt(k)) % 97;
  return h;
}

/** Hạt riêng cho kỳ — đổi kỳ thì số liệu đổi theo, như dữ liệu thật. */
function periodSeed(period: ReportPeriod): number {
  return TEACHER_REPORT_CONTEXT.periods.findIndex((p) => p.id === period.id) + 1;
}

/**
 * `classIndex` quyết định DANH TÍNH (tên, mã), `ci` là hạt ngẫu nhiên gộp cả kỳ.
 * Gộp chung thì đổi kỳ là cùng một học sinh đổi tên.
 */
function simulateStudent(
  classIndex: number,
  ci: number,
  i: number,
  taskCount: number,
  spirit: number,
  appeal: number[],
): SimStudent {
  const diligence = clamp(spirit + (seeded(ci, i, 4) - 0.5) * 0.9, 0, 1);
  const ability = clamp(spirit + (seeded(ci, i, 5) - 0.5) * 0.85, 0.12, 0.95);
  const noSubmit = diligence < 0.38 && seeded(ci, i, 21) < 0.5;
  const doneCount = noSubmit ? 0 : Math.max(1, Math.round(taskCount * diligence));

  // Ưu tiên nhiệm vụ "dễ" hơn — nên từng nhiệm vụ có lên có xuống.
  const order = appeal
    .map((a, t) => ({ t, key: seeded(ci, i * 31 + t, 41) * 0.7 - a * 0.6 }))
    .sort((x, y) => x.key - y.key);
  const attempted = new Set(order.slice(0, doneCount).map((o) => o.t));

  const top = seeded(ci, i, 22) < 0.06 ? 1.1 + seeded(ci, i, 23) * 0.6 : 0;
  const score =
    doneCount === 0
      ? null
      : round1(clamp(1.8 + ability * 7.2 + (seeded(ci, i, 9) - 0.5) * 0.6 + top, 1.5, 10));
  const selfBase = Math.round(seeded(ci, i, 7) * 14 * diligence);
  const selfCount = doneCount === 0 ? Math.round(selfBase * 0.2) : selfBase;
  const name = NAME_POOL[(classIndex * 7 + i) % NAME_POOL.length];

  return {
    id: `hs_${88200 + classIndex * 100 + i}`,
    name,
    attempted,
    onTime: Math.round(doneCount * (0.75 + seeded(ci, i, 6) * 0.25)),
    score,
    selfCount,
    selfMinutes: selfCount * (14 + Math.round(seeded(ci, i, 8) * 12)),
  };
}

function simulateTask(ci: number, t: number, appeal: number, students: SimStudent[]): SimTask {
  const doers = students.filter((s) => s.attempted.has(t));
  const scores = doers.map((s) =>
    round1(
      clamp(
        (s.score ?? 0) * 0.92 +
          (appeal - 0.5) * 1.2 +
          (seeded(ci, t, 31 + hashName(s.name)) - 0.5) * 0.8,
        1.5,
        9.8,
      ),
    ),
  );
  const type = TASK_TYPES[Math.floor(seeded(ci, t, 61) * TASK_TYPES.length)];
  return {
    index: t,
    scores,
    lateCount: Math.round(doers.length * seeded(ci, t, 62) * 0.3),
    type,
    questionCount: type.type === 'KIEM_TRA' ? 20 : 10 + Math.floor(seeded(ci, t, 63) * 6),
    topic: TOPICS[(ci * 3 + t) % TOPICS.length],
  };
}

/** Bộ nhớ đệm — ba endpoint cùng đọc một lượt mô phỏng, không chạy lại. */
const simCache = new Map<string, SimClass>();

export function simulateClass(classId: string, periodId: string): SimClass {
  const key = `${classId}|${periodId}`;
  const hit = simCache.get(key);
  if (hit) return hit;

  const ci = TEACHER_REPORT_CONTEXT.classes.findIndex((c) => c.id === classId);
  const ref = TEACHER_REPORT_CONTEXT.classes[ci];
  const period = findPeriod(periodId);
  if (!ref) throw new Error(`Không có lớp ${classId}`);

  // Hạt gộp lớp và kỳ: `ci * 10 + kỳ` để hai kỳ của một lớp khác nhau.
  const seed = ci * 10 + periodSeed(period);
  const taskCount = Math.max(2, Math.round(period.weeks * 0.9 + seeded(seed, 2, 2) * 2));
  const spirit = 0.5 + seeded(seed, 3, 3) * 0.45;
  const appeal = Array.from({ length: taskCount }, (_, t) => seeded(seed, t, 50));

  const students = Array.from({ length: ref.studentCount }, (_, i) =>
    simulateStudent(ci, seed, i, taskCount, spirit, appeal),
  );
  const tasks = appeal.map((a, t) => simulateTask(seed, t, a, students));

  const sim = { ref, students, tasks };
  simCache.set(key, sim);
  return sim;
}

export function findPeriod(periodId: string): ReportPeriod {
  const p = TEACHER_REPORT_CONTEXT.periods.find((x) => x.id === periodId);
  if (!p) throw new Error(`Không có kỳ ${periodId}`);
  return p;
}

// ── Gói thành hình dạng endpoint ─────────────────────────────────────────

function summarizeClass(sim: SimClass): ClassReportSummary {
  const size = sim.students.length;
  const taskCount = sim.tasks.length;
  const submissionCount = sim.students.reduce((a, s) => a + s.attempted.size, 0);
  const onTime = sim.students.reduce((a, s) => a + s.onTime, 0);
  const scored = sim.students.flatMap((s) => (s.score == null ? [] : [s.score]));
  const avg = mean(scored);

  return {
    classId: sim.ref.id,
    name: sim.ref.name,
    grade: sim.ref.grade,
    studentCount: size,
    taskCount,
    expectedSubmissions: taskCount * size,
    submissionCount,
    completionPct: pct(submissionCount, taskCount * size),
    onTimePct: pct(onTime, submissionCount),
    avgScore: avg == null ? null : round1(avg),
    gradedSubmissionCount: submissionCount,
    idleStudentCount: sim.students.filter((s) => s.attempted.size === 0).length,
    selfStudyMinutes: sim.students.reduce((a, s) => a + s.selfMinutes, 0),
  };
}

function averageOf(classes: ClassReportSummary[]): number | null {
  const avg = mean(classes.flatMap((c) => (c.avgScore == null ? [] : [c.avgScore])));
  return avg == null ? null : round1(avg);
}

function summarizeGrade(grade: number, classes: ClassReportSummary[]): GradeReportSummary {
  const own = classes.filter((c) => c.grade === grade);
  const expected = own.reduce((a, c) => a + c.expectedSubmissions, 0);
  const done = own.reduce((a, c) => a + c.submissionCount, 0);
  return {
    grade,
    label: `Khối ${grade}`,
    classCount: own.length,
    studentCount: own.reduce((a, c) => a + c.studentCount, 0),
    completionPct: pct(done, expected),
    avgScore: averageOf(own),
    idleStudentCount: own.reduce((a, c) => a + c.idleStudentCount, 0),
  };
}

const rank = (c: ClassReportSummary) => ({
  id: c.classId,
  name: c.name,
  completionPct: c.completionPct,
});

/** `GET /teacher/report/classes` */
export function buildClassesReport(periodId: string): TeacherReportClasses {
  const period = findPeriod(periodId);
  const ctx = TEACHER_REPORT_CONTEXT;
  const classes = ctx.classes.map((c) => summarizeClass(simulateClass(c.id, periodId)));
  const byCompletion = [...classes].sort((a, b) => b.completionPct - a.completionPct);
  const expected = classes.reduce((a, c) => a + c.expectedSubmissions, 0);
  const done = classes.reduce((a, c) => a + c.submissionCount, 0);
  const grades = [...new Set(classes.map((c) => c.grade))].sort((a, b) => a - b);

  return {
    meta: {
      subjectId: ctx.subject.id,
      periodId,
      from: period.from,
      to: period.to,
      generatedAt: '2026-08-30T09:12:04+07:00',
    },
    totals: {
      classCount: classes.length,
      studentCount: classes.reduce((a, c) => a + c.studentCount, 0),
      taskCount: classes.reduce((a, c) => a + c.taskCount, 0),
      expectedSubmissions: expected,
      submissionCount: done,
      completionPct: pct(done, expected),
      avgScore: averageOf(classes),
      idleStudentCount: classes.reduce((a, c) => a + c.idleStudentCount, 0),
      bestClass: rank(byCompletion[0]),
      worstClass: rank(byCompletion[byCompletion.length - 1]),
    },
    classes,
    grades: grades.map((g) => summarizeGrade(g, classes)),
  };
}

function binsOf(scores: number[]): ScoreBin[] {
  return Array.from({ length: 20 }, (_, b) => {
    const from = b * 0.5;
    const to = from + 0.5;
    // Cột cuối tính cả điểm 10 — quy ước của hợp đồng.
    const inBin = (v: number) => v >= from && (b === 19 ? v <= 10 : v < to);
    return { from, to, studentCount: scores.filter(inBin).length };
  });
}

/** Ngày thứ `offset` tính từ đầu kỳ, dạng ISO kèm `+07:00`. */
function isoAt(from: string, offsetDays: number, time: string): string {
  const d = new Date(`${from}T00:00:00+07:00`);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  const ymd = new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
  return `${ymd}T${time}+07:00`;
}

function taskReport(sim: SimClass, task: SimTask, period: ReportPeriod): ClassTaskReport {
  const size = sim.students.length;
  const sorted = [...task.scores].sort((a, b) => a - b);
  const avg = mean(task.scores);
  const spacing = Math.floor((period.weeks * 7) / sim.tasks.length);
  const assignedOffset = task.index * spacing;

  return {
    taskId: `task_${2000 + task.index}`,
    code: `NV${task.index + 1}`,
    title: task.topic,
    topicId: `tp_${task.index + 1}`,
    type: task.type.type,
    typeLabel: task.type.label,
    questionCount: task.questionCount,
    assignedAt: isoAt(period.from, assignedOffset, '08:00:00'),
    dueAt: isoAt(period.from, assignedOffset + 7, '23:59:00'),
    submissionCount: task.scores.length,
    lateSubmissionCount: task.lateCount,
    completionPct: pct(task.scores.length, size),
    avgScore: avg == null ? null : round1(avg),
    highScore: sorted.length ? sorted[sorted.length - 1] : null,
    lowScore: sorted.length ? sorted[0] : null,
    under5Count: task.scores.filter((v) => v < 5).length,
    scoreBins: binsOf(task.scores),
  };
}

/** `GET /teacher/report/class/{classId}/tasks` */
export function buildClassTasks(classId: string, periodId: string): ClassTasksReport {
  const sim = simulateClass(classId, periodId);
  const period = findPeriod(periodId);
  const summary = summarizeClass(sim);
  const tasks = sim.tasks.map((t) => taskReport(sim, t, period));
  const lowest = tasks
    .filter((t) => t.avgScore != null)
    .sort((a, b) => (a.avgScore ?? 0) - (b.avgScore ?? 0))
    .slice(0, TEACHER_REPORT_CONTEXT.thresholds.lowScoreTaskCount)
    .map((t) => t.taskId);

  return {
    meta: {
      classId,
      className: sim.ref.name,
      studentCount: sim.students.length,
      subjectId: TEACHER_REPORT_CONTEXT.subject.id,
      periodId,
      from: period.from,
      to: period.to,
    },
    summary: {
      taskCount: tasks.length,
      completionPct: summary.completionPct,
      avgScore: summary.avgScore,
      idleStudentCount: summary.idleStudentCount,
      lowestScoringTaskIds: lowest,
    },
    tasks,
  };
}

/** Xếp loại — việc của BACKEND, mô phỏng lại ở đây theo `thresholds.rating`. */
export function rateStudent(
  completionPct: number,
  avgScore: number | null,
  t: ReportThresholds,
): StudentRating {
  if (completionPct === 0) return 'CHUA_LAM_BAI';
  if (completionPct >= t.rating.good.completionPct && (avgScore ?? 0) >= t.rating.good.score) {
    return 'TOT';
  }
  if (completionPct >= t.rating.pass.completionPct) return 'DAT';
  return 'CAN_CHU_Y';
}

function studentRow(s: SimStudent, taskCount: number): StudentReportRow {
  const completionPct = pct(s.attempted.size, taskCount);
  return {
    studentId: s.id,
    name: s.name,
    avatarUrl: null,
    completedTaskCount: s.attempted.size,
    taskCount,
    completionPct,
    onTimeCount: s.onTime,
    avgScore: s.score,
    gradedCount: s.attempted.size,
    selfStudyTaskCount: s.selfCount,
    selfStudyMinutes: s.selfMinutes,
    rating: rateStudent(completionPct, s.score, TEACHER_REPORT_CONTEXT.thresholds),
  };
}

/** Điều kiện `weakOnly=true` của hợp đồng. */
export const isWeak = (r: StudentReportRow) =>
  r.completionPct < 60 || (r.avgScore != null && r.avgScore < 5);

export interface StudentQuery {
  sort: StudentSort;
  weakOnly: boolean;
  page?: number;
  pageSize?: number;
}

/** `GET /teacher/report/class/{classId}/students` — lọc, sắp, phân trang như backend. */
export function buildClassStudents(
  classId: string,
  periodId: string,
  query: StudentQuery,
): ClassStudentsReport {
  const sim = simulateClass(classId, periodId);
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 50;

  let rows = sim.students.map((s) => studentRow(s, sim.tasks.length));
  if (query.weakOnly) rows = rows.filter(isWeak);
  rows.sort((a, b) =>
    query.sort === 'name_asc'
      ? a.name.localeCompare(b.name, 'vi')
      : a.completionPct - b.completionPct || a.name.localeCompare(b.name, 'vi'),
  );

  return {
    meta: {
      classId,
      className: sim.ref.name,
      subjectId: TEACHER_REPORT_CONTEXT.subject.id,
      periodId,
      taskCount: sim.tasks.length,
      sort: query.sort,
      weakOnly: query.weakOnly,
      page,
      pageSize,
      total: rows.length,
    },
    students: rows.slice((page - 1) * pageSize, page * pageSize),
    ratingLabels: RATING_LABELS,
  };
}
