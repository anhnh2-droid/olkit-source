import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MANAGER_REPORT_GROUPS } from '../../../../core/data/manager-reports-data';
import { ReportCard } from '../../../../shared/components/report-card/report-card';

/**
 * Báo cáo, thống kê (Phòng / Sở GD) — `/onluyenv4/manager-reports`.
 *
 * MỤC LỤC, không phải báo cáo: mỗi thẻ mở một màn báo cáo riêng. Cùng khuôn
 * với mục lục của Ban giám hiệu (`AdminReports`) và dùng chung đúng một thẻ
 * `app-report-card` ở `shared/components/`.
 *
 * ## Vì sao giữ mục lục khi mới có MỘT thẻ
 *
 * Bản đầu (2026-12-22) cho mục menu đi thẳng vào báo cáo, vì một mục lục một
 * thẻ là bắt người dùng bấm thêm một nhát. Người dùng chốt ngược lại trong
 * cùng ngày: giữ màn trung gian.
 *
 * Lý do đứng vững hơn lý do ban đầu — các báo cáo khác của Phòng / Sở sẽ lần
 * lượt thêm vào đây, mà đổi kiểu điều hướng giữa chừng thì mọi đường dẫn đã
 * chia sẻ đều gãy, và người dùng đã quen bấm một nhát phải học lại.
 *
 * Thêm báo cáo thứ hai = thêm một thẻ vào `core/data/manager-reports.json` và
 * một route con trong `manager-reports.routes.ts`. Màn này không phải sửa gì:
 * nó chỉ biết `id` của thẻ, không biết đích là trang chờ hay màn thật.
 *
 * ## Không có `app-page-header`
 *
 * Tiêu đề trang ("Báo cáo, thống kê") đã là `<h1>` của thanh trên, do khung
 * dựng từ nhãn mục menu — thêm một `<h1>` nữa trong nội dung là hai tiêu đề
 * chữ y hệt nhau cách nhau 16px. Nội dung vì thế bắt đầu thẳng từ `<h2>` của
 * nhóm, cùng cách `AdminReports` làm.
 *
 * ## Không có trạng thái rỗng
 *
 * `MANAGER_REPORT_GROUPS` là bản đồ tính năng cố định của sản phẩm, không
 * phải dữ liệu lấy về. Danh sách rỗng nghĩa là bản dựng hỏng, không phải "Sở
 * này chưa có báo cáo nào" — vẽ một `ol-empty` lịch sự ở đó chỉ giấu mất lỗi.
 */
@Component({
  selector: 'app-manager-reports',
  standalone: true,
  imports: [ReportCard],
  templateUrl: './manager-reports.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ManagerReports {
  /** Các nhóm báo cáo, theo đúng thứ tự hiện. */
  readonly groups = MANAGER_REPORT_GROUPS;
}
