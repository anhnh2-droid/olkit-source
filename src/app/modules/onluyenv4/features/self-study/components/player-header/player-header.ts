import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon } from '@edmicro/olkit-icons';
import { EXAM_STUDENT } from '../../../../shared/models/exam-student';

/** Hai trạng thái của header thi: đang làm bài / xem kết quả. */
export type ExamHeaderMode = 'attempt' | 'result';

/**
 * Header thi — navy 2 hàng, theo thiết kế Stitch SC02 (bố cục user chốt
 * 2026-11-23, cập nhật 13:38 cùng ngày): trái hàng 1: ← · mã hs + chip email;
 * trái hàng 2: môn (semibold) | tên đề (dấu "|" ngăn cách, truncate 1 dòng —
 * KHÔNG còn ngày thi), thụt `pl-12` để tên môn thẳng dưới mã hs; phải
 * (thứ tự): đồng hồ text thường (không box) · toàn màn hình · Nộp bài
 * (trắng, cuối cùng). Pill trạng thái "Đang trực tuyến" đã bỏ hẳn (2026-11-23).
 * Mobile (< sm): đồng hồ căn giữa header (absolute left-1/2 -translate-x-1/2
 * trong hàng relative; về static từ sm — user 2026-11-23 17:01, chọn căn giữa
 * thay vì căn trái; hai bên không đối xứng nên justify-between không cho tâm thật).
 * Dấu "|" CHỈ dùng ở dòng 2 header này — tiêu đề câu SC02/SC06 vẫn không "|".
 *
 * Nút Nộp LUÔN bật và luôn mở pop-up xác nhận — quy định mới (user chốt
 * 2026-11-25): nộp được ở bất kỳ thời điểm nào, không còn luật khóa 2/3
 * thời gian, không còn toast nộp sớm (Stitch Q8 cũ đã bị thay thế). Cổng
 * khóa 2/3 trước đây nằm ở `TestPlayer.submit()`, nay đã gỡ.
 *
 * Đồng hồ KHÔNG đổi màu khi sắp hết giờ (Stitch không có cảnh báo — bỏ
 * input `urgent` và cảnh báo icon đỏ ≤ 5 phút).
 *
 * Màn kết quả (`mode="result"`): thay đồng hồ + Nộp bằng điểm đạt được và nút
 * về danh sách đề; hàng 2 thêm "· Đã nộp".
 *
 * ol-button KHÔNG có biến thể ghost trắng trên nền navy (`ghost` là chữ tối
 * trên nền trong suốt) — hai nút chỉ-icon (Thoát, toàn màn hình) dùng `<button>`
 * trần với class Tailwind, ghi ở spec (khoảng trống thư viện).
 */
@Component({
  selector: 'app-player-header',
  standalone: true,
  imports: [OlIcon, OlButton],
  templateUrl: './player-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Dính đỉnh + tràn ra mép cột (`-mx-4 -mt-4`): cột cha có `p-4`, desktop
  // `ps-0` nên chỉ tràn phải (`md:ml-0`) — tràn cả trái là lấn ra ngoài trang.
  host: { class: 'sticky top-0 z-30 -mx-4 -mt-4 block md:ml-0' },
})
export class PlayerHeader {
  readonly mode = input<ExamHeaderMode>('attempt');
  /** Tên đề — hàng 2, sau môn (user chốt 2026-11-23: môn · tên đề). */
  readonly title = input<string>('');
  /** Môn của đề — hàng 2, trước tên đề. */
  readonly subjectName = input<string>('');
  /** Đồng hồ đếm ngược, dạng HH:MM:SS (chỉ `attempt`). */
  readonly clock = input<string>('--:--:--');
  /** Điểm đạt được, vd "14/44 điểm" (chỉ `result`). */
  readonly scoreLabel = input<string>('');
  readonly submit = output<void>();
  /** Bấm ← : `attempt` thì `leavePlayerGuard` hỏi khi chưa nộp; `result` về danh sách. */
  readonly exit = output<void>();
  /** Bấm toàn màn hình — trang bật/tắt `requestFullscreen()`. */
  readonly toggleFullscreen = output<void>();

  /** Tài khoản thi mẫu — mã hs + email thi, khác tài khoản đăng nhập app. */
  protected readonly student = EXAM_STUDENT;

  protected readonly exitLabel = computed(() =>
    this.mode() === 'result' ? 'Về danh sách đề' : 'Thoát bài làm',
  );
}
