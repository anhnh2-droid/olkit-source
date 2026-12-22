import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OlCard } from '@edmicro/olkit/card';
import { OlIconShape } from '@edmicro/olkit-icons';
import type { AdminReportCard } from '../../../../../shared/models/admin-reports.types';

/**
 * Một thẻ loại báo cáo trên mục lục `/onluyenv4/admin-reports`.
 *
 * ## Thẻ là một liên kết, không phải `<div>` bắt `(click)`
 *
 * Cả thẻ là vùng bấm của MỘT `<a routerLink>`: Tab tới được, chuột giữa và
 * "Mở ở tab mới" dùng được, trình đọc màn hình đọc ra "liên kết" kèm tên báo
 * cáo. `<div (click)>` mất cả bốn thứ đó và phải vá lại từng cái bằng
 * `tabindex` + `keydown` — vá xong vẫn không mở được tab mới.
 *
 * `ol-card` không tự dựng `<a>` (input `href` của nó chỉ đổi con trỏ chuột),
 * nên thẻ `<a>` bọc NGOÀI `ol-card` — cùng cách làm với `app-practice-card`.
 *
 * ## Viền: để NGUYÊN viền liền của `ol-card`
 *
 * Ảnh thiết kế vẽ thẻ viền ĐỨT NÉT. Bỏ nét đứt theo yêu cầu người dùng
 * 2026-12-17: ảnh là mẫu BỐ CỤC, còn phần nhìn đi theo style chung của khu
 * Ôn Luyện v4.
 *
 * Mọi thẻ bấm được khác trong module (`app-practice-card`, `app-course-card`,
 * thẻ công cụ AI ở trang chủ giáo viên) đều là `ol-card` viền LIỀN
 * `border-default`, sáng lên màu thương hiệu kèm bóng nổi khi rê chuột. Giữ
 * riêng màn này nét đứt thì 12 thẻ ở đây đọc ra một loại phần tử khác hẳn
 * phần còn lại của sản phẩm — mà chúng làm đúng một việc giống nhau: mở một
 * màn.
 *
 * Bản trước vá nét đứt bằng `[&>div]:border-dashed`, một class nhắm vào thẻ
 * `<div>` BÊN TRONG `ol-card` (component không có trục kiểu viền, và class
 * viền của nó không nằm ở host). Bỏ nét đứt thì bỏ luôn được chỗ vá đó: thẻ
 * giờ chỉ dùng API công khai của `ol-card`.
 */
@Component({
  selector: 'app-report-card',
  standalone: true,
  imports: [RouterLink, OlCard, OlIconShape],
  templateUrl: './report-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportCard {
  readonly card = input.required<AdminReportCard>();

  /**
   * Đường dẫn tới màn báo cáo — `id` của thẻ là đoạn URL con.
   *
   * Dựng TUYỆT ĐỐI (`/onluyenv4/admin-reports/<id>`) chứ không tương đối: thẻ
   * nằm sâu hai tầng component so với route, nên `routerLink` tương đối phải
   * kèm `relativeTo` và một `ActivatedRoute` tiêm vào chỉ để ghép đường — một
   * phụ thuộc vào vị trí trong cây route mà thẻ không cần biết.
   */
  protected readonly link = computed(() => `/onluyenv4/admin-reports/${this.card().id}`);
}
