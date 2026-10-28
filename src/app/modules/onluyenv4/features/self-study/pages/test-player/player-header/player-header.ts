import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlProgress } from '@edmicro/olkit/progress'
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';
import { OlIcon } from '@edmicro/olkit-icons';;

/**
 * Thanh trên màn làm bài — Figma `431:3721`: ← Thoát · đồng hồ · tên đề ·
 * tiến trình · Nộp bài.
 *
 * Từ 2026-10-07 nằm TRONG header của khung (route `header: { variant:
 * 'custom' }`, `<ng-template appHeaderContent>` ở `test-player.html`): một
 * header duy nhất, dính đỉnh khi cuộn — luôn thấy giờ và số câu đã làm. Bản
 * trước là thẻ `ol-card` riêng nằm DƯỚI header chung (hai header chồng nhau).
 *
 * Nút Nộp KHOÁ tới khi qua 2/3 thời gian (người dùng chốt 2026-09-30).
 * Tooltip nằm trên lớp bọc chứ không trên nút: nút `disabled` không nhận sự
 * kiện chuột nên tooltip gắn vào nó không bao giờ hiện.
 *
 * Màn hẹp (dưới 640px bề ngang khối): hàng 1 là đồng hồ + Nộp, tên đề xuống
 * hàng 2 và cắt ở hai dòng.
 */
@Component({
  selector: 'app-player-header',
  standalone: true,
  imports: [OlIcon, OlButton, OlProgress, OlTooltipDirective],
  templateUrl: './player-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Host chiếm phần còn lại của hàng header: mặc định `inline` thì khối
  // `flex-1` bên trong co về 0 — tên đề và thanh tiến trình biến mất (đo
  // 2026-10-07).
  host: { class: 'flex min-w-0 flex-1' },
})
export class PlayerHeader {
  readonly clock = input.required<string>();
  readonly title = input<string>('');
  /** Còn dưới 5 phút — đồng hồ đổi màu cảnh báo. */
  readonly urgent = input<boolean>(false);
  /** Rỗng = nộp được; có chữ = lý do đang khoá, hiện trong tooltip. */
  readonly submitHint = input<string>('');
  readonly submit = output<void>();
  /** Bấm ← Thoát — màn điều hướng; `leavePlayerGuard` hỏi khi chưa nộp. */
  readonly exit = output<void>();

  /** Số câu đã trả lời / tổng số câu — thanh tiến trình. */
  readonly answered = input<number>(0);
  readonly total = input<number>(0);
  protected readonly percent = computed(() =>
    this.total() ? Math.round((this.answered() / this.total()) * 100) : 0,
  );
  protected readonly progressLabel = computed(
    () => `Đã làm ${this.answered()}/${this.total()} câu`,
  );

  protected readonly clockIconClass = computed(() =>
    this.urgent() ? 'shrink-0 text-fg-danger' : 'shrink-0 text-fg-warning',
  );
}
