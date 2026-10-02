import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { formatScore } from '../../../common/functions/report-format';

export interface GradeBar {
  id: string;
  name: string;
  completionPct: number;
  avgScore: number | null;
  selected: boolean;
}

/** Nhãn trục, trên xuống dưới. Trái là %, phải là điểm — cùng một lưới 0–100. */
const LEFT_TICKS = ['100%', '75%', '50%', '25%', '0%'];
const RIGHT_TICKS = ['10', '7,5', '5', '2,5', '0'];
const TICK_TOPS = [0, 25, 50, 75, 100];

/**
 * "Thực hiện nhiệm vụ · Khối N" — mỗi lớp hai cột: tỉ lệ hoàn thành và điểm TB.
 *
 * ## Hai trục chung một lưới
 *
 * Điểm thang 10 vẽ ở `điểm × 10 %` chiều cao, nên 7,5 điểm và 75% nằm cùng một
 * vạch. Trục phải chỉ đổi NHÃN. Không dùng `ol-chart`: nó không có trục kép, vẽ
 * hai chuỗi chung một trục thì tooltip hiện "71" thay cho "7,1 điểm".
 *
 * ## Cột là nút
 *
 * Bấm một lớp là mở chi tiết lớp đó, nên mỗi nhóm cột là `<button>` — Tab tới
 * được, Enter bấm được, trình đọc màn hình đọc được con số qua `aria-label`.
 * Bản thiết kế dùng `<div onClick>`: chuột bấm được, bàn phím thì không.
 */
@Component({
  selector: 'app-grade-completion-chart',
  standalone: true,
  templateUrl: './grade-completion-chart.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GradeCompletionChartComponent {
  /** "Khối 10". */
  readonly label = input.required<string>();
  readonly bars = input.required<GradeBar[]>();
  readonly decimalSeparator = input<string>(',');

  readonly barSelect = output<string>();

  protected readonly leftTicks = LEFT_TICKS;
  protected readonly rightTicks = RIGHT_TICKS;
  protected readonly tickTops = TICK_TOPS;

  protected score(v: number | null): string {
    return formatScore(v, this.decimalSeparator());
  }

  protected ariaLabelOf(b: GradeBar): string {
    return `Lớp ${b.name}: hoàn thành ${b.completionPct}%, điểm trung bình ${this.score(b.avgScore)}`;
  }
}
