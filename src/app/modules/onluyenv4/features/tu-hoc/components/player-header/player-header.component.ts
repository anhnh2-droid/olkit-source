import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton, OlCard, OlIcon, OlTooltipDirective } from '@edmicro/olkit';

/** Trạng thái lưu đáp án gần nhất. */
export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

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
  template: `
    <ol-card padding="sm" rounded="lg" shadow="none">
      <div class="@container">
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 px-1">
          <div
            class="flex items-center gap-2"
            role="timer"
            [attr.aria-label]="'Thời gian còn lại ' + clock()"
          >
            <ol-icon name="solar:clock-circle-bold" size="base" [class]="clockIconClass()" />
            <span class="text-lg font-bold tabular-nums text-heading">{{ clock() }}</span>
          </div>

          <p
            class="order-last line-clamp-2 w-full text-sm font-semibold text-heading @[640px]:order-none @[640px]:w-auto @[640px]:flex-1 @[640px]:truncate @[640px]:text-center"
            [attr.title]="title()"
          >
            {{ title() }}
          </p>

          <div class="ml-auto flex items-center gap-3 @[640px]:ml-0">
            <span class="hidden text-xs text-body-subtle @[480px]:inline" aria-live="polite">{{
              saveLabel()
            }}</span>
            <span
              [olTooltip]="submitHint()"
              [tooltipDisabled]="!submitHint()"
              tooltipPosition="bottom"
            >
              <ol-button color="warning" [disabled]="!!submitHint()" (btnClick)="submit.emit()">
                Nộp bài
                <ol-icon rightIcon name="solar:arrow-right-up-linear" size="sm" />
              </ol-button>
            </span>
          </div>
        </div>
      </div>
    </ol-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayerHeaderComponent {
  readonly clock = input.required<string>();
  readonly title = input<string>('');
  /** Còn dưới 5 phút — đồng hồ đổi màu cảnh báo. */
  readonly urgent = input<boolean>(false);
  /** Rỗng = nộp được; có chữ = lý do đang khoá, hiện trong tooltip. */
  readonly submitHint = input<string>('');
  readonly saveState = input<SaveState>('idle');
  readonly submit = output<void>();

  protected readonly clockIconClass = computed(() =>
    this.urgent() ? 'shrink-0 text-fg-danger' : 'shrink-0 text-fg-warning',
  );

  protected readonly saveLabel = computed(() => {
    switch (this.saveState()) {
      case 'saving':
        return 'Đang lưu…';
      case 'saved':
        return 'Đã lưu';
      case 'error':
        return 'Chưa lưu được';
      default:
        return '';
    }
  });
}
