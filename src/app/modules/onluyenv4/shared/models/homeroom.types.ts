/**
 * Kiểu dữ liệu màn Lớp chủ nhiệm (`/onluyenv4/homeroom`).
 *
 * Ngày luôn là KHOÁ `YYYY-MM-DD` theo giờ địa phương (xem
 * `shared/utils/date.ts`) — so sánh chuỗi được, không lệch múi giờ.
 */

/** Một lớp giáo viên làm chủ nhiệm. */
export interface HomeroomClass {
  id: string;
  name: string;
}

export interface HomeroomStudent {
  id: string;
  classId: string;
  name: string;
  /** Chữ cái đầu cho avatar — hai từ cuối, tên Việt đặt họ trước. */
  initials: string;
  /** Tài khoản đăng nhập, ví dụ `nguyenvanan.6a1@onluyen.vn`. */
  account: string;
  /**
   * Lần đăng nhập gần nhất, tính bằng PHÚT TRƯỚC lúc mở màn (độ lệch, không
   * ghim ngày). `null` = chưa đăng nhập lần nào.
   */
  lastLoginMinutesAgo: number | null;
  parentCode: string;
  /** `null` → bảng hiện chỗ trống "dd/mm/yyyy" như thiết kế. */
  birthday: string | null;
}

export interface HomeroomSubject {
  id: string;
  name: string;
  /** Nhãn cột bảng báo cáo: TOÁN, VĂN… */
  shortName: string;
  teacher: string;
}

export interface HomeroomAssignment {
  id: string;
  subjectId: string;
  title: string;
  assignedAt: string;
  dueAt: string;
}

/**
 * Trạng thái một học sinh với một bài:
 *
 * - `submitted` — đã nộp đúng hạn
 * - `late` — đã nộp sau hạn
 * - `pending` — chưa nộp, còn hạn
 * - `overdue` — chưa nộp, đã qua hạn
 */
export type SubmissionStatus = 'submitted' | 'late' | 'pending' | 'overdue';

export interface StudentSubmission {
  assignmentId: string;
  studentId: string;
  status: SubmissionStatus;
  /** Có điểm khi đã nộp; `null` khi chưa nộp. */
  score: number | null;
}

/** Khoảng ngày đang xem, hai đầu tính cả. */
export interface DateRangeKeys {
  from: string;
  to: string;
}

/** Bốn thẻ số liệu màn Báo cáo bài tập. */
export interface HomeroomKpis {
  assignmentCount: number;
  subjectCount: number;
  studentCount: number;
  /** Tỉ lệ nộp = lượt đã nộp ÷ tổng lượt được giao, làm tròn %. */
  submitRatePct: number;
  /** Lượt chưa nộp — gồm cả lượt quá hạn. */
  pendingCount: number;
  overdueCount: number;
}

/** Ô "đã nộp/được giao" của một học sinh ở một môn. */
export interface SubjectProgress {
  subjectId: string;
  submitted: number;
  assigned: number;
}

/** Một dòng bảng Báo cáo bài tập. */
export interface StudentProgressRow {
  student: HomeroomStudent;
  bySubject: SubjectProgress[];
  /** Bài chưa nộp — gồm cả quá hạn. */
  pending: number;
  overdue: number;
}

/** Một cột môn: nhãn + số bài đã giao trong khoảng ngày. */
export interface SubjectColumn {
  id: string;
  label: string;
  assigned: number;
}

/** Bốn dải hoàn thành của popup Tổng hợp nhanh. */
export type CompletionBand = 'excellent' | 'good' | 'improve' | 'weak';

/** Một ô học sinh trong popup Tổng hợp nhanh. */
export interface CompletionTile {
  student: HomeroomStudent;
  done: number;
  total: number;
  missing: number;
  overdue: number;
  band: CompletionBand;
}

/** Bộ lọc trạng thái ở màn Bài tập của một học sinh. */
export type SubmissionFilter = 'all' | 'pending' | 'submitted';

/** Một dòng bảng Bài tập của một học sinh. */
export interface StudentAssignmentRow {
  assignment: HomeroomAssignment;
  subject: HomeroomSubject;
  status: SubmissionStatus;
  score: number | null;
}
