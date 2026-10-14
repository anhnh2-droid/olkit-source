import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import {
  OlButton,
  OlButtonGroup,
  OlDropdown,
  OlDropdownItem,
  OlInput,
  OlScrollArea,
} from '@edmicro/olkit';
import { OlIcon } from '@edmicro/olkit-icons';
import { PageState } from '../../../../shared/components/page-state/page-state';
import { NotifyService } from '../../../../core/services/notify.service';
import { assessmentClasses } from '../../../../core/data/assessments-data';
import {
  ASSESSMENT_ACTION_LABELS,
  ASSESSMENT_STATUS_OPTIONS,
  type AssessmentClass,
  type AssessmentStatus,
  type AssessmentView,
} from '../../../../shared/models/assessment.types';
import { filterAssessmentClasses, gradeOptions } from '../../../../shared/utils/assessment-filter';
import { columnWidth, columnsThatFit } from '../../../../shared/utils/assessment-layout';
import { ClassColumn, type ColumnTaskAction } from './class-column/class-column';

/**
 * Kiểm tra, đánh giá — "Bài tập - Nhiệm vụ", bảng kanban bài đã giao theo lớp.
 * Figma `70MruSaiOdNZMMJgZHKg43` node `741:9317`; tài liệu `docs/pages/assessments.md`.
 *
 * Thanh lọc: tìm bài · Trạng thái · Khối · đổi kiểu xem · Tạo đề. Dưới là dải
 * cột lớp. Số cột mỗi trang = số cột VỪA bề ngang khối (đo bằng
 * `ResizeObserver`, xem `assessment-layout.ts`), cột giãn cho kín hàng — 1440px
 * Figma ra 4 cột, 1920px ra 5. "Còn N lớp" mở thêm một trang; cột vượt bề ngang
 * thì cuộn ngang trong khối. Đổi bộ lọc hoặc đổi bề ngang → về trang cột đầu.
 *
 * Bản mẫu chưa nối backend: Tạo đề, Danh sách bài đã giao, các nút trên thẻ và
 * kiểu xem danh sách (Figma chưa vẽ) báo "đang xây dựng".
 */
@Component({
  selector: 'app-assessments',
  standalone: true,
  imports: [
    ClassColumn,
    OlButton,
    OlButtonGroup,
    OlDropdown,
    OlDropdownItem,
    OlIcon,
    OlInput,
    OlScrollArea,
    PageState,
  ],
  templateUrl: './assessments.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Assessments {
  private readonly notify = inject(NotifyService);

  /** Mốc "bây giờ" cố định lúc mở màn — mọi thẻ so hạn cùng một gốc. */
  readonly now = new Date();
  private readonly classes = assessmentClasses(this.now);

  readonly statusOptions = ASSESSMENT_STATUS_OPTIONS;
  readonly grades = gradeOptions(this.classes);

  readonly query = signal('');
  readonly status = signal<AssessmentStatus | null>(null);
  readonly grade = signal<number | null>(null);
  readonly view = signal<AssessmentView>('kanban');

  readonly statusLabel = computed(
    () => this.statusOptions.find((o) => o.value === this.status())?.label ?? 'Tất cả',
  );
  readonly gradeLabel = computed(() => (this.grade() === null ? 'Tất cả' : String(this.grade())));

  readonly filtered = computed(() =>
    filterAssessmentClasses(
      this.classes,
      { query: this.query(), status: this.status(), grade: this.grade() },
      this.now,
    ),
  );

  /** Bề ngang khối chứa dải cột, px — 0 khi chưa đo được. */
  private readonly boardWidth = signal(0);
  private readonly board = viewChild<ElementRef<HTMLElement>>('board');

  /** Số cột vừa một hàng = số cột mỗi trang. */
  readonly perPage = computed(() => columnsThatFit(this.boardWidth()));
  /** Bề ngang mỗi cột (px) cho kín hàng; `null` → để class `w-76` của Figma. */
  readonly columnWidth = computed(() => columnWidth(this.boardWidth(), this.perPage()));

  /** Số cột đang hiện — đổi bộ lọc hoặc số cột vừa hàng thì về một trang. */
  readonly shown = linkedSignal({
    source: () => [this.filtered(), this.perPage()] as const,
    computation: ([, perPage]) => perPage,
  });
  readonly columns = computed(() => this.filtered().slice(0, this.shown()));
  readonly remaining = computed(() => this.filtered().length - this.columns().length);

  /** Dropdown trigger cao 48px như chip lọc của Figma (`741:9334`). */
  readonly chipClass =
    'h-12 gap-1 rounded-md border border-default bg-neutral-primary px-5 text-base text-body shadow-xs hover:bg-neutral-tertiary focus:outline-hidden focus:ring-2 focus:ring-brand-subtle';

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.board()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(([entry]) =>
        this.boardWidth.set(Math.floor(entry.contentRect.width)),
      );
      observer.observe(el);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  showMore(): void {
    this.shown.update((n) => n + this.perPage());
  }

  setView(view: AssessmentView): void {
    if (view === 'list') {
      this.notify.info('Kiểu xem danh sách đang xây dựng.');
      return;
    }
    this.view.set(view);
  }

  createTest(): void {
    this.notify.info('Tạo đề đang xây dựng.');
  }

  openList(klass: AssessmentClass): void {
    this.notify.info(`Danh sách bài đã giao lớp ${klass.name} (${klass.subject}) đang xây dựng.`);
  }

  onTaskAction(klass: AssessmentClass, { task, action }: ColumnTaskAction): void {
    this.notify.info(
      `${ASSESSMENT_ACTION_LABELS[action]} — "${task.title}", lớp ${klass.name}: đang xây dựng.`,
    );
  }
}
