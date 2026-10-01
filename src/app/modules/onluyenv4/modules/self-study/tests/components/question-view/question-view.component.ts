import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  OlButton,
  OlCard,
  OlCheckboxRadioForm,
  OlCheckboxRadioGroup,
  OlEmpty,
  OlIcon,
} from '@edmicro/olkit';
import { AnswerType, QuestionDetail } from '../../../../../data/api.types';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/**
 * Một câu hỏi — Figma `431:3815`, đáp án `448:3417` / `448:3422`.
 *
 * Đáp án là `ol-checkbox-radio-form` dạng thẻ trong một `radiogroup`: bàn phím
 * đi được bằng Tab, trình đọc màn hình đọc "chọn 1 trong 4". Chữ cái A–D đặt
 * ở slot `lead`.
 *
 * Đề và đáp án là HTML từ API (`<sub>`, `<sup>`, ảnh) → `[innerHTML]`; Angular
 * tự lọc thẻ nguy hiểm.
 *
 * Chỉ hỗ trợ trắc nghiệm một đáp án (người dùng chốt 2026-09-30). Dạng khác
 * hiện thông báo và vẫn cho sang câu tiếp.
 *
 * LỆCH FIGMA: đáp án đang chọn là nền `brand-softer` của olkit; Figma thêm viền
 * navy 1,5px.
 */
@Component({
  selector: 'app-question-view',
  standalone: true,
  imports: [OlCard, OlButton, OlIcon, OlEmpty, OlCheckboxRadioGroup, OlCheckboxRadioForm],
  template: `
    <ol-card padding="lg" rounded="lg" shadow="none">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-default pb-3">
        <h2 class="text-sm font-bold text-heading">Câu: {{ question().stepIndex + 1 }}</h2>
        <span class="text-sm text-body-subtle">#{{ question().numberQuestion }}</span>
        <ol-button color="ghost" size="xs" class="text-fg-danger" (btnClick)="report.emit()">
          <ol-icon leftIcon name="solar:danger-triangle-bold" size="xs" class="text-fg-danger" />
          <span class="text-fg-danger">Báo lỗi</span>
        </ol-button>
        <ol-button
          color="ghost"
          size="sm"
          class="ml-auto"
          [ariaPressed]="flagged()"
          (btnClick)="toggleFlag.emit()"
        >
          <ol-icon leftIcon [name]="flagIcon()" size="sm" [class]="flagIconClass()" />
          {{ flagged() ? 'Đã đánh dấu' : 'Đánh dấu' }}
        </ol-button>
      </div>

      <div class="mt-4 text-base leading-7 text-heading" [innerHTML]="question().question"></div>

      @if (supported()) {
        <ol-checkbox-radio-group
          role="radiogroup"
          layout="stack"
          class="mt-4 block"
          [attr.aria-label]="'Đáp án câu ' + (question().stepIndex + 1)"
        >
          @for (option of question().options; track option.id; let i = $index) {
            <ol-checkbox-radio-form
              shape="card"
              control="none"
              [name]="answerGroup()"
              [value]="option.id"
              [ariaLabel]="letters[i] + '. ' + plain(option.content)"
              [checked]="option.id === selectedId()"
              (changed)="choose.emit(option.id)"
            >
              <span lead [class]="letterClass(option.id)" aria-hidden="true">{{ letters[i] }}</span>
              <span class="text-base text-heading" [innerHTML]="option.content"></span>
            </ol-checkbox-radio-form>
          }
        </ol-checkbox-radio-group>
      } @else {
        <ol-empty
          class="mt-4 block"
          icon="solar:ruler-pen-bold-duotone"
          title="Dạng câu này chưa hỗ trợ trên web"
          description="Bạn có thể sang câu tiếp và quay lại làm trên ứng dụng Ôn Luyện."
          size="sm"
        />
      }

      <div class="mt-6 flex items-center justify-between gap-3">
        <ol-button color="secondary" [disabled]="isFirst()" (btnClick)="prev.emit()">
          <ol-icon leftIcon name="solar:alt-arrow-left-linear" size="sm" />
          Câu trước
        </ol-button>
        <ol-button color="brand" [disabled]="isLast()" (btnClick)="next.emit()">
          Câu tiếp
          <ol-icon rightIcon name="solar:alt-arrow-right-linear" size="sm" />
        </ol-button>
      </div>
    </ol-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionViewComponent {
  readonly question = input.required<QuestionDetail>();
  readonly selectedId = input<string>('');
  readonly flagged = input<boolean>(false);
  readonly choose = output<string>();
  readonly toggleFlag = output<void>();
  readonly report = output<void>();
  readonly prev = output<void>();
  readonly next = output<void>();

  protected readonly letters = LETTERS;

  /**
   * Tên nhóm radio — riêng từng câu để trình duyệt không gộp đáp án hai câu.
   * Dựng trong `computed()` chứ không viết chuỗi trong template: `check:icons`
   * đọc mọi `[name]="'…'"` như tên icon.
   */
  protected readonly answerGroup = computed(() => `answer-${this.question().stepId}`);

  protected readonly supported = computed(
    () => this.question().typeAnswer === AnswerType.SingleChoice,
  );
  protected readonly isFirst = computed(() => this.question().stepIndex === 0);
  protected readonly isLast = computed(() => this.question().stepNextId === this.question().stepId);
  protected readonly flagIcon = computed(() =>
    this.flagged() ? 'solar:bookmark-bold' : 'solar:bookmark-linear',
  );
  protected readonly flagIconClass = computed(() =>
    this.flagged() ? 'text-fg-warning' : 'text-heading',
  );

  /** Ô chữ cái: đặc brand khi chọn, xám nhạt khi chưa — một chuỗi, không trộn `[class.x]`. */
  protected letterClass(optionId: string): string {
    const base = 'flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold';
    return optionId === this.selectedId()
      ? `${base} bg-brand text-fg-white`
      : `${base} bg-neutral-tertiary text-body`;
  }

  /** Bỏ thẻ HTML để làm nhãn trợ năng. */
  protected plain(html: string): string {
    return html.replace(/<[^>]+>/g, '');
  }
}
