import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton, OlCard, OlIcon, OlIconShape, OlProgress } from '@edmicro/olkit';
import type { ResumeTest } from '../../../../../data/api.types';

/**
 * Thẻ "Đề đang làm" ở hero — Figma `458:35094`.
 *
 * Chỉ phát `resume`; trang quyết định đi đâu (vào thẳng màn làm bài, không qua
 * modal hướng dẫn — học sinh đã đọc lúc bắt đầu).
 */
@Component({
  selector: 'app-resume-test-card',
  standalone: true,
  imports: [OlCard, OlIconShape, OlProgress, OlButton, OlIcon],
  template: `
    <ol-card padding="md" shadow="md" rounded="lg">
      <div class="flex items-center gap-3">
        <ol-icon-shape
          icon="solar:document-text-bold-duotone"
          type="square"
          color="brand"
          size="base"
        />
        <div class="min-w-0">
          <p class="text-2xs font-bold uppercase tracking-wider text-fg-brand">Đề đang làm</p>
          <p class="text-xs text-body">
            {{ test().subjectName }} · còn
            <span class="font-semibold text-heading">{{ test().remainingMinutes }}</span> phút
          </p>
        </div>
      </div>

      <p class="mt-3 line-clamp-2 text-sm font-semibold text-heading">{{ test().title }}</p>

      <ol-progress
        class="mt-3 block"
        size="sm"
        labelPosition="side"
        [progress]="percent()"
        [label]="progressLabel()"
      />

      <ol-button color="brand" class="mt-3 w-full [&>button]:w-full" (btnClick)="resume.emit()">
        <ol-icon leftIcon name="solar:play-circle-bold" size="sm" />
        Làm tiếp
      </ol-button>
    </ol-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumeTestCardComponent {
  readonly test = input.required<ResumeTest>();
  readonly resume = output<void>();

  protected readonly percent = computed(() => {
    const { answered, total } = this.test();
    return total ? Math.round((answered / total) * 100) : 0;
  });

  protected readonly progressLabel = computed(
    () => `${this.test().answered}/${this.test().total} câu`,
  );
}
