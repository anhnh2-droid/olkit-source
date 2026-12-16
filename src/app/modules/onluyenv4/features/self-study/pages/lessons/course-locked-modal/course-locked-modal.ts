import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlModal } from '@edmicro/olkit/modal';

/**
 * Hộp thông báo "khoá học chưa có trong gói" của màn Bài giảng — mở khi người
 * học bấm vào một thẻ khoá (quyết 2026-12-15, người dùng).
 *
 * ## Vì sao KHÔNG dùng lại `app-exam-confirm-modal`
 *
 * Hộp đó là hộp XÁC NHẬN: hai nút ngang sức, nút phải làm tiếp việc người
 * dùng vừa định làm ("Rời bài làm", "Làm lại"). Ở đây việc người học vừa định
 * làm — vào học — là việc KHÔNG làm được, nút nào cũng không mở nổi khoá. Hai
 * nút ngang sức sẽ đọc như "Huỷ / Vào học", tức là hứa sai.
 *
 * Hộp này vì thế có ổ khoá ở phần đầu để nói ngay chuyện gì xảy ra, một nút
 * đóng, và một lối đi TIẾP (xem gói học tập) thay cho nút xác nhận.
 *
 * ## Tên khoá nằm trong phần thân, không nằm ở tiêu đề
 *
 * Tiêu đề giữ nguyên "Khoá học chưa được mở" cho mọi khoá. Nhét tên khoá vào
 * tiêu đề thì với tên dài nhất của màn ("Giáo dục quốc phòng và an ninh 12")
 * tiêu đề tràn hai dòng ở hộp `sm` (448px), và dòng chữ quan trọng nhất —
 * chuyện gì vừa xảy ra — bị đẩy xuống dưới nếp gấp của hộp trên màn điện
 * thoại nằm ngang.
 *
 * ## Không tự điều hướng
 *
 * Nút "Xem gói học tập" phát `viewPackages` chứ không tự `routerLink`: màn
 * ngoài còn phải đóng hộp trước khi đi, và nơi đến (`/onluyenv4/profile`) là
 * quyết định của màn chứ không của một hộp thoại. Xem `Lessons`.
 */
@Component({
  selector: 'app-course-locked-modal',
  standalone: true,
  imports: [OlButton, OlModal],
  templateUrl: './course-locked-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CourseLockedModal {
  readonly isOpen = model<boolean>(false);

  /**
   * Tên khoá vừa bị bấm, ví dụ "Tin học 12". Chuỗi RỖNG là hợp lệ: hộp lúc đó
   * nói chung chung ("Khoá học này…") thay vì in ra một câu có chỗ trống.
   */
  readonly courseName = input<string>('');

  /** Người học muốn xem các gói học tập đang có. */
  readonly viewPackages = output<void>();

  /** Cụm chỉ khoá học trong câu mô tả — có tên thì gọi tên, không thì "này". */
  protected readonly subject = computed(() => {
    const name = this.courseName().trim();
    return name ? `Khoá học "${name}"` : 'Khoá học này';
  });
}
