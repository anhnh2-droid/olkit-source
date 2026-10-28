import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, type Params } from '@angular/router';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlIcon } from '@edmicro/olkit-icons';;
import { isComplete } from '../../../../../shared/utils/homeroom-stats';
import type {
  StudentProgressRow,
  SubjectColumn,
} from '../../../../../shared/models/homeroom.types';

/**
 * Bảng Báo cáo bài tập: học sinh × môn — Figma `4:2650`.
 *
 * Ô "nộp/giao": ĐỦ bài → xanh, thiếu dù một bài → đỏ (thiết kế chỉ có hai
 * màu, không chia ngưỡng). Cột Quá hạn chữ đỏ. Tên và mũi tên mở trang bài
 * tập của học sinh — hai liên kết thật, không bắt `(click)` trên `<tr>`.
 *
 * Dòng chú thích trên bảng giải nghĩa ô "đã làm/đã giao" và hai màu; tiêu đề
 * cột môn KHÔNG ghi tổng số bài (người dùng 2026-10-06).
 */
@Component({
  selector: 'app-assignment-matrix',
  standalone: true,
  imports: [RouterLink, OlBadge, OlIcon],
  templateUrl: './assignment-matrix.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignmentMatrix {
  readonly rows = input.required<StudentProgressRow[]>();
  readonly subjects = input.required<SubjectColumn[]>();
  /** STT của dòng đầu (trang 2 bắt đầu từ 11). */
  readonly offset = input(0);
  /** Query giữ lớp + khoảng ngày khi mở một học sinh. */
  readonly linkQuery = input<Params>({});

  readonly isComplete = isComplete;

  link(studentId: string): string[] {
    return ['/onluyenv4/homeroom/assignments', studentId];
  }
}
