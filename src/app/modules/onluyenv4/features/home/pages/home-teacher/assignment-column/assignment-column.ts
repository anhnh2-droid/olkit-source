import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlCard } from '@edmicro/olkit/card';
import { OlEmpty } from '@edmicro/olkit/empty';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { OlProgress } from '@edmicro/olkit/progress';
import { solar_add_circle_bold, solar_bell_bold } from '@edmicro/olkit-icons/solar';
import type {
  AssignmentCreation,
  TeacherAssignment,
} from '../../../../../shared/models/home-teacher.types';

/** Hàng tạo mới kèm đích điều hướng do trang gắn vào. */
export type AssignmentCreationView = AssignmentCreation & { route: string };

/** Bài tập kèm đích điều hướng do trang gắn vào. */
export type TeacherAssignmentView = TeacherAssignment & { route: string };

/**
 * Nhãn hạn nộp từ epoch giây, dạng “03/11” — chỉ ngày/tháng,
 * không ghi năm vì hạn luôn quanh năm học hiện tại.
 *
 * Không dùng `toLocaleDateString` với chỉ ngày/tháng: ICU trên máy
 * build cho ra “03-11” (gạch nối) thay vì “03/11”.
 */
export function assignmentDueLabel(dueDate: number): string {
  const date = new Date(dueDate * 1000);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

@Component({
  selector: 'app-assignment-column',
  standalone: true,
  imports: [OlBadge, OlButton, OlCard, OlEmpty, OlIcon, OlProgress],
  providers: [provideOlIcons({ solar_add_circle_bold, solar_bell_bold })],
  templateUrl: './assignment-column.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignmentColumn {
  /** 4 hàng tạo mới — luôn hiện kể cả khi chưa có bài tập. */
  readonly creations = input.required<AssignmentCreationView[]>();

  /** Các bài tập — rỗng thì vẽ `ol-empty`, vẫn giữ 4 hàng tạo mới. */
  readonly assignments = input.required<TeacherAssignmentView[]>();

  /** Bấm hàng tạo mới — trang điều hướng theo `route` của hàng. */
  readonly create = output<AssignmentCreationView>();

  /** Bấm “Tất cả” hoặc “Xem thêm” — trang điều hướng tới danh sách bài tập. */
  readonly viewAll = output<void>();

  /** Bấm thẻ bài tập — trang điều hướng theo `route` của bài. */
  readonly selectAssignment = output<TeacherAssignmentView>();

  /** Bấm “Nhắc nhở” — chỉ có ở bài chưa quá hạn, trang báo đã gửi. */
  readonly remind = output<TeacherAssignmentView>();

  protected dueLabel(item: TeacherAssignmentView): string {
    return assignmentDueLabel(item.dueDate);
  }
}
