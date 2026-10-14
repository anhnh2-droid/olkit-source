import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OlButton, OlEmpty, OlScrollArea } from '@edmicro/olkit';
import { OlIcon } from '@edmicro/olkit-icons';
import type {
  AssessmentClass,
  AssessmentTask,
  AssessmentTaskAction,
} from '../../../../../shared/models/assessment.types';
import { AssignmentCard } from '../assignment-card/assignment-card';

/** Thao tác trên một thẻ, kèm thẻ nào. */
export interface ColumnTaskAction {
  task: AssessmentTask;
  action: AssessmentTaskAction;
}

/**
 * Một cột lớp của bảng kanban — Figma "Cột · 12-T · Ngữ văn" (`741:9522`).
 *
 * Đầu cột: icon sổ + "Lớp <tên>"; nút "Danh sách bài đã giao" rộng hết cột;
 * dưới là các thẻ bài, cuộn dọc TRONG cột (Figma vẽ thanh cuộn "Thanh" ở mép
 * phải mỗi cột) để mọi cột cùng cao.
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
  readonly now = input.required<Date>();
  readonly openList = output<void>();
  readonly taskAction = output<ColumnTaskAction>();
}
