import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton, type ButtonColor } from '@edmicro/olkit/button'
import {
  type ReviewCell,
  type ReviewCellStatus,
  type SidebarQuestion,
  StepStatus,
} from '../../../../shared/models/test.types';

interface Cell {
  stepId: string;
  number: number;
  color: ButtonColor;
  outline: boolean;
  label: string;
  sectionId: string;
  sectionName: string;
  /** Câu đã đánh dấu lúc làm bài — chỉ có ý nghĩa ở màn kết quả. */
  saved: boolean;
  /** Câu đang xem — chỉ có ý nghĩa ở màn kết quả. */
  current: boolean;
  /** Class đầy đủ cho host `ol-button` (nền + vòng ring khi đang chọn). */
  buttonClass: string;
  /** Class đầy đủ cho chấm "đã lưu" (rỗng khi không lưu). */
  dotClass: string;
}

const ANSWERED = new Set([StepStatus.Doing, StepStatus.DoingAndReviewLater]);
const FLAGGED = new Set([StepStatus.ReviewLater, StepStatus.DoingAndReviewLater]);

/** Vòng ring-2 cho ô đang chọn — màu theo trạng thái đúng/sai/chưa làm. */
const RING: Record<ReviewCellStatus, string> = {
  correct: '[&>button]:ring-2 [&>button]:ring-success',
  wrong: '[&>button]:ring-2 [&>button]:ring-danger',
  unanswered: '[&>button]:ring-2 [&>button]:ring-brand',
};

/** Chấm "đã lưu" — màu theo trạng thái đúng/sai/chưa làm. */
const DOT: Record<ReviewCellStatus, string> = {
  correct: 'bg-success',
  wrong: 'bg-danger',
  unanswered: 'bg-neutral-400',
};

const BASE_BUTTON_CLASS = 'shrink-0 [&>button]:w-9 [&>button]:px-0';

/**
 * Vòng tròn số câu — dải cố định dưới cùng màn thi, theo ảnh trang thi.
 *
 * olkit KHÔNG có component lưới số câu; mỗi ô là một `ol-button` dạng tròn
 * (`pill` + cỡ cố định 36px): chưa làm `light` · đã làm `brand` viền ·
 * đánh dấu `warning`. Màn kết quả (`mode="review"`): đúng `success` đặc ·
 * sai `danger` đặc · chưa làm `light`; ô đang chọn thêm vòng `ring-2`,
 * ô đã đánh dấu ("đã lưu") thêm chấm nhỏ góc trên-phải.
 *
 * Nhiều phần: liệt kê 1 hàng — nhãn phần ("Phần 1", …) + vòng tròn của phần
 * đó nối tiếp nhau, cuộn ngang (user chốt Q5 2026-11-20, theo ảnh trang thi
 * image-7). Bấm nhãn phần thì tới câu đầu phần đó. Một phần thì không hiện
 * nhãn, giữ nguyên 1 hàng vòng tròn.
 */
@Component({
  selector: 'app-question-navigator',
  standalone: true,
  imports: [OlButton],
  templateUrl: './question-navigator.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'fixed inset-x-0 bottom-0 z-40 block border-t border-default bg-neutral-primary',
  },
})
export class QuestionNavigator {
  readonly questions = input<SidebarQuestion[]>([]);
  readonly mode = input<'attempt' | 'review'>('attempt');
  /** Trạng thái từng câu ở màn kết quả (chỉ `review`). */
  readonly review = input<ReviewCell[]>([]);
  /** Câu đang xem ở màn kết quả — ô tương ứng thêm vòng ring-2. */
  readonly currentStepId = input<string>('');
  readonly select = output<string>();

  protected readonly cells = computed<Cell[]>(() => {
    if (this.mode() === 'review') {
      const current = this.currentStepId();
      return this.review().map((cell, index) => {
        const isCurrent = cell.stepId === current;
        const state =
          cell.status === 'correct' ? 'đúng' : cell.status === 'wrong' ? 'sai' : 'chưa làm';
        const extra = [
          isCurrent ? 'đang chọn' : '',
          cell.saved ? 'đã lưu' : '',
        ].filter(Boolean);
        return {
          stepId: cell.stepId,
          number: index + 1,
          color: cell.status === 'correct' ? 'success' : cell.status === 'wrong' ? 'danger' : 'light',
          outline: false,
          label: `Câu ${index + 1}, ${[state, ...extra].join(', ')}`,
          sectionId: cell.sectionId,
          sectionName: cell.sectionName,
          saved: cell.saved,
          current: isCurrent,
          buttonClass: isCurrent ? `${BASE_BUTTON_CLASS} ${RING[cell.status]}` : BASE_BUTTON_CLASS,
          dotClass: cell.saved
            ? `pointer-events-none absolute -right-0.5 -top-0.5 size-2 rounded-full ring-1 ring-white ${DOT[cell.status]}`
            : '',
        };
      });
    }
    return this.questions().map((q) => {
      const answered = ANSWERED.has(q.status);
      const flagged = FLAGGED.has(q.status);
      const state = [answered ? 'đã làm' : 'chưa làm', flagged ? 'đánh dấu' : ''].filter(Boolean);
      return {
        stepId: q.stepId,
        number: q.index + 1,
        color: flagged ? 'warning' : answered ? 'brand' : 'light',
        outline: answered && !flagged,
        label: `Câu ${q.index + 1}, ${state.join(', ')}`,
        sectionId: q.sectionId,
        sectionName: q.sectionName,
        saved: false,
        current: false,
        buttonClass: BASE_BUTTON_CLASS,
        dotClass: '',
      };
    });
  });

  /** Nhóm ô theo phần, giữ thứ tự phần xuất hiện — chỉ hiện nhãn khi > 1 phần. */
  protected readonly groups = computed(() => {
    const groups: { id: string; name: string; cells: Cell[] }[] = [];
    for (const cell of this.cells()) {
      let group = groups.find((g) => g.id === cell.sectionId);
      if (!group) {
        group = { id: cell.sectionId, name: cell.sectionName, cells: [] };
        groups.push(group);
      }
      group.cells.push(cell);
    }
    return groups;
  });

  protected readonly showLabels = computed(() => this.groups().length > 1);
}
