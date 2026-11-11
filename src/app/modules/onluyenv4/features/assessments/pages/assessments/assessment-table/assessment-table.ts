import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import {
  OlBadge,
  OlButton,
  OlDropdown,
  OlDropdownItem,
  OlPagination,
  OlTable,
} from '@edmicro/olkit';
import { OlIcon } from '@edmicro/olkit-icons';
import {
  ASSESSMENT_ACTION_LABELS,
  ASSESSMENT_MENU_ACTIONS,
  type AssessmentClass,
  type AssessmentTask,
  type AssessmentTaskAction,
} from '../../../../../shared/models/assessment.types';
import {
  ASSESSMENT_ICON_NAMES,
  ASSESSMENT_SOURCE_ICONS,
} from '../../../../../shared/models/assessment.icons';
import { isOverdue } from '../../../../../shared/utils/assessment-filter';
import {
  formatAssessmentTime,
  formatDuration,
  formatRatio,
} from '../../../../../shared/utils/assessment-format';

/** Một thao tác trên dòng bảng, kèm lớp và bài. */
export interface TableTaskAction {
  klass: AssessmentClass;
  task: AssessmentTask;
  action: AssessmentTaskAction;
}

/** Số lớp mỗi trang bảng — Figma `425:5200` hiện 3 lớp một trang. */
export const TABLE_CLASSES_PER_PAGE = 3;

const MENU_ICONS: Record<AssessmentTaskAction, string> = {
  report: ASSESSMENT_ICON_NAMES['list-details'],
  reschedule: ASSESSMENT_ICON_NAMES['clock-arrow'],
  grade: 'solar:pen-2-linear',
  'share-zalo': ASSESSMENT_ICON_NAMES['share-nodes'],
};

/**
 * Dạng bảng của Bài tập - Nhiệm vụ — Figma `425:5200`, menu Tác vụ `785:12872`.
 *
 * Mỗi lớp một dòng nhóm (bấm để thu / mở) + các bài của lớp. Cột: tên bài +
 * nguồn · hình thức (thời gian làm) · ngày giao – hạn nộp (hạn đã qua tô đỏ)
 * · tiến độ (đã nộp, đã chấm) · menu Tác vụ. Phân trang theo LỚP để một lớp
 * không bị cắt đôi qua hai trang.
 *
 * "Đã chấm" ở bảng tính trên số ĐÃ NỘP (Figma "1/1", "0/1"), khác thẻ kanban
 * tính trên sĩ số; chưa ai nộp thì "—". "Chấm bài" chỉ có ở bài chấm tay.
 */
@Component({
  selector: 'app-assessment-table',
  standalone: true,
  imports: [OlBadge, OlButton, OlDropdown, OlDropdownItem, OlIcon, OlPagination, OlTable],
  templateUrl: './assessment-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssessmentTable {
  readonly classes = input.required<AssessmentClass[]>();
  readonly now = input.required<Date>();
  readonly action = output<TableTaskAction>();

  readonly pageSize = TABLE_CLASSES_PER_PAGE;
  readonly labels = ASSESSMENT_ACTION_LABELS;
  readonly menuIcons = MENU_ICONS;
  readonly sourceIcons = ASSESSMENT_SOURCE_ICONS;
  readonly fileIcon = ASSESSMENT_ICON_NAMES['file-text'];

  /** Đổi danh sách lớp (lọc) → về trang 1. */
  readonly page = linkedSignal({ source: this.classes, computation: () => 1 });
  readonly collapsed = signal<ReadonlySet<string>>(new Set());

  readonly pageClasses = computed(() => {
    const start = (this.page() - 1) * TABLE_CLASSES_PER_PAGE;
    return this.classes().slice(start, start + TABLE_CLASSES_PER_PAGE);
  });

  readonly summary = computed(() => {
    const classes = this.pageClasses();
    const tasks = classes.reduce((n, c) => n + c.tasks.length, 0);
    return `Hiển thị ${tasks} bài tập · ${classes.length} lớp`;
  });

  toggle(classId: string): void {
    this.collapsed.update((set) => {
      const next = new Set(set);
      if (next.has(classId)) next.delete(classId);
      else next.add(classId);
      return next;
    });
  }

  menu(task: AssessmentTask): AssessmentTaskAction[] {
    return ASSESSMENT_MENU_ACTIONS.filter((a) => a !== 'grade' || task.graded !== null);
  }

  assigned(task: AssessmentTask): string {
    return formatAssessmentTime(task.assignedAt);
  }
  due(task: AssessmentTask): string {
    return formatAssessmentTime(task.dueAt);
  }
  dueClass(task: AssessmentTask): string {
    return isOverdue(task, this.now()) ? 'font-medium text-fg-danger-strong' : 'text-body';
  }
  duration(task: AssessmentTask): string {
    return formatDuration(task.durationMinutes);
  }
  submitted(task: AssessmentTask): string {
    return formatRatio(task.submitted, task.total);
  }
  graded(task: AssessmentTask): string {
    return task.submitted === 0 || task.graded === null
      ? '—'
      : formatRatio(task.graded, task.submitted);
  }
  gradedClass(task: AssessmentTask): string {
    const pending = task.graded !== null && task.graded < task.submitted;
    return 'text-sm font-medium ' + (pending ? 'text-fg-danger-strong' : 'text-heading');
  }
}
