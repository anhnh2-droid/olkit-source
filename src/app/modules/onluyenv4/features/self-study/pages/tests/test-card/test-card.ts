import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlButton } from '@edmicro/olkit/button'
import { OlCard } from '@edmicro/olkit/card';
import { OlIcon } from '@edmicro/olkit-icons';;
import type { TestItem } from '../../../../../shared/models/test.types';
import { testStatusView } from '../../../../../shared/utils/test-status';

/**
 * Một thẻ đề — Figma `458:38949`.
 *
 * Tiêu đề giữ đúng BA dòng (`line-clamp-3` + `min-h`): thẻ cùng hàng cao bằng
 * nhau và nút thẳng hàng, dù tên đề dài ngắn khác nhau.
 *
 * LỆCH FIGMA: nhãn thời lượng Figma tô indigo/hồng/cam/xanh lá không theo quy
 * luật nào; `ol-badge` không có ba màu đầu. Ở đây màu theo TRẠNG THÁI (brand
 * chưa làm · warning đang làm · success đã làm) — nhìn là biết đề nào đã làm.
 */
@Component({
  selector: 'app-test-card',
  standalone: true,
  imports: [OlCard, OlBadge, OlButton, OlIcon],
  templateUrl: './test-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestCard {
  readonly test = input.required<TestItem>();
  readonly open = output<TestItem>();

  protected readonly view = computed(() => testStatusView(this.test().status));
}
