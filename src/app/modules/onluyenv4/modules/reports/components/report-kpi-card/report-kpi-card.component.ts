import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { OlIcon } from '@edmicro/olkit';
import { ReportTone, TONE_TEXT } from '../../models/report-format';

/** Một dòng ở chế độ danh sách: tên bên trái, điểm tô màu bên phải. */
export interface KpiListItem {
  label: string;
  value: string;
  tone: ReportTone;
}

/**
 * Tông của ICON — khác tông chữ vì icon được phép dùng vàng nhấn.
 *
 * `text-warning` lấy `--color-warning` (vàng đặc #FFC022) — với chữ thì quá
 * nhạt, nhưng với icon 17px là đúng màu nhấn của bản thiết kế (`#FFB000`).
 */
export type KpiIconTone = 'brand' | 'gold' | 'danger' | 'success' | 'warning';

const ICON_TONE: Record<KpiIconTone, string> = {
  brand: 'text-fg-brand',
  gold: 'text-warning',
  danger: 'text-fg-danger',
  success: 'text-fg-success',
  warning: 'text-fg-warning',
};

/**
 * Thẻ số liệu đầu màn báo cáo — hai chế độ.
 *
 * - **giá trị**: một con số lớn + đơn vị + dòng ghi chú ("72 % · 1893/2632 bài")
 * - **danh sách**: ba dòng tên–điểm ("Bài có điểm TB thấp", "HS cần hỗ trợ")
 *
 * Chế độ chọn theo `items`: có danh sách thì vẽ danh sách. Không dùng một cờ
 * riêng — hai nguồn sự thật cho cùng một câu hỏi là mời chúng lệch nhau.
 */
@Component({
  selector: 'app-report-kpi-card',
  standalone: true,
  imports: [OlIcon],
  template: `
    <div class="h-full rounded-md border border-default bg-neutral-primary px-4 py-3.5">
      <div class="mb-2.5 flex items-center gap-2">
        <ol-icon [name]="icon()" [size]="17" [class]="iconClass()" />
        <span class="text-xs font-semibold text-body-subtle">{{ label() }}</span>
      </div>

      @if (items().length) {
        <ul class="flex flex-col gap-1.5">
          @for (it of items(); track it.label) {
            <li class="flex items-center gap-2">
              <span class="min-w-0 flex-1 truncate text-xs font-semibold text-heading">
                {{ it.label }}
              </span>
              <span [class]="toneClass(it.tone) + ' text-sm font-bold'">{{ it.value }}</span>
            </li>
          } @empty {
            <li class="text-xs text-body-subtle">Chưa có dữ liệu</li>
          }
        </ul>
      } @else {
        <div class="flex items-baseline gap-1.5">
          <span [class]="valueClass()">{{ value() }}</span>
          <span class="text-xs font-semibold text-body-subtle">{{ unit() }}</span>
        </div>
        @if (note()) {
          <p class="mt-1.5 text-xs text-body-subtle">{{ note() }}</p>
        }
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportKpiCardComponent {
  readonly icon = input.required<string>();
  readonly iconTone = input<KpiIconTone>('brand');
  readonly label = input.required<string>();

  readonly value = input<string>('');
  readonly unit = input<string>('');
  readonly valueTone = input<ReportTone>('neutral');
  readonly note = input<string>('');

  /** Có phần tử thì thẻ chuyển sang chế độ danh sách. */
  readonly items = input<KpiListItem[]>([]);

  protected readonly iconClass = computed(() => `shrink-0 ${ICON_TONE[this.iconTone()]}`);

  protected readonly valueClass = computed(
    () => `text-2xl font-bold leading-none tracking-tight ${TONE_TEXT[this.valueTone()]}`,
  );

  protected toneClass(tone: ReportTone): string {
    return TONE_TEXT[tone];
  }
}
