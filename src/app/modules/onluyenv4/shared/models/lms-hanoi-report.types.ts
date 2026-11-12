import type { BadgeColor } from '@edmicro/olkit/badge';

/**
 * Kiểu màn Trục LMS Hà Nội — `docs/pages/lms-hanoi-report.md`.
 *
 * Bảng 4 cột: **Tên chỉ số · Diễn giải · Dữ liệu · Ghi chú**. Mỗi dòng là một
 * chỉ số của RIÊNG trường đang đăng nhập, không phải một trường trong danh sách.
 */

/**
 * Badge của MỘT ô cột *Dữ liệu*.
 *
 * Cả 23 ô đều là badge (2026-11-12) — `metricBadge()` dựng nhãn từ
 * `metricFigure()` rồi chọn màu. Màu chỉ mang nghĩa ở hai chỗ: cờ Có/Không và
 * phần trăm có ngưỡng; số đếm trần để xám.
 */
export interface LmsBadge {
  label: string;
  color: BadgeColor;
}

/** Nhóm chỉ số — mỗi nhóm một hàng tiêu đề chen giữa thân bảng. */
export type LmsMetricGroupId =
  | 'connection'
  | 'accounts'
  | 'daily'
  | 'online-teaching'
  | 'shared-material'
  | 'teacher-authoring'
  | 'student-activity';

/** Bảy nhóm theo đúng thứ tự hiện trên bảng. */
export const LMS_METRIC_GROUPS: readonly {
  readonly id: LmsMetricGroupId;
  readonly label: string;
}[] = [
  { id: 'connection', label: 'Kết nối Trục' },
  { id: 'accounts', label: 'Tài khoản' },
  { id: 'daily', label: 'Hoạt động trong ngày' },
  { id: 'online-teaching', label: 'Dạy – học trực tuyến' },
  { id: 'shared-material', label: 'Học liệu chia sẻ' },
  { id: 'teacher-authoring', label: 'Giáo viên biên soạn' },
  { id: 'student-activity', label: 'Học sinh' },
];

/** Kỳ báo cáo — bộ chọn trên đầu màn. */
export interface LmsSnapshot {
  /**
   * Độ lệch phút tới lúc Trục chụp số liệu.
   *
   * JSON ghi ĐỘ LỆCH chứ không ghim ngày (`docs/structure.md` mục 4): ghim
   * `2026-11-11T14:32` thì tháng sau màn vẫn khoe "ảnh chụp 11/11", nhìn là
   * biết dữ liệu chết.
   */
  takenMinutesAgo: number;
  /** Epoch GIÂY của thời điểm chụp — suy từ `takenMinutesAgo` lúc đọc. */
  takenAtEpochSec: number;
  /**
   * Cửa sổ tích luỹ của các chỉ số "trong kỳ", đếm ngược từ lúc chụp.
   *
   * Chỉ số ảnh chụp (tổng tài khoản, đã kích hoạt, hoạt động trong ngày) KHÔNG
   * dùng cửa sổ này — chúng là trạng thái tại đúng thời điểm chụp.
   */
  windowDays: number;
  /** Nhịp chụp của Trục, để màn nói được bao giờ có ảnh mới. */
  everyMinutes: number;
}

/** Kiểu dữ liệu của cột *Dữ liệu*. Thêm kiểu thì sửa cả bảng định dạng và template. */
export type LmsMetricValueKind = 'flag' | 'count' | 'ratio' | 'percent' | 'duration' | 'hourly';

/**
 * Giá trị một chỉ số.
 *
 * `hourly` giữ nguyên 24 số để sau này vẽ được đường 24 giờ; bảng chỉ hiện đỉnh
 * và giờ đạt đỉnh (`docs/pages/lms-hanoi-report.md` mục 6).
 */
export type LmsMetricValue =
  | { kind: 'flag'; value: boolean }
  | { kind: 'count'; value: number; unit: string }
  | { kind: 'ratio'; value: number; total: number }
  | { kind: 'percent'; value: number }
  | { kind: 'duration'; minutes: number }
  | { kind: 'hourly'; byHour: number[]; unit: string };

/** Một dòng bảng. */
export interface LmsMetric {
  id: string;
  group: LmsMetricGroupId;
  /** Cột 1 — Tên chỉ số. */
  label: string;
  /** Cột 2 — Diễn giải: cách tính, phạm vi tính. Bắt buộc, không để rỗng. */
  description: string;
  /** Cột 3 — Dữ liệu. */
  value: LmsMetricValue;
  /** Cột 4 — Ghi chú. Bỏ trống thì ô để trắng, KHÔNG điền "—". */
  note?: string;
}

/** Trường đang đăng nhập. */
export interface LmsSchool {
  id: string;
  name: string;
  district: string;
}

/**
 * Toàn bộ dữ liệu màn — MỘT ảnh chụp.
 *
 * Màn không tự tính gì theo kỳ: Trục chụp sẵn 23 chỉ số tại một thời điểm và
 * đẩy sang, giao diện chỉ hiện đúng ảnh đó kèm thời điểm chụp. Vì vậy không có
 * bộ chọn kỳ, và cũng không có chuyện hai chỉ số trên cùng màn lệch nhau về
 * mốc thời gian.
 */
export interface LmsHanoiReport {
  school: LmsSchool;
  snapshot: LmsSnapshot;
  /** 23 chỉ số của ảnh chụp, đúng thứ tự hiện trên bảng. */
  metrics: LmsMetric[];
}

/** Một nhóm kèm các chỉ số của nó — hình dạng bảng vẽ ra. */
export interface LmsMetricSection {
  id: LmsMetricGroupId;
  label: string;
  metrics: LmsMetric[];
}
