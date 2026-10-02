import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export interface TaskPoint {
  code: string;
  /** Hạn nộp dạng `12/9`. */
  dueLabel: string;
  completionPct: number;
  avgScore: number | null;
  /** Điểm đã định dạng (`7,1` hoặc `—`) cho bảng ẩn đọc màn hình. */
  avgLabel: string;
  /** Chú thích khi rê chuột, đã định dạng sẵn. */
  title: string;
}

const LEFT_TICKS = ['100%', '75%', '50%', '25%', '0%'];
const RIGHT_TICKS = ['10', '7,5', '5', '2,5', '0'];

/**
 * Tách dãy điểm thành các ĐOẠN liền, bỏ qua nhiệm vụ chưa có điểm.
 *
 * Nhiệm vụ chưa ai nộp có `avgScore: null`. Vẽ nó ở 0 thì đường điểm cắm
 * thẳng xuống đáy rồi bật lên — trông như cả lớp được 0 điểm, sai hoàn toàn.
 * Ngắt đường ở đó mới đúng nghĩa "không có dữ liệu".
 *
 * Toạ độ trong hệ 0–100: x ở GIỮA cột thứ i, y = 100 − điểm × 10.
 */
export function scoreSegments(points: TaskPoint[]): string[] {
  const segments: string[][] = [[]];
  points.forEach((p, i) => {
    if (p.avgScore == null) {
      if (segments[segments.length - 1].length) segments.push([]);
      return;
    }
    const x = ((i + 0.5) / points.length) * 100;
    const y = 100 - p.avgScore * 10;
    segments[segments.length - 1].push(`${x.toFixed(2)},${y.toFixed(2)}`);
  });
  return segments.filter((s) => s.length).map((s) => s.join(' '));
}

/**
 * "Kết quả theo từng nhiệm vụ" — cột = tỉ lệ hoàn thành, đường = điểm TB.
 *
 * Kỳ "Cả năm học" có khoảng 30 nhiệm vụ. Mỗi cột giữ tối thiểu 2.25rem và khung
 * ngoài cuộn ngang, thay vì ép 30 cột vào màn điện thoại thành vạch 4px không
 * đọc được nhãn.
 *
 * Đường điểm là SVG `preserveAspectRatio="none"` + `vector-effect:
 * non-scaling-stroke`: giãn theo khung mà nét vẫn dày 1,5px.
 */
@Component({
  selector: 'app-task-result-chart',
  standalone: true,
  templateUrl: './task-result-chart.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskResultChartComponent {
  readonly points = input.required<TaskPoint[]>();

  protected readonly leftTicks = LEFT_TICKS;
  protected readonly rightTicks = RIGHT_TICKS;

  protected readonly segments = computed(() => scoreSegments(this.points()));

  /** 2.25rem mỗi cột + 3.5rem cho hai trục. */
  protected readonly minWidthRem = computed(() => this.points().length * 2.25 + 3.5);
}
