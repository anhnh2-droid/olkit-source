import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { ScoreBin } from '../../../../data/api.types';
import { formatScore } from '../../models/report-format';

interface HistogramColumn {
  /** Chiều cao cột, % của ô. 0 khi không ai ở khoảng điểm này. */
  height: number;
  title: string;
}

/**
 * Phổ điểm của một nhiệm vụ — 20 cột, mỗi cột 0,5 điểm.
 *
 * Cột có người mà quá thấp thì ép tối thiểu 10%: một học sinh giữa lớp 20
 * người vẽ đúng tỉ lệ chỉ còn 1–2px, mắt không thấy, đọc như "không ai".
 *
 * Cột không người để trống hẳn chứ không vẽ 0px có màu — nhìn nền ô là biết
 * khoảng điểm đó không có ai.
 *
 * Màu cột là `bg-brand`, đậm hơn bản thiết kế (`#93B4E8`). Có chủ ý: màu thiết
 * kế trên nền ô `#F6F7FA` chỉ khoảng 1,9:1, dưới ngưỡng 3:1 cho thành phần đồ
 * hoạ (WCAG 1.4.11). Còn lấy bậc số của thang brand thì guard
 * `check:tokens:docs` chặn — đúng, vì bậc số không đổi theo chế độ tối.
 */
export function histogramColumns(bins: ScoreBin[], separator = ','): HistogramColumn[] {
  const max = Math.max(1, ...bins.map((b) => b.studentCount));
  return bins.map((b) => ({
    height: b.studentCount ? Math.max(10, Math.round((b.studentCount / max) * 100)) : 0,
    title:
      `${formatScore(b.from, separator)} – ${formatScore(b.to, separator)} điểm: ` +
      `${b.studentCount} HS`,
  }));
}

@Component({
  selector: 'app-score-histogram',
  standalone: true,
  template: `
    <div class="flex h-10 items-end gap-px" role="img" [attr.aria-label]="summary()">
      @for (c of columns(); track $index) {
        <span
          class="flex h-10 flex-1 items-end overflow-hidden rounded-xs bg-neutral-tertiary"
          [title]="c.title"
        >
          @if (c.height) {
            <span class="block w-full rounded-t-xs bg-brand" [style.height.%]="c.height"></span>
          }
        </span>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScoreHistogramComponent {
  readonly bins = input.required<ScoreBin[]>();
  readonly decimalSeparator = input<string>(',');

  protected readonly columns = computed(() =>
    histogramColumns(this.bins(), this.decimalSeparator()),
  );

  /** Trình đọc màn hình không thấy 20 cột — đọc bản tóm tắt này thay. */
  protected readonly summary = computed(() => {
    const total = this.bins().reduce((a, b) => a + b.studentCount, 0);
    if (!total) return 'Phổ điểm: chưa có bài nộp';
    const peak = this.bins().reduce((a, b) => (b.studentCount > a.studentCount ? b : a));
    const sep = this.decimalSeparator();
    return (
      `Phổ điểm ${total} học sinh, đông nhất khoảng ` +
      `${formatScore(peak.from, sep)} – ${formatScore(peak.to, sep)} điểm`
    );
  });
}
