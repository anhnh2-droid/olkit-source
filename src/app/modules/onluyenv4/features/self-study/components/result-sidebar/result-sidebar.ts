import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton, type ButtonColor } from '@edmicro/olkit/button'
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_printer_linear } from '@edmicro/olkit-icons/solar';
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
  /** Đã đánh dấu lúc làm bài — chấm vàng ở góc ô (Stitch SC06). */
  saved?: boolean;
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
  /** Ô đang xem — vòng ring brand (Stitch SC06). */
  current: boolean;
  /** Ô bị lọc ra — mờ 40% (Stitch SC06, Q14). */
  dimmed: boolean;
}

/**
 * Sidebar màn kết quả — Stitch SC06 (Q1: chỉ lưới sidebar, KHÔNG footer):
 * thẻ trắng, điểm lớn căn giữa, điểm theo phần (chỉ dòng tên + điểm, BỎ
 * thanh tỉ lệ theo Q15), thống kê, lưới câu hỏi theo từng phần, legend,
 * link in.
 *
 * Lưới dùng `ol-button` vuông 32px — đúng `success` · sai `danger` · chưa
 * làm `light`; ô đang xem có ring brand, ô đã đánh dấu có chấm vàng góc
 * trên-phải, ô bị lọc ra mờ 40%.
 */
@Component({
  selector: 'app-result-sidebar',
  standalone: true,
  imports: [OlButton, OlIcon],
  providers: [provideOlIcons({ solar_printer_linear })],
  templateUrl: './result-sidebar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultSidebar {
  readonly model = input.required<ResultSidebarModel>();
  readonly currentStepId = input<string>('');
  /** Các câu bị lọc ra ở màn chi tiết — mờ 40% (Stitch SC06, Q14). */
  readonly dimStepIds = input<ReadonlySet<string>>(new Set());
  readonly select = output<string>();
  readonly print = output<PrintKind>();

  protected readonly grids = computed<{ id: string; name: string; cells: GridCellView[] }[]>(() => {
    const current = this.currentStepId();
    const dimmed = this.dimStepIds();
    return this.model().grids.map((g) => ({
      id: g.id,
      name: g.name,
      cells: g.cells.map((cell) => ({
        ...cell,
        color:
          cell.status === 'correct' ? 'success' : cell.status === 'wrong' ? 'danger' : 'light',
        label: `Câu ${cell.number}, ${
          cell.status === 'correct' ? 'đúng' : cell.status === 'wrong' ? 'sai' : 'chưa làm'
        }`,
        current: cell.stepId === current,
        dimmed: dimmed.has(cell.stepId),
      })),
    }));
  });

  /** Điểm phần: số nguyên giữ nguyên, số lẻ giữ 1 chữ số thập phân. */
  protected fmtPoints(v: number): string {
    return Number.isInteger(v) ? `${v}` : v.toFixed(1);
  }
}
