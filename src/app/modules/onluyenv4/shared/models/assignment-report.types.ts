/**
 * Báo cáo thống kê bài tập của giáo viên bộ môn (GVBM) — Figma `ke8FYL5EYYbjClVbQCwO2X`
 * section `46:4928`, màn chính `552:5181` (G01).
 *
 * Đơn vị đếm theo bản bàn giao Phase 1 (10/11/2026): một BÀI ĐÃ GIAO là một lần
 * giao cụ thể; một LƯỢT GIAO là cặp (bài, học sinh) có trong danh sách nhận;
 * một LẦN LÀM (attempt) không tạo thêm lượt giao hay lượt nộp.
 */

/** Môn GVBM dạy. */
export interface ReportSubject {
  id: string;
  name: string;
}

/** Lớp được phân công dạy một môn. */
export interface ReportClass {
  id: string;
  name: string;
  /** Các môn giáo viên dạy ở lớp này — bộ chọn Lớp lọc theo Môn. */
  subjectIds: string[];
}

export interface ReportStudent {
  id: string;
  classId: string;
  name: string;
  account: string;
}

/** Nguồn bài — nhãn đầu tiên dưới tên bài (Figma: "Từ PDF", "Từ ngân hàng đề"…). */
export type AssignmentSource = 'pdf' | 'docx' | 'camera' | 'exam-bank' | 'question-bank';

/** Nhãn + icon nguồn bài, đúng chữ của Figma G01. */
export const SOURCE_LABELS: Record<AssignmentSource, string> = {
  pdf: 'Từ PDF',
  docx: 'Từ DOCX',
  camera: 'Chấm điểm Camera',
  'exam-bank': 'Từ ngân hàng đề',
  'question-bank': 'Từ ngân hàng câu hỏi',
};

/** Icon nguồn bài — đúng icon Figma G01 (`assignment-report.icons.ts`). */
export const SOURCE_ICONS: Record<AssignmentSource, string> = {
  pdf: 'report:file-pdf',
  docx: 'report:file-word',
  camera: 'report:camera-photo',
  'exam-bank': 'report:book',
  'question-bank': 'report:book-open',
};

/** Hình thức / thời lượng — `null` phút là "Không giới hạn". */
export interface AssignmentMode {
  kind: 'practice' | 'test';
  minutes: number | null;
}

/**
 * Cách chấm: `auto` hệ thống chấm ngay khi nộp; `manual` giáo viên chấm (bài
 * PDF/DOCX/ảnh có tự luận) — lượt nộp chưa chấm là "chờ chấm", KHÔNG phải 0.
 */
export type GradingMode = 'auto' | 'manual';

export interface ReportAssignment {
  id: string;
  classId: string;
  subjectId: string;
  title: string;
  source: AssignmentSource;
  mode: AssignmentMode;
  grading: GradingMode;
  /** Thang điểm của bài — điểm quy về thang 10 khi tổng hợp. */
  maxScore: number;
  assignedAt: string;
  /** Hạn nộp hiệu lực (đã tính gia hạn toàn lớp nếu có). */
  dueAt: string;
  /** Học sinh trong danh sách nhận — có thể khác sĩ số lớp. */
  studentIds: string[];
  /**
   * Số câu của đề. `null` = bài nộp dạng tệp (PDF/DOCX) không có dữ liệu từng câu —
   * không sinh tỉ lệ đúng giả (bản bàn giao Phase 1, mục 7.4).
   */
  questionCount: number | null;
  /** Cho làm lại (nhãn "Làm lại được"). */
  retakeAllowed: boolean;
  /** Đề song ngữ (nhãn "Song ngữ"). */
  bilingual: boolean;
  /** Khi nào học sinh xem được kết quả; không khai = sau khi làm xong. */
  resultVisibility?: ResultVisibility;
}

