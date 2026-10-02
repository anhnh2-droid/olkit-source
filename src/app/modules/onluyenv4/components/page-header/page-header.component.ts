import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Đầu trang: tiêu đề, mô tả, và chỗ cắm hàng nút bên phải.
 *
 * ## Vì sao là component chứ không chép mỗi màn một đoạn
 *
 * Mọi màn nghiệp vụ mở đầu bằng cùng một khối. Chép tay thì khoảng cách và cỡ
 * chữ trôi khỏi nhau sau vài màn — màn này `mb-4`, màn kia `mb-6`, và không ai
 * nhận ra cho tới lúc xem hai màn cạnh nhau.
 *
 * ## Không nhận `breadcrumb` làm dữ liệu
 *
 * Đường dẫn phân cấp nhận qua slot chứ không qua mảng: `ol-breadcrumb` đã có
 * sẵn cách khai riêng, bọc thêm một lớp dữ liệu nữa chỉ để truyền xuống là
 * thừa, và mỗi lần thư viện thêm thuộc tính lại phải mở rộng lớp bọc.
 *
 * ```html
 * <app-page-header title="Lớp học số" description="Các lớp bạn đang tham gia">
 *   <ol-breadcrumb breadcrumb>…</ol-breadcrumb>
 *   <ol-button actions>Tham gia lớp</ol-button>
 * </app-page-header>
 * ```
 */
@Component({
  selector: 'app-page-header',
  standalone: true,
  templateUrl: './page-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly description = input<string>('');
}
