/**
 * Kiểu màn **Báo cáo học liệu số** — `/onluyenv4/lms-report` và màn chi tiết
 * `/onluyenv4/lms-report/:teacherId`.
 *
 * Màn danh sách xếp theo GIÁO VIÊN: mỗi dòng một thầy cô, ba cột số là học
 * liệu số họ đã biên soạn và mức duyệt dùng chung đạt được. Màn chi tiết liệt
 * kê TỪNG học liệu của một thầy cô.
 *
 * ## Một nguồn: từng học liệu, không phải ba con số gói sẵn
 *
 * Hai màn phải khớp nhau — mở chi tiết mà đếm tay ra số khác bảng tổng là lỗi
 * không ai gỡ nổi. Nên tầng dữ liệu chỉ giữ `LmsMaterial` (một bản ghi = một
 * học liệu); màn danh sách ĐẾM, màn chi tiết LIỆT KÊ. Gói sẵn tổng thì hai màn
 * thành hai nguồn, và chúng sẽ trôi khỏi nhau.
 *
 * Bộ lọc Môn · Khối cũng cần dữ liệu lẻ: gói sẵn tổng theo giáo viên thì lọc
 * theo khối không chia nhỏ được nữa.
 */

/** Giáo viên trong danh sách — `initials` dựng sẵn cho `ol-avatar`. */
export interface LmsReportTeacher {
  id: string;
  name: string;
  /** Hai chữ cái đầu + cuối của tên, ví dụ "Nguyễn Anh Sơn" → "NS". */
  initials: string;
  /** Tài khoản đăng nhập — đầu màn chi tiết hiện cái này, như bản thiết kế. */
  email: string;
}

/**
 * MỘT học liệu số do một giáo viên biên soạn.
 *
 * `department` ⟹ `school`: học liệu lên cấp sở thì trước đó đã qua cấp
 * trường. Hàm dựng kiểm bất biến này lúc đọc JSON.
 */
export interface LmsMaterial {
  id: string;
  teacherId: string;
  subjectId: string;
  gradeId: string;
  title: string;
  /** Số tiết dạy của học liệu, 1–3. */
  periods: number;
  /** Đã được duyệt dùng chung CẤP TRƯỜNG. */
  school: boolean;
  /** Đã được duyệt dùng chung CẤP SỞ. */
  department: boolean;
}

/** Một dòng bảng: giáo viên kèm ba tổng đã đếm theo bộ lọc đang áp dụng. */
export interface LmsReportRow {
  teacher: LmsReportTeacher;
  created: number;
  school: number;
  department: number;
}

/** Mục của hai ô chọn trên đầu màn. */
export interface LmsReportOption {
  id: string;
  name: string;
}

/** Bộ lọc đang ÁP DỤNG (đã bấm "Tìm kiếm"); `null` = không lọc theo tiêu chí đó. */
export interface LmsReportFilter {
  subjectId: string | null;
  gradeId: string | null;
}

/** Ba cột số sắp xếp được — đúng thứ tự cột trên bảng. */
export type LmsReportSortKey = 'created' | 'school' | 'department';
