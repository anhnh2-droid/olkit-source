import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton, OlCard, OlIcon, OlTooltipDirective } from '@edmicro/olkit';

/**
 * Thanh trên màn làm bài — Figma `431:3721`: đồng hồ · tên đề · Nộp bài.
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
  imports: [OlCard, OlIcon, OlButton, OlTooltipDirective],
  templateUrl: './player-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayerHeaderComponent {
  readonly clock = input.required<string>();
  readonly title = input<string>('');
  /** Còn dưới 5 phút — đồng hồ đổi màu cảnh báo. */
  readonly urgent = input<boolean>(false);
  /** Rỗng = nộp được; có chữ = lý do đang khoá, hiện trong tooltip. */
  readonly submitHint = input<string>('');
  readonly submit = output<void>();

  protected readonly clockIconClass = computed(() =>
    this.urgent() ? 'shrink-0 text-fg-danger' : 'shrink-0 text-fg-warning',
  );
}
