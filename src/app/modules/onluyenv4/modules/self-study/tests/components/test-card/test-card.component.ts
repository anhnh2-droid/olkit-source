import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlBadge, OlButton, OlCard, OlIcon } from '@edmicro/olkit';
import type { TestItem } from '../../../../../data/api.types';
import { testStatusView } from '../../models/test-status';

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
  template: `
    <ol-card padding="md" rounded="lg" shadow="none" class="block h-full">
      <ol-badge
        shape="pill"
        size="sm"
        leftIcon="solar:clock-circle-bold"
        [color]="view().badge"
        [attr.aria-label]="'Thời gian làm bài ' + test().duration + ' phút'"
      >
        {{ test().duration }}′
      </ol-badge>

      <h3 class="mt-3 line-clamp-3 min-h-[4.5rem] text-base font-semibold leading-6 text-heading">
        {{ test().title }}
      </h3>

      <ol-button
        class="mt-4 w-full [&>button]:w-full"
        [color]="view().buttonColor"
        [outline]="view().action === 'resume'"
        (btnClick)="open.emit(test())"
      >
        {{ view().actionLabel }}
        <ol-icon rightIcon [name]="view().actionIcon" size="sm" />
      </ol-button>
    </ol-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestCardComponent {
  readonly test = input.required<TestItem>();
  readonly open = output<TestItem>();

  protected readonly view = computed(() => testStatusView(this.test().status));
}
