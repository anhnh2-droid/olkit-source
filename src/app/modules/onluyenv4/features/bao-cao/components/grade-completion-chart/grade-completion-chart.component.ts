import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { formatScore } from '../../models/report-format';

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
  template: `
    <section class="overflow-hidden rounded-md border border-default bg-neutral-primary">
      <header class="flex flex-wrap items-center gap-3 border-b border-default px-4 py-3">
        <h2 class="text-base font-bold text-heading">Thực hiện nhiệm vụ · {{ label() }}</h2>
        <div class="ml-auto flex items-center gap-3.5 text-xs text-body-subtle">
          <span class="flex items-center gap-1.5">
            <span class="block size-2.75 rounded-xs bg-brand" aria-hidden="true"></span>
            Tỉ lệ hoàn thành
          </span>
          <span class="flex items-center gap-1.5">
            <span class="block size-2.75 rounded-xs bg-warning" aria-hidden="true"></span>
            Điểm trung bình
          </span>
        </div>
      </header>

      <div class="overflow-x-auto px-4 pb-4 pt-3.5">
        <div class="flex h-50 min-w-100 items-stretch gap-2">
          <div
            class="relative w-8 shrink-0 text-right text-2xs text-body-subtle"
            aria-hidden="true"
          >
            <div class="absolute inset-x-0 top-0 bottom-6.5">
              @for (t of leftTicks; track t; let i = $index) {
                <span class="absolute right-0 -translate-y-1/2" [style.top.%]="tickTops[i]">
                  {{ t }}
                </span>
              }
            </div>
          </div>

          <div class="relative min-w-0 flex-1">
            <div class="absolute inset-x-0 top-0 bottom-6.5" aria-hidden="true">
              @for (top of tickTops; track top) {
                <div
                  class="absolute inset-x-0 border-t border-default-subtle"
                  [style.top.%]="top"
                ></div>
              }
            </div>

            <div class="absolute inset-0 flex items-end justify-center gap-3.5">
              @for (b of bars(); track b.id) {
                <button
                  type="button"
                  class="flex h-full max-w-32.5 flex-1 cursor-pointer flex-col justify-end rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand"
                  [attr.aria-pressed]="b.selected"
                  [attr.aria-label]="ariaLabelOf(b)"
                  [title]="ariaLabelOf(b)"
                  (click)="barSelect.emit(b.id)"
                >
                  <span class="flex min-h-0 flex-1 items-end justify-center gap-1.25">
                    <span
                      class="flex min-h-0.75 max-w-7.5 flex-1 justify-center rounded-t-sm bg-brand"
                      [style.height.%]="b.completionPct"
                    >
                      <span class="pt-0.75 text-3xs font-bold text-fg-white">
                        {{ b.completionPct }}%
                      </span>
                    </span>
                    <span
                      class="flex min-h-0.75 max-w-7.5 flex-1 justify-center rounded-t-sm bg-warning"
                      [style.height.%]="(b.avgScore ?? 0) * 10"
                    >
                      <span class="pt-0.75 text-3xs font-bold text-fg-black">
                        {{ score(b.avgScore) }}
                      </span>
                    </span>
                  </span>
                  <span
                    class="block h-6.5 pt-2 text-center text-xs"
                    [class]="b.selected ? 'font-bold text-heading' : 'font-medium text-body-subtle'"
                  >
                    {{ b.name }}
                  </span>
                </button>
              }
            </div>
          </div>

          <div class="relative w-5.5 shrink-0 text-2xs text-body-subtle" aria-hidden="true">
            <div class="absolute inset-x-0 top-0 bottom-6.5">
              @for (t of rightTicks; track t; let i = $index) {
                <span class="absolute left-0 -translate-y-1/2" [style.top.%]="tickTops[i]">
                  {{ t }}
                </span>
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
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
