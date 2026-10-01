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
  template: `
    <div class="overflow-x-auto">
      <div class="flex h-52.5 items-stretch gap-2" [style.min-width.rem]="minWidthRem()">
        <div
          class="flex w-7.5 shrink-0 flex-col justify-between pt-0.5 pb-6.5 text-right text-2xs text-body-subtle"
          aria-hidden="true"
        >
          @for (t of leftTicks; track t) {
            <span>{{ t }}</span>
          }
        </div>

        <div class="flex min-w-0 flex-1 flex-col">
          <div class="relative min-h-0 flex-1">
            @for (top of [0, 25, 50, 75, 100]; track top) {
              <div
                class="absolute inset-x-0 border-t border-default-subtle"
                [style.top.%]="top"
                aria-hidden="true"
              ></div>
            }

            <div class="absolute inset-0 z-2 flex items-end">
              @for (p of points(); track p.code) {
                <div class="flex h-full flex-1 items-end justify-center">
                  <div
                    class="min-h-0.5 w-3/5 max-w-6.5 rounded-t-sm bg-brand"
                    [style.height.%]="p.completionPct"
                    [title]="p.title"
                  ></div>
                </div>
              }
            </div>

            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              class="pointer-events-none absolute inset-0 z-3 size-full overflow-visible"
              aria-hidden="true"
            >
              @for (seg of segments(); track $index) {
                <polyline
                  [attr.points]="seg"
                  fill="none"
                  class="stroke-warning"
                  stroke-width="1.5"
                  stroke-linejoin="round"
                  stroke-linecap="round"
                  vector-effect="non-scaling-stroke"
                ></polyline>
              }
            </svg>
          </div>

          <div class="flex pt-1.75">
            @for (p of points(); track p.code) {
              <div class="min-w-0 flex-1 text-center">
                <div class="text-2xs font-semibold text-body">{{ p.code }}</div>
                <div class="text-3xs text-body-subtle">{{ p.dueLabel }}</div>
              </div>
            }
          </div>
        </div>

        <div
          class="flex w-4.5 shrink-0 flex-col justify-between pt-0.5 pb-6.5 text-2xs text-body-subtle"
          aria-hidden="true"
        >
          @for (t of rightTicks; track t) {
            <span>{{ t }}</span>
          }
        </div>
      </div>
    </div>

    <!-- Bảng ẩn cho trình đọc màn hình: biểu đồ chỉ có hình, con số nằm ở đây. -->
    <table class="sr-only">
      <caption>
        Tỉ lệ hoàn thành và điểm trung bình theo nhiệm vụ
      </caption>
      <thead>
        <tr>
          <th scope="col">Nhiệm vụ</th>
          <th scope="col">Hoàn thành</th>
          <th scope="col">Điểm TB</th>
        </tr>
      </thead>
      <tbody>
        @for (p of points(); track p.code) {
          <tr>
            <th scope="row">{{ p.code }}</th>
            <td>{{ p.completionPct }}%</td>
            <td>{{ p.avgLabel }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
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