/**
 * Thời điểm học sinh xem kết quả — ô "Xem kết quả" của popup Gia hạn (Figma `160:5985`).
 * Figma chỉ vẽ "Có (sau khi làm xong)"; hai lựa chọn còn lại là GIẢ ĐỊNH theo màn giao bài.
 */
export type ResultVisibility = 'after-submit' | 'after-due' | 'never';

export const RESULT_VISIBILITY_LABELS: Record<ResultVisibility, string> = {
  'after-submit': 'Có (sau khi làm xong)',
  'after-due': 'Có (sau khi hết hạn)',
  never: 'Không',
};

/**
 * Gốc link bài cho học sinh trong tin nhắn "Gia hạn thành công" (Figma `217:3329`:
 * `https://app.onluyen.vn/school/test/<mã>`). Bản mẫu ghép với mã bài mock — GIẢ ĐỊNH, chờ API.
 */
export const STUDENT_TEST_URL = 'https://app.onluyen.vn/school/test/';

/** Câu nhắc cuối tin nhắn gia hạn — Figma `217:3330`. */
export const NOTICE_REMINDER = 'Các bạn sắp xếp thời gian hoàn thành bài tập đúng hạn nhé!';

/** Câu nhắc cuối tin nhắn gia hạn riêng — Figma `259:1035`. */
export const NOTICE_REMINDER_STUDENTS =
  'Các bạn sắp xếp thời gian hoàn thành bài tập trước hạn mới nhé!';

/** Dữ liệu tin nhắn báo phụ huynh/học sinh sau khi gia hạn — Figma `217:3308`. */
export interface ExtensionNotice {
  className: string;
  subjectName: string;
  title: string;
  dueAt: string;
  link: string;
  /** Có = gia hạn RIÊNG cho các em này (Figma `259:1013`); không có = gia hạn toàn lớp. */
  students?: string[];
}

/**
 * Gia hạn riêng cho một nhóm học sinh chưa làm — popup Figma `181:2460`. Ngày giao không đổi;
 * `dueAt` (ISO) là hạn mới của riêng các em trong `studentIds`.
 */
export interface StudentExtension {
  assignmentId: string;
  studentIds: string[];
  dueAt: string;
}

/** Dữ liệu tin nhắn "Nhắc nhở làm bài" — Figma `196:1819`. Thời gian ISO. */
export interface ReminderNotice {
  className: string;
  subjectName: string;
  title: string;
  assignedAt: string;
  dueAt: string;
  /** "Không giới hạn · 20 câu" — hình thức + số câu (bài nộp tệp không có số câu). */
  duration: string;
  link: string;
  students: string[];
}

/** Một lần gia hạn toàn lớp — popup Figma `160:5974`. `dueAt` là ISO như `ReportAssignment`. */
export interface DeadlineExtension {
  assignmentId: string;
  dueAt: string;
  resultVisibility: ResultVisibility;
  retakeAllowed: boolean;
}

/** Kết quả một câu trong một lần làm — bốn nhóm của biểu đồ `211:2670`. */
export type AnswerResult = 'correct' | 'wrong' | 'partial' | 'skipped';

/**
 * Một lần nộp. `score: null` là đã nộp nhưng chưa chấm xong.
 * Hết hạn thì không nộp được (ghi chú Figma `618:1923`), nên không có "nộp muộn".
 */
export interface ReportAttempt {
  assignmentId: string;
  studentId: string;
  submittedAt: string;
  score: number | null;
  /** Kết quả từng câu (độ dài = `questionCount`); không có với bài nộp tệp. */
  answers?: AnswerResult[];
}

export interface DateRangeFilterKeys {
  from: string;
  to: string;
}

/** Trạng thái hạn nộp tại thời điểm thống kê. */
export type DeadlineState = 'open' | 'expired';

