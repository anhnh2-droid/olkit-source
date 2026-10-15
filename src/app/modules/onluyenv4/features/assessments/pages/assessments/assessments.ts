import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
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
import { AssessmentStore } from '../../../../core/services/assessment.store';
import {
  ASSESSMENT_STATUS_OPTIONS,
  type AssessmentClass,
  type AssessmentStatus,
  type AssessmentTask,
  type AssessmentTaskAction,
  type AssessmentTaskRef,
  type AssessmentView,
} from '../../../../shared/models/assessment.types';
import { filterAssessmentClasses, gradeOptions } from '../../../../shared/utils/assessment-filter';
import { BOARD_GAP, columnWidth, columnsThatFit } from '../../../../shared/utils/assessment-layout';
import { ExtendModal } from '../../components/extend-modal/extend-modal';
import { AssessmentTable, type TableTaskAction } from './assessment-table/assessment-table';
import { BoardScrollbar } from './board-scrollbar/board-scrollbar';
import { ClassColumn, type ColumnTaskAction } from './class-column/class-column';
import { ShareModal } from './share-modal/share-modal';

/** Nút đổi kiểu xem: đang chọn nền trắng, nút kia nền xám (Figma `741:9336`). */
const VIEW_BUTTON =
  '[&>button]:w-9! [&>button[type]]:px-0! [&>button.ol-btn-ico-20_ol-icon]:size-6! [&>button.ol-btn-ico-20_ol-icon>span]:size-6!';

/**
 * Kiểm tra, đánh giá — "Bài tập - Nhiệm vụ". Figma section `670:8467`:
 * kanban `741:9317` (mặc định) · dạng bảng `425:5200`; tài liệu
 * `docs/pages/assessments.md`.
 *
 * Kanban: MỌI lớp nằm sẵn trên một dải cuộn ngang, thanh cuộn hiện ngay từ đầu.
 * Số cột vừa khung = số cột ≥ 288px vừa bề ngang khối (đo bằng
 * `ResizeObserver`, xem `assessment-layout.ts`), cột giãn cho kín hàng. "Còn N
 * lớp" = số lớp còn ở bên phải khung nhìn; bấm thì trượt ngang đúng một trang
 * cột; "N lớp trước" ở mép trái trượt lùi. Thanh cuộn ngang TỰ VẼ, luôn hiện
 * (`board-scrollbar`). Đổi bộ lọc → cuộn về đầu.
 *
 * Luồng: đồng hồ / "Gia hạn" → popup Gia hạn · Zalo / "Chia sẻ qua Zalo" →
 * popup Giao bài thành công · "Báo cáo" / "Chấm bài" → màn Quản lý bài
 * `/onluyenv4/assessments/:taskId`. Tạo đề, Danh sách bài đã giao chưa có màn
 * đích → báo "đang xây dựng".
 */
