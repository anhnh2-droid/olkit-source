import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OlIcon } from '@edmicro/olkit-icons';

/**
 * Đầu trang màn Bài giảng — khối nền chuyển màu thương hiệu chứa tiêu đề,
 * số khoá học và khối lớp hiện tại.
 *
 * ## Vì sao KHÔNG dùng `app-page-header`
 *
 * `app-page-header` là đầu trang dùng chung của mọi màn nghiệp vụ — hai màn
 * báo cáo của giáo viên đang dùng nó. Làm nó nổi bật lên thì hai màn kia cũng
 * đổi theo, mà ở đó một khối nền chuyển màu to là nhiễu chứ không phải nhấn
 * (user 2026-12-01: chỉ sửa màn Bài giảng). Nên màn này có đầu trang riêng.
 *
 * ## Vì sao là `section` chứ không `ol-card`
 *
 * Cùng lý do với `app-test-hero`: `ol-card` giữ nền ở thẻ BÊN TRONG
 * (`bg-neutral-primary`) nên không đổi được nền khối.
 *
 * ## Nền tối ở CẢ hai chế độ
 *
 * Nền là bậc màu số (`brand-800 → brand-600`), không phải token ngữ nghĩa:
 * token lật sáng/tối theo chế độ, mà khối này phải tối ở cả hai để chữ trắng
 * luôn đọc được. Chế độ tối hạ thêm một bậc (`brand-900 → brand-700`) cho đỡ
 * chói trên nền gần đen.
 *
 * HỆ QUẢ cho chip khối lớp: `ol-badge` không dùng được. Mọi màu của nó đều là
 * token ngữ nghĩa, nên ở chế độ tối chip sẽ thành tối-trên-tối. Chip ở đây là
 * `span` với nền trắng + chữ `brand-700` ghim cứng — hai giá trị không lật
 * theo chế độ nên tương phản giữ nguyên ở cả hai.
 *
 * Hoạ tiết là SVG nội tuyến chứ không phải file trong `assets`: ba hình tròn
 * thì chép nguyên vào template rẻ hơn một lượt tải, và nó cố ý lặp lại ngôn
 * ngữ hình tròn của ảnh bìa khoá học ngay bên dưới.
 */
@Component({
  selector: 'app-lessons-hero',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './lessons-hero.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LessonsHero {
  /** Khối lớp hiện tại của người dùng, ví dụ "Lớp 12". */
  readonly gradeLabel = input.required<string>();
}
