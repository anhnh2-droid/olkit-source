import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';
import { OlIcon } from '@edmicro/olkit-icons';;
import { EXAM_STUDENT } from '../../../../shared/models/exam-student';

/** Hai trạng thái của header thi: đang làm bài / xem kết quả. */
export type ExamHeaderMode = 'attempt' | 'result';

/**
 * Header thi — navy 2 hàng, theo ảnh trang thi kythi (user gửi 2026-11-16):
 * hàng 1: mã hs + chip email · đồng hồ · Đang trực tuyến · Nộp bài ·
 * toàn màn hình; hàng 2: môn | ngày thi.
 *
 * Nút Nộp KHOÁ tới khi qua 2/3 thời gian (người dùng chốt 2026-09-30).
 * Tooltip nằm trên lớp bọc chứ không trên nút: nút `disabled` không nhận sự
 * kiện chuột nên tooltip gắn vào nó không bao giờ hiện.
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
  imports: [OlIcon, OlButton, OlTooltipDirective],
  templateUrl: './player-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Dính đỉnh + tràn ra mép cột (`-mx-4 -mt-4`): cột cha có `p-4`, desktop
  // `ps-0` nên chỉ tràn phải (`md:ml-0`) — tràn cả trái là lấn ra ngoài trang.
  host: { class: 'sticky top-0 z-30 -mx-4 -mt-4 block md:ml-0' },
})
export class PlayerHeader {
  readonly mode = input<ExamHeaderMode>('attempt');
  /** Tên đề — hàng 2, trước môn (user chốt Q4 2026-11-20). */
  readonly title = input<string>('');
  /** Môn của đề — hàng 2. */
  readonly subjectName = input<string>('');
  /** Ngày thi dd/MM/yyyy — hàng 2. */
  readonly examDate = input<string>('');
  /** Đồng hồ đếm ngược, dạng HH:MM:SS (chỉ `attempt`). */
  readonly clock = input<string>('--:--:--');
  /** Còn dưới 5 phút — đồng hồ đổi màu cảnh báo. */
  readonly urgent = input<boolean>(false);
  /** Rỗng = nộp được; có chữ = lý do đang khoá, hiện trong tooltip. */
  readonly submitHint = input<string>('');
  /** Điểm đạt được, vd "14/44 điểm" (chỉ `result`). */
  readonly scoreLabel = input<string>('');
  readonly submit = output<void>();
  /** Bấm ← : `attempt` thì `leavePlayerGuard` hỏi khi chưa nộp; `result` về danh sách. */
  readonly exit = output<void>();
  /** Bấm toàn màn hình — trang bật/tắt `requestFullscreen()`. */
  readonly toggleFullscreen = output<void>();

  /** Tài khoản thi mẫu — mã hs + email thi, khác tài khoản đăng nhập app. */
  protected readonly student = EXAM_STUDENT;

  protected readonly clockIconClass = computed(() =>
    this.urgent() ? 'shrink-0 text-fg-danger' : 'shrink-0 text-white',
  );
  protected readonly exitLabel = computed(() =>
    this.mode() === 'result' ? 'Về danh sách đề' : 'Thoát bài làm',
  );
}
