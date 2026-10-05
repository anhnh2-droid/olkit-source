/**
 * Kiểu dữ liệu màn "Báo cáo giáo viên bộ môn".
 *
 * Hình dạng lấy nguyên văn từ `api-samples/` của thiết kế Claude Design
 * "Báo cáo giáo viên bộ môn" (2026-09-26). Quy ước:
 * - điểm thang 10, `null` khi chưa có bài chấm — giao diện hiện "—", không 0
 * - phần trăm là số nguyên 0–100
 * - `scoreBins` đúng 20 cột bước 0,5
 */

export type ReportTaskType = 'KIEM_TRA' | 'TU_LUYEN' | 'ON_TAP';

/** Backend tự xếp loại theo `ReportThresholds.rating`, giao diện chỉ hiển thị. */
export type StudentRating = 'TOT' | 'DAT' | 'CAN_CHU_Y' | 'CHUA_LAM_BAI';

/** `completion_asc` = yếu lên đầu. */
export type StudentSort = 'completion_asc' | 'name_asc';

export interface ReportClassRef {
  id: string;
  name: string;
  grade: number;
  studentCount: number;
}

export interface ReportPeriod {
  id: string;
  label: string;
  type: 'month' | 'semester' | 'year';
  weeks: number;
  from: string;
  to: string;
  /** Kỳ mở sẵn khi vào màn. Đúng một kỳ có cờ này. */
  default?: boolean;
}

/**
 * Ngưỡng tô màu và xếp loại — backend trả, giao diện KHÔNG tự đặt.
 *
 * Để giao diện viết cứng `>= 8` thì trường nào đổi thang (hay đổi quy chế) là
 * phải sửa mã và phát hành lại.
 */
export interface ReportThresholds {
  score: { good: number; pass: number };
  completion: { good: number; ok: number; warn: number };
  rating: {
    good: { completionPct: number; score: number };
    pass: { completionPct: number };
  };
  /** Số nhiệm vụ điểm thấp nhất hiện ở thẻ KPI. */
  lowScoreTaskCount: number;
  /** Số học sinh cần hỗ trợ hiện ở thẻ KPI. */
  needSupportStudentCount: number;
}

/** `GET /teacher/report/context` — gọi một lần khi mở màn. */
export interface TeacherReportContext {
  teacher: { id: string; name: string; avatarUrl: string | null };
  subject: {
    id: string;
    code: string;
    name: string;
    gradingScale: number;
    decimalSeparator: string;
  };
  schoolYear: { id: string; label: string };
  classes: ReportClassRef[];
  periods: ReportPeriod[];
  thresholds: ReportThresholds;
}

export interface ReportClassRank {
  id: string;
  name: string;
  completionPct: number;
}

export interface ClassReportSummary {
  classId: string;
  name: string;
  grade: number;
  studentCount: number;
  taskCount: number;
  expectedSubmissions: number;
  submissionCount: number;
  completionPct: number;
  onTimePct: number;
  avgScore: number | null;
  gradedSubmissionCount: number;
  idleStudentCount: number;
  selfStudyMinutes: number;
}

export interface GradeReportSummary {
  grade: number;
  label: string;
  classCount: number;
  studentCount: number;
  completionPct: number;
  avgScore: number | null;
  idleStudentCount: number;
}

/** `GET /teacher/report/classes?subjectId&periodId` — khi mở màn và khi đổi kỳ. */
export interface TeacherReportClasses {
  meta: { subjectId: string; periodId: string; from: string; to: string; generatedAt: string };
  totals: {
    classCount: number;
    studentCount: number;
    taskCount: number;
    expectedSubmissions: number;
    submissionCount: number;
    completionPct: number;
    avgScore: number | null;
    idleStudentCount: number;
    bestClass: ReportClassRank;
    worstClass: ReportClassRank;
  };
  classes: ClassReportSummary[];
  grades: GradeReportSummary[];
}

/** Một cột phổ điểm, bước 0,5. Cột cuối (9,5–10) tính cả điểm 10. */
export interface ScoreBin {
  from: number;
  to: number;
  studentCount: number;
}

export interface ClassTaskReport {
  taskId: string;
  /** Mã ngắn hiện trên trục biểu đồ, ví dụ `NV3`. */
  code: string;
  title: string;
  topicId: string;
  type: ReportTaskType;
  typeLabel: string;
  questionCount: number;
  assignedAt: string;
  dueAt: string;
  submissionCount: number;
  lateSubmissionCount: number;
  completionPct: number;
  avgScore: number | null;
  highScore: number | null;
  lowScore: number | null;
  under5Count: number;
  /** Đúng 20 phần tử. */
  scoreBins: ScoreBin[];
}

/** `GET /teacher/report/class/{classId}/tasks?subjectId&periodId` — khi chọn một lớp. */
export interface ClassTasksReport {
  meta: {
    classId: string;
    className: string;
    studentCount: number;
    subjectId: string;
    periodId: string;
    from: string;
    to: string;
  };
  summary: {
    taskCount: number;
    completionPct: number;
    avgScore: number | null;
    idleStudentCount: number;
    /** Đã sắp điểm TB tăng dần, dài đúng `thresholds.lowScoreTaskCount`. */
    lowestScoringTaskIds: string[];
  };
  tasks: ClassTaskReport[];
}

export interface StudentReportRow {
  studentId: string;
  name: string;
  avatarUrl: string | null;
  completedTaskCount: number;
  taskCount: number;
  completionPct: number;
  onTimeCount: number;
  avgScore: number | null;
  gradedCount: number;
  selfStudyTaskCount: number;
  selfStudyMinutes: number;
  rating: StudentRating;
}

/**
 * `GET /teacher/report/class/{classId}/students?subjectId&periodId&sort&weakOnly&page&pageSize`
 *
 * Sắp xếp và lọc làm ở BACKEND vì danh sách phân trang: lọc ở giao diện thì
 * chỉ lọc được trang đang có.
 */
export interface ClassStudentsReport {
  meta: {
    classId: string;
    className: string;
    subjectId: string;
    periodId: string;
    taskCount: number;
    sort: StudentSort;
    weakOnly: boolean;
    page: number;
    pageSize: number;
    total: number;
  };
  students: StudentReportRow[];
  ratingLabels: Record<StudentRating, string>;
}

/** Tông màu của số liệu báo cáo — `TONE_TEXT` (`functions/report-format.ts`) đổi sang class token. */
export type ReportTone = 'success' | 'brand' | 'warning' | 'danger' | 'neutral' | 'muted';
