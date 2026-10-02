import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OlCard, OlIconShape, type IconShapeColor } from '@edmicro/olkit';

/**
 * Thẻ số liệu màn Báo cáo bài tập — Figma `KPI · Bài đã giao` …
 *
 * Ô icon màu + nhãn · số lớn + đơn vị · dòng ghi chú. olkit không có `ol-stat`,
 * nên ghép `ol-card` + `ol-icon-shape`. Không dùng lại `app-report-kpi-card`
 * của màn reports: thẻ đó không có ô icon màu và có chế độ danh sách không cần ở đây.
 */
@Component({
  selector: 'app-homeroom-kpi-card',
  standalone: true,
  imports: [OlCard, OlIconShape],
  templateUrl: './homeroom-kpi-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeroomKpiCardComponent {
  readonly icon = input.required<string>();
  readonly iconColor = input<IconShapeColor>('brand');
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly unit = input('');
  readonly note = input('');
  /** Class màu của số lớn — token `text-fg-*`. */
  readonly valueClass = input('text-fg-brand');
}
