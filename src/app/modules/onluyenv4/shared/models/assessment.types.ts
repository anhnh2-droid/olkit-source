/**
 * Kiểu dữ liệu màn Kiểm tra, đánh giá (`/onluyenv4/assessments`) — bảng kanban
 * bài đã giao, mỗi cột một lớp.
 */

/** Bài được tạo từ đâu — mỗi loại một icon (`ASSESSMENT_SOURCE_ICONS`). */
export type AssessmentSource = 'pdf' | 'library' | 'bank' | 'camera' | 'docx' | 'shared-file';

/** Bộ lọc "Trạng thái". `null` = Tất cả. */
export type AssessmentStatus = 'open' | 'closed' | 'needs-grading';

/** Một bài trong `assessments.json` — thời gian ghi ĐỘ LỆCH, không ghim ngày. */
export interface AssessmentTaskSource {
  id: string;
  title: string;
  source: AssessmentSource;
  /** Nhãn hiện cạnh icon nguồn, tự do ("PDF 2025"). Bỏ trống → nhãn mặc định của loại. */
  sourceLabel?: string;
  /** Giao cách lúc mở màn bao nhiêu giờ. */
  assignedHoursAgo: number;
  /** Hạn nộp sau lúc mở màn bao nhiêu giờ — âm = đã quá hạn. */
  dueInHours: number;
  submitted: number;
  total: number;
  /** Số bài đã chấm — CHỈ bài tự luận cần chấm tay mới có. */
  graded?: number;
  /** Thời gian làm bài (phút); `null` / bỏ trống = "Không giới hạn". */
  durationMinutes?: number | null;
  /** Số câu của đề — màn Quản lý bài. */
  questionCount?: number;
  /** Cho làm lại nhiều lần. */
  retake?: boolean;
  /** Đề song ngữ — nhãn "Song ngữ" ở màn Quản lý bài. */
  bilingual?: boolean;
}

export interface AssessmentClassSource {
  id: string;
  /** Tên hiện trên cột, không kèm chữ "Lớp": "12-T". */
  name: string;
  grade: number;
  subject: string;
  tasks: AssessmentTaskSource[];
}

/** Một bài đã đổi độ lệch ra ngày thật. */
export interface AssessmentTask {
  id: string;
  title: string;
  source: AssessmentSource;
  sourceLabel: string;
  assignedAt: Date;
  dueAt: Date;
  submitted: number;
  total: number;
  /** `null` = bài chấm tự động, không có dòng "Đã chấm". */
  graded: number | null;
  durationMinutes: number | null;
  questionCount: number;
  retake: boolean;
  bilingual: boolean;
  audience: AssessmentAudience;
  showResult: AssessmentResultMode;
}

/** "Học sinh được giao bài tập" của popup Gia hạn. */
export type AssessmentAudience = 'all' | 'not-submitted';

/** "Xem kết quả" của popup Gia hạn. */
export type AssessmentResultMode = 'after-submit' | 'after-due' | 'never';

/** Những gì popup Gia hạn sửa được trên một bài. */
export interface AssessmentSchedule {
  assignedAt: Date;
  dueAt: Date;
  audience: AssessmentAudience;
  showResult: AssessmentResultMode;
  retake: boolean;
}

export const ASSESSMENT_AUDIENCE_OPTIONS: { value: AssessmentAudience; label: string }[] = [
  { value: 'all', label: 'Tất cả học sinh' },
  { value: 'not-submitted', label: 'Học sinh chưa nộp' },
];

export const ASSESSMENT_RESULT_OPTIONS: { value: AssessmentResultMode; label: string }[] = [
  { value: 'after-submit', label: 'Có (sau khi làm xong)' },
  { value: 'after-due', label: 'Có (sau khi hết hạn)' },
  { value: 'never', label: 'Không' },
];

/** Kết quả một học sinh với một bài — bảng "Danh sách học sinh" của màn Quản lý bài. */
export interface AssessmentStudentResult {
  id: string;
  name: string;
  /** Chữ cái đầu cho avatar. */
  initials: string;
  account: string;
  submitted: boolean;
  /** Các cột số: `null` khi chưa nộp → hiện "—". */
  retakes: number | null;
  score: number | null;
  answered: number | null;
  totalQuestions: number | null;
  /** Tỉ lệ làm đúng 0–100 (0 khi chưa nộp) — biểu đồ theo học sinh. */
  correctRate: number;
}

/** Bộ lọc "Xem tất cả" của bảng học sinh. */
export type StudentResultFilter = 'all' | 'submitted' | 'not-submitted';

export const STUDENT_RESULT_FILTER_OPTIONS: { value: StudentResultFilter; label: string }[] = [
  { value: 'all', label: 'Xem tất cả' },
  { value: 'submitted', label: 'Đã nộp' },
  { value: 'not-submitted', label: 'Chưa làm' },
];

/** Biểu đồ "Tỉ lệ đúng sai" — số câu theo môn, bốn nhóm cộng dồn. */
export interface AnswerBreakdown {
  subjects: string[];
  correct: number[];
  wrong: number[];
  partial: number[];
  skipped: number[];
}

export interface AssessmentClass {
  id: string;
  name: string;
  grade: number;
  subject: string;
  tasks: AssessmentTask[];
}

/** Một bài kèm lớp của nó. */
export interface AssessmentTaskRef {
  klass: AssessmentClass;
  task: AssessmentTask;
}

export interface AssessmentFilters {
  query: string;
  status: AssessmentStatus | null;
  grade: number | null;
}

/** Kiểu xem bảng — Figma chỉ có kanban; `list` chờ thiết kế. */
export type AssessmentView = 'kanban' | 'list';

export const ASSESSMENT_STATUS_OPTIONS: { value: AssessmentStatus; label: string }[] = [
  { value: 'open', label: 'Còn hạn' },
  { value: 'closed', label: 'Hết hạn' },
  { value: 'needs-grading', label: 'Cần chấm' },
];

/** Nhãn mặc định khi bài không ghi `sourceLabel`. */
export const ASSESSMENT_SOURCE_LABELS: Record<AssessmentSource, string> = {
  pdf: 'PDF',
  library: 'Thư viện câu hỏi',
  bank: 'Ngân hàng đề',
  camera: 'Camera',
  docx: 'Docx',
  'shared-file': 'Chia sẻ file',
};

/** Thao tác trên một thẻ bài — chưa có màn đích, trang báo "đang xây dựng". */
export type AssessmentTaskAction = 'reschedule' | 'share-zalo' | 'grade' | 'report';

/** Thứ tự mục trong menu "Tác vụ" của dạng bảng (Figma `785:12872`). */
export const ASSESSMENT_MENU_ACTIONS: AssessmentTaskAction[] = [
  'report',
  'reschedule',
  'grade',
  'share-zalo',
];

export const ASSESSMENT_ACTION_LABELS: Record<AssessmentTaskAction, string> = {
  reschedule: 'Gia hạn',
  'share-zalo': 'Chia sẻ qua Zalo',
  grade: 'Chấm bài',
  report: 'Báo cáo',
};