/** Một dòng của bảng "Danh sách bài tập". */
export interface AssignmentReportRow {
  assignment: ReportAssignment;
  /** |E| — lượt được giao. */
  assigned: number;
  /** Lượt có ≥ 1 lần nộp; làm lại vẫn đếm 1. */
  submitted: number;
  /** Lượt chưa nộp — "chưa làm" trong thiết kế và mẫu Excel. */
  notSubmitted: number;
  /** Lượt có lần nộp gần nhất đã có điểm. */
  graded: number;
  /** Lượt có lần nộp gần nhất chưa chấm. */
  pendingGrade: number;
  /** TB điểm (thang 10) của các lượt đã có điểm; `null` khi chưa có điểm nào. */
  averageScore: number | null;
  deadline: DeadlineState;
  /** Mili giây còn tới hạn (0 nếu đã hết hạn). */
  remainingMs: number;
}

/** Một dòng của bảng "Kết quả học tập học sinh". */
export interface StudentReportRow {
  student: ReportStudent;
  assigned: number;
  submitted: number;
  /** ⌊nộp ÷ giao × 100⌋ — `null` khi không được giao bài nào ("—"). */
  completionPct: number | null;
  /** TB cộng điểm (thang 10) các bài đã có điểm; `null` khi chưa có. */
  averageScore: number | null;
}

export interface AssignmentReportKpis {
  assignmentCount: number;
  openCount: number;
  expiredCount: number;
  assignedTurns: number;
  submittedTurns: number;
  /** ⌊lượt nộp ÷ lượt giao × 100⌋ — `null` khi mẫu số 0. */
  submitRatePct: number | null;
  /** Lượt nộp của bài chấm tay đang chờ chấm. */
  pendingGradeTurns: number;
  /** Lượt nộp của bài hệ thống chấm tự động. */
  autoGradedTurns: number;
}

/** Tab lọc nhanh của danh sách bài tập. */
export type AssignmentTab = 'all' | 'open' | 'expired' | 'grading';

export type StudentSortKey = 'completion' | 'score';
export type SortDirection = 'asc' | 'desc';

/** Một cột của phổ điểm (thang 10). */
export interface ScoreBin {
  label: string;
  from: number;
  /** Cận trên — cột cuối gồm cả 10. */
  to: number;
  count: number;
}

export interface ScoreDistribution {
  bins: ScoreBin[];
  /** Số học sinh có điểm hợp lệ = tổng tần số. */
  scoredCount: number;
  averageScore: number | null;
  /** Đã nộp nhưng lần gần nhất chưa chấm — không đưa vào phổ. */
  pendingCount: number;
  notSubmittedCount: number;
}

/** Trạng thái một học sinh trong một bài (theo lần nộp gần nhất). */
export type DetailStatus = 'not-submitted' | 'pending' | 'done';

/** Một dòng bảng "Danh sách học sinh" của màn Chi tiết bài tập — Figma `211:2734`. */
export interface AssignmentDetailRow {
  student: ReportStudent;
  status: DetailStatus;
  /** Số lần làm lại = số lần nộp − 1; `null` khi chưa nộp ("—"). */
  retakes: number | null;
  /** Điểm thang 10 lần gần nhất; `null` khi chưa nộp hoặc chờ chấm. */
  score: number | null;
  /** Số câu đã trả lời (không tính bỏ qua) lần gần nhất; `null` khi không có dữ liệu câu / chưa nộp. */
  answered: number | null;
  /** Tỉ lệ làm đúng lần gần nhất, ⌊đúng ÷ tổng câu × 100⌋; `null` khi không có. */
  correctPct: number | null;
}

/** Một cột của biểu đồ "Tỉ lệ đúng sai theo câu hỏi" — số lượt theo nhóm. */
export interface QuestionStat {
  index: number;
  correct: number;
  wrong: number;
  partial: number;
  skipped: number;
  total: number;
}

export type DetailFilter = 'all' | DetailStatus;

/** Nhãn trạng thái của một học sinh trong một bài. */
export const DETAIL_STATUS_LABELS: Record<DetailStatus, string> = {
  'not-submitted': 'Chưa làm',
  pending: 'Chờ chấm',
  done: 'Đã làm',
};
