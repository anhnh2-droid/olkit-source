import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton, OlCard } from '@edmicro/olkit';
import { OlIcon } from '@edmicro/olkit-icons';
import {
  ASSESSMENT_ACTION_LABELS,
  type AssessmentTask,
  type AssessmentTaskAction,
} from '../../../../../shared/models/assessment.types';
import {
  ASSESSMENT_SOURCE_ICONS,
  ASSESSMENT_ICON_NAMES,
} from '../../../../../shared/models/assessment.icons';
import { isOverdue } from '../../../../../shared/utils/assessment-filter';
import { formatAssessmentTime, formatRatio } from '../../../../../shared/utils/assessment-format';

/**
 * Thẻ một bài đã giao — Figma "Task · …" (`753:9204` có chấm, `746:9056` không chấm).
 *
 * Trái: tên bài, nguồn, ngày giao, hạn nộp, tiến độ nộp (và chấm). Phải: cột
 * nút nhỏ — đặt lại thời gian, chia sẻ Zalo, chấm bài (chỉ bài chấm tay).
 * Dưới: "Báo cáo".
 *
 * Hạn đã qua thì chữ hạn xám như ngày giao; còn hạn thì chữ đậm (Figma tô hai
 * kiểu, đọc là "đã đóng" / "đang mở"). "Đã chấm" đỏ khi chưa chấm hết lớp.
 */
@Component({
  selector: 'app-assignment-card',
  standalone: true,
  imports: [OlButton, OlCard, OlIcon],
  templateUrl: './assignment-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignmentCard {
  readonly task = input.required<AssessmentTask>();
  /** Mốc "bây giờ" của trang — mọi thẻ so hạn cùng một gốc. */
  readonly now = input.required<Date>();
  readonly action = output<AssessmentTaskAction>();

  readonly labels = ASSESSMENT_ACTION_LABELS;
  readonly icons = {
    clock: ASSESSMENT_ICON_NAMES['clock-arrow'],
    zalo: ASSESSMENT_ICON_NAMES['logo-zalo'],
    report: ASSESSMENT_ICON_NAMES['list-details'],
  };

  readonly sourceIcon = computed(() => ASSESSMENT_SOURCE_ICONS[this.task().source]);
  readonly assigned = computed(() => 'Giao ' + formatAssessmentTime(this.task().assignedAt));
  readonly due = computed(() => 'Hạn ' + formatAssessmentTime(this.task().dueAt));
  readonly overdue = computed(() => isOverdue(this.task(), this.now()));
  readonly submitted = computed(() => formatRatio(this.task().submitted, this.task().total));
  readonly graded = computed(() => {
    const { graded, total } = this.task();
    return graded === null ? null : formatRatio(graded, total);
  });
  readonly gradedClass = computed(() => {
    const { graded, total } = this.task();
    return (
      'font-semibold ' + (graded !== null && graded < total ? 'text-fg-danger' : 'text-heading')
    );
  });
}
