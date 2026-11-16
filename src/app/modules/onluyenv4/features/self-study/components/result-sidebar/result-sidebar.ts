import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton, type ButtonColor } from '@edmicro/olkit/button'
import { OlIcon } from '@edmicro/olkit-icons';;
import { OlProgress } from '@edmicro/olkit/progress';
import type { ReviewCellStatus } from '../../../../shared/models/test.types';

/** Thống kê một phần thi. */
export interface ResultSectionStat {
  id: string;
  name: string;
  correct: number;
  total: number;
  earnedPoints: number;
  totalPoints: number;
}

/** Một ô trong lưới câu hỏi theo phần. */
export interface ResultGridCell {
  stepId: string;
  number: number;
  status: ReviewCellStatus;
}

export interface ResultGridSection {
  id: string;
  name: string;
  cells: ResultGridCell[];
}

/** Model sidebar màn kết quả — trang tính sẵn, sidebar chỉ vẽ. */
export interface ResultSidebarModel {
  /** Điểm thang 10, 1 chữ số thập phân, vd "8.0". */
  score10: string;
  sections: ResultSectionStat[];
  /** Các dòng THỐNG KÊ: nhãn + giá trị đã format. */
  stats: { label: string; value: string }[];
  grids: ResultGridSection[];
}

/** Loại in — đợt này chỉ toast "chưa hỗ trợ", tính năng in đầy đủ là hạng mục riêng. */
export type PrintKind = 'test' | 'with-solutions' | 'with-key';

interface GridCellView extends ResultGridCell {
  color: ButtonColor;
  label: string;
}

/**
 * Sidebar màn kết quả — theo ảnh mẫu (image-8): điểm lớn, điểm theo phần,
 * thống kê, lưới câu hỏi theo từng phần, legend, link in.
 *
 * Thanh tiến trình theo phần: một màu cam (`warning`) duy nhất cho mọi phần —
 * khớp ảnh mẫu (image-8). Điểm thấp không phải lỗi nên không tô màu trạng thái
 * theo ngưỡng điểm.
 * Lưới dùng `ol-button` vuông 28px như dải vòng tròn ở màn làm bài
 * (question-navigator) — đúng `success` · sai `danger` · chưa làm `light`.
 */
@Component({
  selector: 'app-result-sidebar',
  standalone: true,
  imports: [OlButton, OlIcon, OlProgress],
  templateUrl: './result-sidebar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultSidebar {
  readonly model = input.required<ResultSidebarModel>();
  readonly currentStepId = input<string>('');
  readonly select = output<string>();
  readonly print = output<PrintKind>();

  protected readonly grids = computed<{ id: string; name: string; cells: GridCellView[] }[]>(() =>
    this.model().grids.map((g) => ({
      id: g.id,
      name: g.name,
      cells: g.cells.map((cell) => ({
        ...cell,
        color:
          cell.status === 'correct' ? 'success' : cell.status === 'wrong' ? 'danger' : 'light',
        label: `Câu ${cell.number}, ${
          cell.status === 'correct' ? 'đúng' : cell.status === 'wrong' ? 'sai' : 'chưa làm'
        }`,
      })),
    })),
  );

  protected sectionPercent(s: ResultSectionStat): number {
    return s.totalPoints ? Math.round((s.earnedPoints / s.totalPoints) * 100) : 0;
  }

  /** Điểm phần: số nguyên giữ nguyên, số lẻ giữ 1 chữ số thập phân. */
  protected fmtPoints(v: number): string {
    return Number.isInteger(v) ? `${v}` : v.toFixed(1);
  }
}
