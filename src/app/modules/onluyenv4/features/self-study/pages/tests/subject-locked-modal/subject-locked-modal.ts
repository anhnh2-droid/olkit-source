import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlModal } from '@edmicro/olkit/modal';

/**
 * Hộp thông báo "môn chưa có trong gói" của màn Danh sách đề — mở khi người
 * học chạm vào một môn khoá ở cột "Môn học" (quyết 2026-12-15, người dùng).
 *
 * ## Vì sao KHÔNG dùng lại `app-exam-confirm-modal`
 *
 * Hộp đó là hộp XÁC NHẬN: hai nút ngang sức, nút phải làm tiếp việc người dùng
 * vừa định làm ("Rời bài làm", "Làm lại"). Ở đây việc người học vừa định làm —
 * xem đề của môn — là việc KHÔNG làm được, nút nào cũng không mở nổi khoá. Hai
 * nút ngang sức sẽ đọc như "Huỷ / Xem đề", tức là hứa sai.
 *
 * Hộp này vì thế có ổ khoá ở phần đầu để nói ngay chuyện gì xảy ra, một nút
 * đóng, và một lối đi TIẾP (xem gói học tập) thay cho nút xác nhận.
 *
 * ## Quan hệ với `app-course-locked-modal` của màn Bài giảng
 *
 * Hai hộp cùng HÌNH DẠNG (ổ khoá vàng, một nút đóng, một lối xem gói) nhưng
 * khác DANH TỪ và khác lời hứa: bên kia nói về một KHOÁ HỌC và thứ bị chặn là
 * bài giảng, bên này nói về một MÔN và thứ bị chặn là đề kiểm tra. Gộp thành
 * một component dùng chung thì mọi câu chữ phải nhận qua input
 * (`itemLabel`, `actionLabel`, `contentLabel`…) — lúc đó component không còn
 * biết nó đang nói gì, và nơi gọi mới là nơi giữ nội dung. Giữ hai bản, và
 * mỗi bản tự trỏ sang bản kia như chú thích này.
 *
 * ## Tên môn nằm trong phần thân, không nằm ở tiêu đề
 *
 * Tiêu đề giữ nguyên "Môn học chưa được mở" cho mọi môn. Nhét tên môn vào tiêu
 * đề thì với tên dài nhất của màn ("Giáo dục quốc phòng và an ninh") tiêu đề
 * tràn hai dòng ở hộp `sm` (448px), và dòng chữ quan trọng nhất — chuyện gì
 * vừa xảy ra — bị đẩy xuống dưới nếp gấp của hộp trên màn điện thoại nằm
 * ngang.
 *
 * ## Không tự điều hướng
 *
 * Nút "Xem gói học tập" phát `viewPackages` chứ không tự `routerLink`: màn
 * ngoài còn phải đóng hộp trước khi đi, và nơi đến (`/onluyenv4/profile`) là
 * quyết định của màn chứ không của một hộp thoại. Xem `Tests`.
 */
@Component({
  selector: 'app-subject-locked-modal',
  standalone: true,
  imports: [OlButton, OlModal],
  templateUrl: './subject-locked-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubjectLockedModal {
  readonly isOpen = model<boolean>(false);

  /**
   * Tên môn vừa bị chạm, ví dụ "Tin học". Chuỗi RỖNG là hợp lệ: hộp lúc đó nói
   * chung chung ("Môn học này…") thay vì in ra một câu có chỗ trống.
   */
  readonly subjectName = input<string>('');

  /** Người học muốn xem các gói học tập đang có. */
  readonly viewPackages = output<void>();

  /** Cụm chỉ môn học trong câu mô tả — có tên thì gọi tên, không thì "này". */
  protected readonly subject = computed(() => {
    const name = this.subjectName().trim();
    return name ? `Môn "${name}"` : 'Môn học này';
  });
}
