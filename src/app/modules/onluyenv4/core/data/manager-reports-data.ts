import MANAGER_REPORTS from './manager-reports.json';
import type { ReportIndexGroup } from '../../shared/models/report-index.types';

/**
 * Mục lục báo cáo của Phòng / Sở GD — `/onluyenv4/manager-reports`.
 *
 * Đây là BẢN ĐỒ TÍNH NĂNG, không phải dữ liệu mẫu chờ API thay: danh sách
 * loại báo cáo mà sản phẩm có là một hằng số của app, đổi khi dựng thêm màn
 * chứ không đổi theo Sở hay theo người đăng nhập. Cùng lý do và cùng chỗ với
 * `admin-reports-data.ts` của Ban giám hiệu.
 *
 * Thứ tự nhóm và thứ tự thẻ trong nhóm là thứ tự HIỆN: màn không sắp lại,
 * không lọc. Đổi thứ tự thì sửa ở `manager-reports.json`.
 *
 * Hôm nay đúng MỘT thẻ. Mục lục một thẻ trông thừa, nhưng người dùng chốt
 * 2026-12-22 là giữ: các báo cáo còn lại của Phòng / Sở sẽ lần lượt thêm vào
 * đây, và đổi kiểu điều hướng giữa chừng thì mọi đường dẫn đã chia sẻ đều gãy.
 */
export const MANAGER_REPORT_GROUPS = MANAGER_REPORTS as ReportIndexGroup[];
