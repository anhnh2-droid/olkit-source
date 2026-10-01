import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import { OlBadge, OlButton, OlCard, OlIcon, type ButtonColor } from '@edmicro/olkit';
import { SidebarQuestion, StepStatus } from '../../../../../data/api.types';

interface Cell {
  stepId: string;
  number: number;
  color: ButtonColor;
  outline: boolean;
  current: boolean;
  label: string;
}

const ANSWERED = new Set([StepStatus.Doing, StepStatus.DoingAndReviewLater, StepStatus.Done]);
const FLAGGED = new Set([StepStatus.ReviewLater, StepStatus.DoingAndReviewLater]);

/**
 * Thống kê + lưới số câu — Figma `431:3737`, ô `448:3436`.
 *
 * olkit KHÔNG có component lưới số câu; mỗi ô là một `ol-button`:
 * chưa làm `light` · đã làm `brand` viền · đang xem `brand` đặc · đánh dấu
 * `warning`. Thứ tự ưu tiên: đang xem > đánh dấu > đã làm > chưa làm.
 *
 * Hai hình dạng:
 * - `panel`: hai thẻ Thống kê + lưới 5 cột + chú giải + nút Nộp (cột trái).
 * - `strip`: một dải ô cuộn ngang cho màn hẹp; ô đang xem tự cuộn vào giữa.
 */
@Component({
  selector: 'app-question-navigator',
  standalone: true,
  imports: [OlCard, OlButton, OlBadge, OlIcon],
  template: `
    @if (layout() === 'panel') {
      <div class="flex flex-col gap-3">
        <ol-card padding="md" rounded="lg" shadow="none">
          <h2 class="mb-2 text-center text-sm font-bold text-heading">Thống kê</h2>
          <dl class="flex flex-col gap-2 text-sm">
            <div class="flex justify-between">
              <dt class="text-body">Câu đã làm</dt>
              <dd class="font-bold text-heading">{{ stats().answered }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-body">Câu chưa làm</dt>
              <dd class="font-bold text-heading">{{ stats().todo }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-body">Câu đánh dấu</dt>
              <dd class="font-bold text-heading">{{ stats().flagged }}</dd>
            </div>
          </dl>
        </ol-card>

        <ol-card padding="md" rounded="lg" shadow="none">
          <h2 class="mb-3 text-center text-sm font-bold text-heading">Tổng số câu hỏi</h2>
          <div class="grid grid-cols-5 gap-2" role="list" aria-label="Danh sách câu hỏi">
            @for (cell of cells(); track cell.stepId) {
              <ol-button
                role="listitem"
                size="sm"
                class="[&>button]:w-full"
                [color]="cell.color"
                [outline]="cell.outline"
                [ariaLabel]="cell.label"
                [attr.aria-current]="cell.current ? 'step' : null"
                (btnClick)="select.emit(cell.stepId)"
              >
                {{ cell.number }}
              </ol-button>
            }
          </div>
          <div class="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1">
            <ol-badge type="dot" color="brand" [bordered]="false">Đã làm</ol-badge>
            <ol-badge type="dot" color="gray" [bordered]="false">Chưa làm</ol-badge>
            <ol-badge type="dot" color="warning" [bordered]="false">Đánh dấu</ol-badge>
          </div>
        </ol-card>

        <ol-button
          color="secondary"
          class="w-full [&>button]:w-full"
          [disabled]="submitLocked()"
          (btnClick)="submit.emit()"
        >
          Nộp bài
          <ol-icon rightIcon name="solar:arrow-right-up-linear" size="sm" />
        </ol-button>
      </div>
    } @else {
      <div class="flex flex-col gap-2">
        <p class="text-xs text-body-subtle">
          <span class="font-semibold text-heading"
            >{{ stats().answered }}/{{ cells().length }}</span
          >
          câu đã làm
          @if (stats().flagged) {
            · <span class="font-semibold text-heading">{{ stats().flagged }}</span> đánh dấu
          }
        </p>
        <div
          class="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
          role="list"
          aria-label="Danh sách câu hỏi"
        >
          @for (cell of cells(); track cell.stepId) {
            <ol-button
              role="listitem"
              size="sm"
              [color]="cell.color"
              [outline]="cell.outline"
              [ariaLabel]="cell.label"
              [attr.aria-current]="cell.current ? 'step' : null"
              (btnClick)="select.emit(cell.stepId)"
            >
              {{ cell.number }}
            </ol-button>
          }
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionNavigatorComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly questions = input<SidebarQuestion[]>([]);
  readonly currentStepId = input<string>('');
  readonly layout = input<'panel' | 'strip'>('panel');
  /** Chưa qua 2/3 thời gian — khoá nút Nộp giống thanh trên. */
  readonly submitLocked = input<boolean>(false);
  readonly select = output<string>();
  readonly submit = output<void>();

  protected readonly cells = computed<Cell[]>(() =>
    this.questions().map((q) => {
      const current = q.stepId === this.currentStepId();
      const answered = ANSWERED.has(q.status);
      const flagged = FLAGGED.has(q.status);
      const state = [answered ? 'đã làm' : 'chưa làm', flagged ? 'đánh dấu' : ''].filter(Boolean);
      return {
        stepId: q.stepId,
        number: q.index + 1,
        color: current ? 'brand' : flagged ? 'warning' : answered ? 'brand' : 'light',
        outline: !current && !flagged && answered,
        current,
        label: `Câu ${q.index + 1}, ${state.join(', ')}`,
      };
    }),
  );

  protected readonly stats = computed(() => {
    const qs = this.questions();
    const answered = qs.filter((q) => ANSWERED.has(q.status)).length;
    return {
      answered,
      todo: qs.length - answered,
      flagged: qs.filter((q) => FLAGGED.has(q.status)).length,
    };
  });

  constructor() {
    // Dải ngang: đưa ô đang xem vào giữa. `nearest` theo chiều dọc để trang
    // không nhảy lên xuống mỗi lần đổi câu.
    effect(() => {
      if (this.layout() !== 'strip' || !this.currentStepId()) return;
      queueMicrotask(() =>
        this.host.nativeElement
          .querySelector('[aria-current="step"]')
          ?.scrollIntoView?.({ inline: 'center', block: 'nearest', behavior: 'smooth' }),
      );
    });
  }
}
