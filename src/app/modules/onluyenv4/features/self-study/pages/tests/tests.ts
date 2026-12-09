import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { OlButton } from '@edmicro/olkit/button';
import { OlEmpty } from '@edmicro/olkit/empty';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlPagination } from '@edmicro/olkit/pagination';
import TESTS from '../../../../core/data/tests.json';
import type {
  Province,
  TestFilterValues,
  TestGroup,
  TestItem,
} from '../../../../shared/models/test.types';
import { TEST_SUBJECTS } from '../../../../core/data/subjects-data';
import { SubjectList } from './subject-list/subject-list';
import { TestCard } from './test-card/test-card';
import { TestFilters } from './test-filters/test-filters';
import { TestGuideModal } from './test-guide-modal/test-guide-modal';
import { TestHero } from './test-hero/test-hero';
import { TestTable } from './test-table/test-table';
import {
  DEFAULT_FILTERS,
  PAGE_SIZES,
  readFilters,
  toQuery,
  writeFilters,
} from '../../../../shared/utils/test-query';
import { testStatusView } from '../../../../shared/utils/test-status';
import { TestSessionStore } from '../../../../core/services/test-session.store';

/**
 * Danh sách đề — `/onluyenv4/self-study/tests[/:subjectId]`. Figma `458:35089`
 * (lưới), `438:13582` (bảng). Tài liệu: `docs/pages/self-study-tests.md`.
 *
 * ## Bộ lọc sống trên đường dẫn
 *
 * Môn là đoạn đường dẫn, bộ lọc còn lại là query string. Trang chỉ ĐỌC từ
 * đường dẫn và GHI lên đường dẫn — không giữ bản sao nào trong signal riêng.
 * Nhờ vậy tải lại, nút Back, gửi link đều ra đúng trang đang xem.
 *
 * ## Dữ liệu đồng bộ
 *
 * Danh sách = `computed()` từ (môn, bộ lọc) qua `TestSessionStore.page()` —
 * đọc `store.version()` để tính lại khi bắt đầu/nộp đề. Không có trạng thái
 * đang tải hay lỗi mạng.
 */
@Component({
  selector: 'app-tests',
  standalone: true,
  imports: [
    OlButton,
    OlEmpty,
    OlPagination,
    OlSelect,
    SubjectList,
    TestCard,
    TestFilters,
    TestGuideModal,
    TestHero,
    TestTable,
  ],
  templateUrl: './tests.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Tests {
  private readonly store = inject(TestSessionStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  // ── Đọc từ đường dẫn ──────────────────────────────────────────────────
  private readonly routeSubject = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('subjectId') ?? '')),
    { initialValue: '' },
  );
  readonly filters = toSignal(this.route.queryParamMap.pipe(map(readFilters)), {
    initialValue: DEFAULT_FILTERS,
  });

  // ── Dữ liệu mẫu ──────────────────────────────────────────────────────
  readonly subjects = TEST_SUBJECTS;
  readonly provinces: Province[] = TESTS.provinces;
  readonly groups: TestGroup[] = TESTS.testGroups;

  /** Đề đang làm dở — tính lại khi phiên đổi. */
  readonly resumeTest = computed(() => {
    this.store.version();
    return this.store.resumeTest();
  });

  /** Môn đang xem: môn trên đường dẫn, không có thì môn đầu tiên. */
  readonly subjectId = computed(() => this.routeSubject() || (this.subjects[0]?.id ?? ''));

  /** Trang đề theo môn + bộ lọc hiện tại. */
  readonly page = computed(() => {
    this.store.version();
    return this.store.page(toQuery(this.subjectId(), this.filters()));
  });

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

  /**
   * Lớp của lưới thẻ. Màn bé cũng 2 cột (quyết 2026-11-25): base `grid-cols-2`,
   * 3 cột từ 700px bề ngang khối. Đang chọn "Bảng" thì lưới ẩn từ 640px
   * (bảng hiện thay), hẹp hơn thì lưới vẫn hiện. Gộp một chuỗi vì
   * `[class.@[640px]:hidden]` không dùng được — Angular cắt tên class ở ký tự
   * đặc biệt.
   */
  readonly gridClasses = computed(
    () =>
      'grid content-start grid-cols-2 gap-3 @[700px]:grid-cols-3' +
      (this.filters().view === 'table' ? ' @[640px]:hidden' : ''),
  );

  // ── Modal hướng dẫn ──────────────────────────────────────────────────
  readonly guideOpen = signal<boolean>(false);
  readonly pendingTest = signal<TestItem | null>(null);

  // ── Thao tác ─────────────────────────────────────────────────────────

  /** Ghi thay đổi lên đường dẫn. Đổi gì khác trang thì về trang 1. */
  updateFilters(change: Partial<TestFilterValues>): void {
    const next = { ...this.filters(), ...change };
    if (!('page' in change)) next.page = 1;
    void this.router.navigate([], { relativeTo: this.route, queryParams: writeFilters(next) });
  }

  clearFilters(): void {
    this.updateFilters({ province: '', group: '', status: null, q: '' });
  }

  changeSubject(subjectId: string): void {
    void this.router.navigate(['/onluyenv4/self-study/tests', subjectId]);
  }

  /** Bấm nút trên thẻ/hàng: chưa làm → modal hướng dẫn; đang làm → vào tiếp; đã làm → kết quả. */
  openTest(test: TestItem): void {
    const action = testStatusView(test.status).action;
    if (action === 'start') {
      this.pendingTest.set(test);
      this.guideOpen.set(true);
      return;
    }
    const segment = action === 'resume' ? 'attempt' : 'result';
    void this.router.navigate(['/onluyenv4/self-study/tests', test.testId, segment]);
  }

  resume(testId: string): void {
    void this.router.navigate(['/onluyenv4/self-study/tests', testId, 'attempt']);
  }

  startPending(): void {
    const test = this.pendingTest();
    this.guideOpen.set(false);
    if (test) this.resume(test.testId);
  }
}
