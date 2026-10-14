import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton, OlEmpty, OlScrollArea } from '@edmicro/olkit';
import { OlIcon } from '@edmicro/olkit-icons';
import type {
  AssessmentClass,
  AssessmentTask,
  AssessmentTaskAction,
} from '../../../../../shared/models/assessment.types';
import { ASSESSMENT_ICON_NAMES } from '../../../../../shared/models/assessment.icons';
import { AssignmentCard } from '../assignment-card/assignment-card';

/** Thao tác trên một thẻ, kèm thẻ nào. */
export interface ColumnTaskAction {
  task: AssessmentTask;
  action: AssessmentTaskAction;
}

/**
 * Một cột lớp của bảng kanban — Figma "Cột · 12-T · Ngữ văn" (`741:9522`).
 *
 * Đầu cột: icon sổ + "Lớp <tên>". Thân cột: nút "DS bài đã giao" (icon danh
 * sách) rộng hết cột + các thẻ bài, CÙNG cuộn dọc trong vùng cao 634px; thanh
 * cuộn xám sát mép phải cột (Figma "Thanh" `741:10002`).
 *
 * Figma chỉ ghi tên lớp, hai lớp "12-T" khác môn trông giống hệt nhau → môn
 * đặt trong `title` và `aria-label` của cột, không thêm chữ lên giao diện.
 */
@Component({
  selector: 'app-class-column',
  standalone: true,
  imports: [AssignmentCard, OlButton, OlEmpty, OlIcon, OlScrollArea],
  templateUrl: './class-column.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClassColumn {
  readonly klass = input.required<AssessmentClass>();
  /**
   * Cột chẵn (thứ 2, 4…) tô `#CFECFF`, cột lẻ giữ `#F0F9FF` — xen kẽ cho dễ
   * tách cột (người dùng 2026-10-14). Chế độ tối: hai mức nền brand nhạt.
   */
  readonly alt = input(false);
  readonly now = input.required<Date>();
  readonly openList = output<void>();
  readonly taskAction = output<ColumnTaskAction>();

  readonly listIcon = ASSESSMENT_ICON_NAMES.list;

  readonly sectionClass = computed(
    () =>
      'flex h-full w-full flex-col gap-1 rounded-md p-3 ' +
      (this.alt() ? 'bg-[#cfecff] dark:bg-brand-soft' : 'bg-[#f0f9ff] dark:bg-brand-softer'),
  );
}
