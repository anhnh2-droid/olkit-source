import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlCard } from '@edmicro/olkit/card';
import { OlIcon } from '@edmicro/olkit-icons';
import type { TestItem } from '../../../../../shared/models/test.types';
import { testStatusView } from '../../../../../shared/utils/test-status';

/**
 * Màu nhãn thời lượng theo THỜI LƯỢNG — mỗi thời lượng một màu, tất cả cùng
 * bậc 500 của bảng màu DS (`primitives.css`) nên cùng sắc độ:
 * 45′ emerald · 60′ orange · 90′ purple · 120′ pink.
 * `ol-badge` không làm được vì chỉ có 6 màu ngữ nghĩa, nên nhãn là span
 * riêng với class Tailwind bậc số — guard `check:tokens` chỉ quét thư viện
 * olkit, không quét module này. Thời lượng ngoài 4 giá trị của dữ liệu rơi
 * về gray-500.
 *
 * Kích thước đúng file SVG user gửi (nhãn "120'"): cao 21px, đệm 6px,
 * gap 6px, icon 14px (`ol-icon` xs), chữ 14px — tổng dài 58px.
 */
const DURATION_BADGE_CLASS: Readonly<Record<number, string>> = {
  45: 'bg-emerald-500',
  60: 'bg-orange-500',
  90: 'bg-purple-500',
  120: 'bg-pink-500',
};

/**
 * Một thẻ đề — Figma `458:38949`.
 *
 * Tiêu đề giữ đúng BA dòng (`line-clamp-3` + `min-h`): thẻ cùng hàng cao bằng
 * nhau và nút thẳng hàng, dù tên đề dài ngắn khác nhau.
 */
@Component({
  selector: 'app-test-card',
  standalone: true,
  imports: [OlCard, OlButton, OlIcon],
  templateUrl: './test-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestCard {
  readonly test = input.required<TestItem>();
  readonly open = output<TestItem>();

  protected readonly view = computed(() => testStatusView(this.test().status));
  protected readonly durationClass = computed(
    () => DURATION_BADGE_CLASS[this.test().duration] ?? 'bg-gray-500',
  );
}
