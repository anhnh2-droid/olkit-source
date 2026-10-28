import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OlCard } from '@edmicro/olkit/card';
import { OlIcon } from '@edmicro/olkit-icons';;

/**
 * Thẻ số liệu màn Báo cáo bài tập — Figma `KPI · Bài đã giao` …
 *
 * Icon + nhãn · số lớn + đơn vị · dòng ghi chú. olkit không có `ol-stat`,
 * nên ghép `ol-card` + `ol-icon`. Icon theo Figma: Solar **Bold** (đặc, không
 * phải duotone) cỡ 36px, KHÔNG có ô nền, tô cùng màu số lớn (`valueClass`). Không dùng lại `app-report-kpi-card`
 * của màn reports: thẻ đó không có ô icon màu và có chế độ danh sách không cần ở đây.
 */
@Component({
  selector: 'app-homeroom-kpi-card',
  standalone: true,
  imports: [OlCard, OlIcon],
  templateUrl: './homeroom-kpi-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeroomKpiCard {
  /** Tên icon Solar bản `-bold`. */
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly unit = input('');
  readonly note = input('');
  /** Class màu của số lớn và icon — token `text-fg-*`. */
  readonly valueClass = input('text-fg-brand');
}