@Component({
  selector: 'app-assessments',
  standalone: true,
  imports: [
    AssessmentTable,
    BoardScrollbar,
    ClassColumn,
    ExtendModal,
    OlButton,
    OlButtonGroup,
    OlDropdown,
    OlDropdownItem,
    OlIcon,
    OlInput,
    OlScrollArea,
    PageState,
    ShareModal,
  ],
  templateUrl: './assessments.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Assessments {
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);
  private readonly store = inject(AssessmentStore);

  readonly now = this.store.now;

  readonly statusOptions = ASSESSMENT_STATUS_OPTIONS;
  readonly grades = gradeOptions(this.store.classes());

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
      this.store.classes(),
      { query: this.query(), status: this.status(), grade: this.grade() },
      this.now,
    ),
  );

  readonly kanbanClass = computed(
    () => VIEW_BUTTON + (this.view() === 'kanban' ? '' : ' [&>button]:bg-neutral-secondary-medium'),
  );
  readonly listClass = computed(
    () => VIEW_BUTTON + (this.view() === 'list' ? '' : ' [&>button]:bg-neutral-secondary-medium'),
  );

  // ── Dải cột kanban ─────────────────────────────────────────────────────

  /** Bề ngang khối chứa dải cột, px — 0 khi chưa đo được. */
  private readonly boardWidth = signal(0);
  private readonly board = viewChild<ElementRef<HTMLElement>>('board');
  private readonly scroller = viewChild(OlScrollArea);
  /** Vị trí / kích thước cuộn của dải — cho thanh cuộn tự vẽ và hai nút trang. */
  readonly scrollLeft = signal(0);
  readonly scrollWidth = signal(0);
  readonly clientWidth = signal(0);

  /** Số cột vừa một khung nhìn = một trang cột. */
  readonly perPage = computed(() => columnsThatFit(this.boardWidth()));
  /** Bề ngang mỗi cột (px) cho kín hàng; `null` → để class `w-76` của Figma. */
  readonly columnWidth = computed(() => columnWidth(this.boardWidth(), this.perPage()));

  /** Cột đầu đang thấy (theo vị trí cuộn). */
  private readonly firstVisible = computed(() => {
    const w = this.columnWidth();
    return w ? Math.round(this.scrollLeft() / (w + BOARD_GAP)) : 0;
  });
  /** Số lớp đã trượt qua bên trái — nhãn "N lớp trước". */
  readonly before = computed(() => Math.min(this.firstVisible(), this.filtered().length));
  /** Số lớp còn ở bên phải khung nhìn — nhãn "Còn N lớp". */
  readonly remaining = computed(() =>
    Math.max(0, this.filtered().length - this.firstVisible() - this.perPage()),
  );

  // ── Popup ─────────────────────────────────────────────────────────────

  readonly extendOpen = signal(false);
  readonly shareOpen = signal(false);
  readonly target = signal<AssessmentTaskRef | null>(null);

  /** Chip lọc (Figma `741:9334`): cao 40, px 16, gap 4, chữ 14/20 medium, mũi tên 16. */
  readonly chipClass =
    'h-10 gap-1! rounded-md border border-default bg-neutral-primary px-4 py-0! text-sm leading-5 text-body shadow-xs hover:bg-neutral-tertiary focus:outline-hidden focus:ring-2 focus:ring-brand-subtle [&>ol-icon]:size-4! [&>ol-icon>span]:size-4!';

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

    // Theo dõi vị trí + kích thước cuộn của dải cột (dải dựng lại khi đổi kiểu
    // xem / hết rỗng): khi cuộn, khi khung đổi cỡ, khi danh sách lớp đổi.
    effect((onCleanup) => {
      const el = this.scroller()?.viewportElement;
      this.filtered();
      this.columnWidth();
      if (!el) return;
      const sync = () => {
        this.scrollLeft.set(el.scrollLeft);
        this.scrollWidth.set(el.scrollWidth);
        this.clientWidth.set(el.clientWidth);
      };
      el.addEventListener('scroll', sync, { passive: true });
      const frame = requestAnimationFrame(sync);
      const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(sync);
      observer?.observe(el);
      onCleanup(() => {
        el.removeEventListener('scroll', sync);
        cancelAnimationFrame(frame);
        observer?.disconnect();
      });
    });

    // Đổi bộ lọc → về cột đầu.
    effect(() => {
      this.filtered();
      const el = this.scroller()?.viewportElement;
      if (el && el.scrollLeft) el.scrollTo({ left: 0 });
    });
  }

  /** "Còn N lớp": trượt ngang đúng một trang cột. */
  nextPage(): void {
    const el = this.scroller()?.viewportElement;
    const w = this.columnWidth();
    if (!el || !w) return;
    el.scrollBy({ left: this.perPage() * (w + BOARD_GAP), behavior: 'smooth' });
  }

  /** "N lớp trước": trượt lùi đúng một trang cột. */
  prevPage(): void {
    const el = this.scroller()?.viewportElement;
    const w = this.columnWidth();
    if (!el || !w) return;
    el.scrollBy({ left: -this.perPage() * (w + BOARD_GAP), behavior: 'smooth' });
  }

  /** Kéo con trượt → dải đi theo tay ngay (không hiệu ứng, không giật). */
  seek(left: number): void {
    this.scroller()?.viewportElement?.scrollTo({ left, behavior: 'instant' });
  }

  /** Bấm vào rãnh → trượt mượt tới chỗ bấm. */
  jump(left: number): void {
    this.scroller()?.viewportElement?.scrollTo({ left, behavior: 'smooth' });
  }

  setView(view: AssessmentView): void {
    this.view.set(view);
  }

  createTest(): void {
    this.notify.info('Tạo đề đang xây dựng.');
  }

  openList(klass: AssessmentClass): void {
    this.notify.info(`Danh sách bài đã giao lớp ${klass.name} (${klass.subject}) đang xây dựng.`);
  }

  onColumnAction(klass: AssessmentClass, { task, action }: ColumnTaskAction): void {
    this.run(klass, task, action);
  }

  onTableAction({ klass, task, action }: TableTaskAction): void {
    this.run(klass, task, action);
  }

  private run(klass: AssessmentClass, task: AssessmentTask, action: AssessmentTaskAction): void {
    switch (action) {
      case 'report':
      case 'grade':
        void this.router.navigate(['/onluyenv4/assessments', task.id]);
        return;
      case 'reschedule':
        this.target.set({ klass, task });
        this.extendOpen.set(true);
        return;
      case 'share-zalo':
        this.target.set({ klass, task });
        this.shareOpen.set(true);
        return;
    }
  }
}
