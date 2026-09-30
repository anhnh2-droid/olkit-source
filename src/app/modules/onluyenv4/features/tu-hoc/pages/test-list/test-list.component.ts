import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { EMPTY, catchError, combineLatest, filter, map, switchMap, tap } from 'rxjs';
import {
  OlButton,
  OlEmpty,
  OlPagination,
  OlSelect,
  OlSkeleton,
  type SelectOption,
} from '@edmicro/olkit';
import type {
  Province,
  ResumeTest,
  TestGroup,
  TestItem,
  TestPage,
  TestSubject,
} from '../../../../data/api.types';
import {
  PageState,
  PageStateComponent,
} from '../../../../shared/components/page-state/page-state.component';
import { SubjectListComponent } from '../../components/subject-list/subject-list.component';
import { TestCardComponent } from '../../components/test-card/test-card.component';
import { TestFiltersComponent } from '../../components/test-filters/test-filters.component';
import { TestGuideModalComponent } from '../../components/test-guide-modal/test-guide-modal.component';
import { TestHeroComponent } from '../../components/test-hero/test-hero.component';
import { TestTableComponent } from '../../components/test-table/test-table.component';
import {
  DEFAULT_FILTERS,
  PAGE_SIZES,
  TestFilters,
  readFilters,
  toQuery,
  writeFilters,
} from '../../models/test-query';
import { testStatusView } from '../../models/test-status';
import { TestListService } from '../../services/test-list.service';

/**
 * Danh sách đề — `/onluyenv4/tu-hoc/kiem-tra[/:subjectId]`. Figma `458:35089`
 * (lưới), `438:13582` (bảng). Tài liệu: `docs/pages/tu-hoc-kiem-tra.md`.
 *
 * ## Bộ lọc sống trên đường dẫn
 *
 * Môn là đoạn đường dẫn, bộ lọc còn lại là query string. Trang chỉ ĐỌC từ
 * đường dẫn và GHI lên đường dẫn — không giữ bản sao nào trong signal riêng.
 * Nhờ vậy tải lại, nút Back, gửi link đều ra đúng trang đang xem.
 *
 * ## Một `switchMap` cho danh sách
 *
 * Đổi lọc liên tiếp thì chỉ kết quả của lần CUỐI được vẽ; phản hồi cũ về muộn
 * không đè lên.
 */
