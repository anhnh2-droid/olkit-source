import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlModal } from '@edmicro/olkit/modal';

/**
 * Hộp thông báo "môn chưa có trong gói" của màn Tự luyện — mở khi người học
 * bấm vào một thẻ môn khoá.
 *
 * ## Vì sao KHÔNG dùng lại `app-course-locked-modal`
 *
 * Hộp của màn Bài giảng nói đúng thứ màn đó bán: "chưa thể VÀO HỌC", "mở toàn
 * bộ BÀI GIẢNG". Người học ở đây vừa bấm vào một ngân hàng câu hỏi, không
 * phải một khoá video — dùng lại nguyên văn thì hộp hứa sai món hàng, và câu
 * "mở toàn bộ bài giảng" còn làm họ tưởng gói kia cũng mở phần tự luyện.
 *
 * Hai hộp vì thế đứng riêng, mỗi hộp một bộ chữ. Chỗ dùng chung thật sự là
 * `ol-modal` bên dưới, không phải lớp bọc này.
 *
 * KHÔNG dời cả hai lên `features/self-study/components/`: dời là việc đúng khi
 * hai màn dùng CÙNG một mảnh, còn ở đây chúng chỉ giống nhau về khung.
 *
 * ## Vì sao KHÔNG dùng `app-exam-confirm-modal`
 *
 * Hộp đó là hộp XÁC NHẬN: hai nút ngang sức, nút phải làm tiếp việc người
 * dùng vừa định làm. Ở đây việc họ vừa định làm — luyện tập — là việc KHÔNG
 * làm được, nút nào cũng không mở nổi khoá. Hai nút ngang sức sẽ đọc như
 * "Huỷ / Luyện ngay", tức là hứa sai.
 *
 * ## Tên môn nằm trong phần thân, không nằm ở tiêu đề
 *
 * Tiêu đề giữ nguyên cho mọi môn. Nhét tên môn vào tiêu đề thì với tên dài
 * nhất của màn ("Giáo dục quốc phòng và an ninh 12") tiêu đề tràn hai dòng ở
 * hộp `sm` (448px), và dòng chữ quan trọng nhất — chuyện gì vừa xảy ra — bị
 * đẩy xuống dưới nếp gấp trên màn điện thoại nằm ngang.
 *
 * ## Không tự điều hướng
 *
 * Nút "Xem gói học tập" phát `viewPackages` chứ không tự `routerLink`: màn
 * ngoài còn phải đóng hộp trước khi đi, và nơi đến là quyết định của màn chứ
 * không của một hộp thoại. Xem `Practice`.
 */
@Component({
  selector: 'app-practice-locked-modal',
  standalone: true,
  imports: [OlButton, OlModal],
  templateUrl: './practice-locked-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PracticeLockedModal {
  readonly isOpen = model<boolean>(false);

  /**
   * Tên môn vừa bị bấm, ví dụ "Tin học 12". Chuỗi RỖNG là hợp lệ: hộp lúc đó
   * nói chung chung ("Môn này…") thay vì in ra một câu có chỗ trống.
   */
  readonly courseName = input<string>('');

  /** Người học muốn xem các gói học tập đang có. */
  readonly viewPackages = output<void>();

  /** Cụm chỉ môn trong câu mô tả — có tên thì gọi tên, không thì "này". */
  protected readonly subject = computed(() => {
    const name = this.courseName().trim();
    return name ? `Phần tự luyện của "${name}"` : 'Phần tự luyện của môn này';
  });
}
