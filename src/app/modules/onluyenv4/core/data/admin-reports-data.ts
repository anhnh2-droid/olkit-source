import ADMIN_REPORTS from './admin-reports.json';
import type { AdminReportGroup } from '../../shared/models/admin-reports.types';

/**
 * Mục lục báo cáo của Ban giám hiệu — ba nhóm, 12 thẻ.
 *
 * Đây là BẢN ĐỒ TÍNH NĂNG, không phải dữ liệu mẫu chờ API thay: danh sách loại
 * báo cáo mà sản phẩm có là một hằng số của app, đổi khi dựng thêm màn chứ
 * không đổi theo trường hay theo người đăng nhập. Vẫn giữ ở `core/data/` như mọi
 * nguồn dữ liệu khác của module: ngày các báo cáo bật/tắt theo gói của trường,
 * chỗ phải sửa là file này, không phải template của màn.
 *
 * Thứ tự nhóm và thứ tự thẻ trong nhóm là thứ tự HIỆN: màn không sắp lại, không
 * lọc. Đổi thứ tự thì sửa ở `admin-reports.json`.
 */
export const ADMIN_REPORT_GROUPS = ADMIN_REPORTS as AdminReportGroup[];
