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
}

export interface AssessmentClass {
  id: string;
  name: string;
  grade: number;
  subject: string;
  tasks: AssessmentTask[];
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

export const ASSESSMENT_ACTION_LABELS: Record<AssessmentTaskAction, string> = {
  reschedule: 'Đặt lại thời gian',
  'share-zalo': 'Chia sẻ qua Zalo',
  grade: 'Chấm bài',
  report: 'Báo cáo',
};