@Component({
  selector: 'app-test-list',
  standalone: true,
  imports: [
    OlButton,
    OlEmpty,
    OlPagination,
    OlSelect,
    OlSkeleton,
    PageStateComponent,
    SubjectListComponent,
    TestCardComponent,
    TestFiltersComponent,
    TestGuideModalComponent,
    TestHeroComponent,
    TestTableComponent,
  ],
  templateUrl: './test-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestListComponent {
  private readonly api = inject(TestListService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  // ── Đọc từ đường dẫn ──────────────────────────────────────────────────
  private readonly routeSubject = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('subjectId') ?? '')),
    { initialValue: '' },
  );
  readonly filters = toSignal(this.route.queryParamMap.pipe(map(readFilters)), {
    initialValue: DEFAULT_FILTERS,
  });

  // ── Dữ liệu phụ ──────────────────────────────────────────────────────
  readonly subjects = signal<TestSubject[]>([]);
  readonly subjectsState = signal<PageState>('loading');
  readonly provinces = signal<Province[]>([]);
  readonly groups = signal<TestGroup[]>([]);
  readonly resumeTest = signal<ResumeTest | null>(null);
  readonly resumeLoading = signal<boolean>(true);

  // ── Danh sách đề ─────────────────────────────────────────────────────
  readonly page = signal<TestPage>({ items: [], total: 0 });
  readonly testsState = signal<PageState>('loading');
  /** Tăng để gọi lại danh sách với đúng truy vấn hiện tại (nút Thử lại). */
  private readonly retry = signal(0);

  /** Môn đang xem: môn trên đường dẫn, không có thì môn đầu tiên. */
  readonly subjectId = computed(() => this.routeSubject() || (this.subjects()[0]?.id ?? ''));

  readonly hasActiveFilter = computed(() => {
    const f = this.filters();
    return !!(f.province || f.group || f.q || f.status !== null);
  });

  /** "1–20 trong 412". */
  readonly rangeLabel = computed(() => {
    const { total } = this.page();
    const { page, pageSize } = this.filters();
    if (!total) return '0 đề';
    const from = (page - 1) * pageSize + 1;
    return `${from}–${Math.min(page * pageSize, total)} trong ${total}`;
  });

  readonly pageSizeOptions: SelectOption[] = PAGE_SIZES.map((n) => ({
    label: String(n),
    value: n,
  }));
  readonly skeletonCards = [1, 2, 3, 4, 5, 6];

  /**
   * Lớp của lưới thẻ. Đang chọn "Bảng" thì lưới ẩn từ 640px (bảng hiện thay),
   * hẹp hơn thì lưới vẫn hiện. Gộp một chuỗi vì `[class.@[640px]:hidden]`
   * không dùng được — Angular cắt tên class ở ký tự đặc biệt.
   */
  readonly gridClasses = computed(
    () =>
      'grid grid-cols-1 gap-3 @[440px]:grid-cols-2 @[700px]:grid-cols-3' +
      (this.filters().view === 'table' ? ' @[640px]:hidden' : ''),
  );

  // ── Modal hướng dẫn ──────────────────────────────────────────────────
  readonly guideOpen = signal<boolean>(false);
  readonly pendingTest = signal<TestItem | null>(null);

  constructor() {
    this.loadSubjects();
    this.api
      .getProvinces()
      .pipe(takeUntilDestroyed())
      .subscribe((p) => this.provinces.set(p));
    this.api
      .getTestGroups()
      .pipe(takeUntilDestroyed())
      .subscribe((g) => this.groups.set(g));
    this.api
      .getResumeTest()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (t) => {
          this.resumeTest.set(t);
          this.resumeLoading.set(false);
        },
        // Thẻ phụ — lỗi thì ẩn thẻ, không làm hỏng trang.
        error: () => this.resumeLoading.set(false),
      });
    this.watchTests();
  }

  // ── Thao tác ─────────────────────────────────────────────────────────

  /** Ghi thay đổi lên đường dẫn. Đổi gì khác trang thì về trang 1. */
  updateFilters(change: Partial<TestFilters>): void {
    const next = { ...this.filters(), ...change };
    if (!('page' in change)) next.page = 1;
    void this.router.navigate([], { relativeTo: this.route, queryParams: writeFilters(next) });
  }

  clearFilters(): void {
    this.updateFilters({ province: '', group: '', status: null, q: '' });
  }

  changeSubject(subjectId: string): void {
    void this.router.navigate(['/onluyenv4/tu-hoc/kiem-tra', subjectId]);
  }

  /** Bấm nút trên thẻ/hàng: chưa làm → modal hướng dẫn; đang làm → vào tiếp; đã làm → kết quả. */
  openTest(test: TestItem): void {
    const action = testStatusView(test.status).action;
    if (action === 'start') {
      this.pendingTest.set(test);
      this.guideOpen.set(true);
      return;
    }
    const segment = action === 'resume' ? 'lam-bai' : 'ket-qua';
    void this.router.navigate(['/onluyenv4/tu-hoc/kiem-tra', segment, test.testId]);
  }

  resume(testId: string): void {
    void this.router.navigate(['/onluyenv4/tu-hoc/kiem-tra/lam-bai', testId]);
  }

  startPending(): void {
    const test = this.pendingTest();
    this.guideOpen.set(false);
    if (test) this.resume(test.testId);
  }

  retryTests(): void {
    this.retry.update((n) => n + 1);
  }

  // ── Nạp dữ liệu ──────────────────────────────────────────────────────

  loadSubjects(): void {
    this.subjectsState.set('loading');
    this.api
      .getSubjects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (s) => {
          this.subjects.set(s);
          this.subjectsState.set(s.length ? 'ready' : 'empty');
        },
        error: () => this.subjectsState.set('error'),
      });
  }

  private watchTests(): void {
    combineLatest([
      toObservable(this.subjectId),
      toObservable(this.filters),
      toObservable(this.retry),
    ])
      .pipe(
        filter(([subjectId]) => !!subjectId),
        tap(() => this.testsState.set('loading')),
        switchMap(([subjectId, filters]) =>
          this.api.getTests(toQuery(subjectId, filters)).pipe(
            catchError(() => {
              this.testsState.set('error');
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((page) => {
        this.page.set(page);
        this.testsState.set(page.items.length ? 'ready' : 'empty');
      });
  }
}
