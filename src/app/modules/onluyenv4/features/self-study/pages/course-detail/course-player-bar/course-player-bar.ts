import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlToggle } from '@edmicro/olkit/forms-toggle';
import { OlIcon } from '@edmicro/olkit-icons';

/**
 * Thanh trên của màn học — `features/self-study/pages/course-detail/`.
 * Tài liệu: `docs/pages/self-study-lessons.md`.
 *
 * Ba phần theo ảnh thiết kế người dùng gửi (2026-12-02): **Thoát** bên trái ·
 * tên mục đang học ở giữa (viên thuốc nền xanh nhạt) · **Xem mục lục** +
 * công tắc xanh lá bên phải.
 *
 * ## Tên mục nằm giữa, không nằm sát trái
 *
 * Căn giữa bằng `flex-1` + `text-center` chứ không `justify-between`: hai bên
 * thanh rộng khác nhau (trái một nút, phải một nhãn + công tắc), nên
 * `justify-between` cho ra một "tâm" lệch sang trái thấy rõ ở 1280px. Viên
 * thuốc tự co theo chỗ còn lại và cắt chữ bằng `truncate` khi hết chỗ.
 *
 * ## Công tắc mục lục là `model()`, không phải cặp input + output
 *
 * Trang cha giữ trạng thái mở/đóng (nó còn dùng để co khung video), còn thanh
 * này chỉ bật/tắt. `model()` cho `[(outlineOpen)]` ở một chỗ thay vì
 * `[outlineOpen]` + `(outlineOpenChange)` ở hai chỗ phải tự giữ đồng bộ.
 *
 * ## Lệch thiết kế đã biết
 *
 * Ảnh thiết kế vẽ icon mục lục NẰM TRONG núm công tắc. `ol-toggle` không có
 * khe cắm icon trong núm, nên icon đặt cạnh nhãn chữ. Không sửa
 * `projects/olkit/` cho một màn — ghi vào mục "Còn nợ" của tài liệu màn.
 */
@Component({
  selector: 'app-course-player-bar',
  standalone: true,
  imports: [OlButton, OlToggle, OlIcon],
  templateUrl: './course-player-bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Dính đỉnh: mục lục bên phải cuộn dài, cuộn xuống vẫn phải thấy nút Thoát.
  host: { class: 'sticky top-0 z-30 block' },
})
export class CoursePlayerBar {
  /** Tên mục đang học — chữ trong viên thuốc giữa thanh. */
  readonly lessonTitle = input<string>('');
  /** Mục lục bên phải đang mở hay không. */
  readonly outlineOpen = model<boolean>(true);
  /** Bấm Thoát — trang cha quay về danh sách khoá học. */
  readonly exit = output<void>();
}
