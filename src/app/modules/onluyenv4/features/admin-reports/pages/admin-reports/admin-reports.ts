import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ADMIN_REPORT_GROUPS } from '../../../../core/data/admin-reports-data';
import { ReportCard } from '../../../../shared/components/report-card/report-card';

/**
 * Báo cáo thống kê (Ban giám hiệu) — `/onluyenv4/admin-reports`.
 *
 * MỤC LỤC, không phải báo cáo: ba nhóm, 12 thẻ, mỗi thẻ mở một màn báo cáo
 * riêng. Dựng theo ảnh thiết kế người dùng gửi 2026-12-17.
 *
 * ## 12 màn báo cáo đều đang CHỜ
 *
 * Người dùng sẽ thiết kế chi tiết từng loại báo cáo sau. Đến lúc đó mỗi màn
 * chỉ cần đổi một dòng trong `admin-reports.routes.ts`; màn mục lục này không
 * phải sửa gì — nó chỉ biết `id` của thẻ, không biết đích là trang chờ hay
 * màn thật.
 *
 * ## Không có `app-page-header`
 *
 * Tiêu đề trang ("Báo cáo thống kê") đã là `<h1>` của thanh trên, do khung
 * dựng từ nhãn mục menu — thêm một `<h1>` nữa trong nội dung là hai tiêu đề
 * chữ y hệt nhau cách nhau 16px, và nhóm đầu tiên của thiết kế vốn cũng mang
 * đúng cái tên ấy, thành ra ba lần.
 *
 * Vì vậy nội dung bắt đầu thẳng từ `<h2>` của nhóm — xem chú thích tương tự ở
 * `home-hero.html` về cấp tiêu đề.
 *
 * ## Không có trạng thái rỗng
 *
 * `ADMIN_REPORT_GROUPS` là bản đồ tính năng cố định của sản phẩm, không phải
 * dữ liệu lấy về (xem `core/data/admin-reports-data.ts`). Danh sách rỗng
 * nghĩa là bản dựng hỏng, không phải "trường này chưa có báo cáo nào" — vẽ
 * một `ol-empty` lịch sự ở đó chỉ giấu mất lỗi.
 */
@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [ReportCard],
  templateUrl: './admin-reports.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminReports {
  /** Ba nhóm báo cáo, theo đúng thứ tự hiện. */
  readonly groups = ADMIN_REPORT_GROUPS;
}
