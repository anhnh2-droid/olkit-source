/**
 * Kiểu màn **Báo cáo Học liệu số** (Phòng / Sở GD) —
 * `/onluyenv4/manager-reports`.
 *
 * Nguồn là bảng Sở gửi (`documents/Bao_cao_HLS_HP.xlsx`): MỘT dòng cho mỗi
 * cặp **trường × môn**, sáu cột số. `core/data/manager-materials-report.json`
 * giữ đúng hình dạng đó, sinh bằng `scripts/gen-bao-cao-hls.cjs`.
 *
 * ## Sáu cột số, không có cột "Tổng"
 *
 * Năm loại học liệu cộng lại KHÔNG ra `pending`: 411/475 dòng thì bằng, 64
 * dòng lệch cả hai chiều (ví dụ THCS An Khánh · Giáo dục công dân: năm loại
 * cộng được 19, "Chờ duyệt" ghi 10). Nên `pending` ở đây là một con số RIÊNG
 * của file nguồn, không phải tổng — và màn không tự cộng ra cột "Tổng học
 * liệu" nào cả.
 *
 * Bịa thêm một cột tổng là tự nhận đã hiểu quan hệ giữa sáu con số này, trong
 * khi file nguồn không nói, và con số bịa ra ấy sẽ bị đem đi báo cáo tiếp.
 */

/** Sáu cột số của báo cáo — khoá khớp từng cột trong file nguồn. */
export type MaterialMetricKey =
  'lecture' | 'presentation' | 'interactive' | 'assessment' | 'selfStudy' | 'pending';

/** Sáu con số của một dòng bất kỳ (dòng gốc, dòng đã gom nhóm, hay dòng tổng). */
export type MaterialMetrics = Record<MaterialMetricKey, number>;

/**
 * Sáu cột theo ĐÚNG thứ tự và ĐÚNG tên của file nguồn.
 *
 * Đổi `label` ở đây là đổi cả đầu bảng trên màn lẫn đầu bảng trong file xuất
 * ra — hai nơi cùng đọc hằng này, nên chúng không thể lệch tên nhau.
 *
 * `short` dùng cho dải số liệu tóm tắt đầu màn, nơi sáu thẻ nằm cạnh nhau và
 * "Trình bày & minh họa" xuống ba dòng.
 */
export const MATERIAL_METRIC_COLUMNS: readonly {
  readonly key: MaterialMetricKey;
  readonly label: string;
  readonly short: string;
}[] = [
  { key: 'lecture', label: 'Bài giảng số', short: 'Bài giảng' },
  { key: 'presentation', label: 'Trình bày & minh họa', short: 'Trình bày' },
  { key: 'interactive', label: 'Tương tác & Mô phỏng', short: 'Tương tác' },
  { key: 'assessment', label: 'Kiểm tra, đánh giá', short: 'Kiểm tra' },
  { key: 'selfStudy', label: 'Hỗ trợ tự học', short: 'Tự học' },
  { key: 'pending', label: 'Chờ duyệt', short: 'Chờ duyệt' },
];

/** Mục của một ô chọn — cấp học, môn học. */
export interface ManagerReportOption {
  id: string;
  name: string;
}

/** Trường trong phạm vi Sở; `levelId` trỏ vào `levels`. */
export interface ManagerReportSchool extends ManagerReportOption {
  levelId: string;
}

/** Một dòng GỐC của file nguồn: một trường, một môn, sáu con số. */
export interface MaterialStatRow extends MaterialMetrics {
  schoolId: string;
  subjectId: string;
}

/** Toàn bộ dữ liệu màn, đọc từ JSON. */
export interface ManagerMaterialsReport {
  /** Cơ quan chủ quản — hiện ở dải thông tin trên bảng. */
  province: string;
  /** Ngày chốt số liệu, dạng `YYYY-MM-DD`. */
  snapshotAt: string;
  /** Đường dẫn file nguồn trong repo — để đối chiếu khi số trên màn bị ngờ. */
  source: string;
  levels: ManagerReportOption[];
  subjects: ManagerReportOption[];
  schools: ManagerReportSchool[];
  rows: MaterialStatRow[];
}

/**
 * Bộ lọc đang ÁP DỤNG; `null` = không lọc theo tiêu chí đó.
 *
 * Chỉ hai tiêu chí: CẤP HỌC và TRƯỜNG. Bản đầu (2026-12-22) có thêm ô Môn
 * học; người dùng bỏ 2026-12-23 cùng lúc với tab "Theo môn" — báo cáo này đọc
 * theo đơn vị quản lý (trường), còn môn chỉ là cách bóc nhỏ số liệu của một
 * trường, xem ở chế độ "Chi tiết".
 */
export interface ManagerMaterialsFilter {
  levelId: string | null;
  schoolId: string | null;
}

/**
 * Cách gom dòng.
 *
 * - `school` — mỗi trường một dòng, cộng mọi môn (139 dòng)
 * - `detail` — đúng từng dòng của file nguồn, trường × môn (475 dòng)
 *
 * Bản đầu (2026-12-22) có thêm `subject` (mỗi môn một dòng, cộng mọi
 * trường). Người dùng bỏ 2026-12-23: Phòng / Sở đọc báo cáo này theo TRƯỜNG,
 * còn bảng xếp theo môn thì không trả lời câu hỏi nào của họ. Bỏ hẳn khỏi
 * kiểu chứ không chỉ giấu tab — một nhánh không lối vào là nhánh không ai
 * chạy và không ai sửa khi dữ liệu đổi.
 */
export type MaterialGroupBy = 'school' | 'detail';

/** Một dòng BẢNG sau khi lọc và gom nhóm. */
export interface MaterialReportRow extends MaterialMetrics {
  /** Khoá `@for` — duy nhất trong một lần gom. */
  id: string;
  /**
   * Trường của dòng — bấm vào tên trường là lọc theo mã này.
   *
   * Cả hai cách gom đều xoay quanh một trường, nên trường này LUÔN có. Giữ
   * riêng khỏi `id` vì ở chế độ chi tiết `id` là `"<trường>|<môn>"`, tách ra
   * lại thì bảng phải biết quy ước ghép khoá của hàm gom.
   */
  schoolId: string;
  /** Cột đầu: tên trường. */
  label: string;
  /** Dòng phụ dưới cột đầu: cấp học, hoặc tên môn ở chế độ chi tiết. */
  sublabel: string;
}

/** Cột đang sắp xếp — `label` là cột đầu (chữ), còn lại là sáu cột số. */
export type MaterialSortKey = 'label' | MaterialMetricKey;
