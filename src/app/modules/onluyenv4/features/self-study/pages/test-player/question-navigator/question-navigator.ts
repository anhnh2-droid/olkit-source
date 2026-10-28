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
import { OlBadge } from '@edmicro/olkit/badge'
import { OlButton, type ButtonColor } from '@edmicro/olkit/button'
import { OlCard } from '@edmicro/olkit/card';
import { OlIcon } from '@edmicro/olkit-icons';;
import { SidebarQuestion, StepStatus } from '../../../../../shared/models/test.types';

interface Cell {
  stepId: string;
  number: number;
  color: ButtonColor;
  outline: boolean;
  current: boolean;
  label: string;
}

const ANSWERED = new Set([StepStatus.Doing, StepStatus.DoingAndReviewLater]);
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
  templateUrl: './question-navigator.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionNavigator {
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
