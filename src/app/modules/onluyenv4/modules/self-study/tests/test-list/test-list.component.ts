import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { OlButton, OlEmpty, OlPagination, OlSelect, type SelectOption } from '@edmicro/olkit';
import TESTS from '../data/tests.json';
import type { Province, TestGroup, TestItem } from '../models/test.types';
import { TEST_SUBJECTS } from '../../shared/models/subjects-data';
import { SubjectListComponent } from '../../shared/subject-list/subject-list.component';
import { TestCardComponent } from '../components/test-card/test-card.component';
import { TestFiltersComponent } from '../components/test-filters/test-filters.component';
import { TestGuideModalComponent } from '../components/test-guide-modal/test-guide-modal.component';
import { TestHeroComponent } from '../components/test-hero/test-hero.component';
import { TestTableComponent } from '../components/test-table/test-table.component';
import {
  DEFAULT_FILTERS,
  PAGE_SIZES,
  TestFilters,
  readFilters,
  toQuery,
  writeFilters,
} from '../models/test-query';
import { testStatusView } from '../models/test-status';
import { TestSessionStore } from '../services/test-session.store';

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
  selector: 'app-test-list',
  standalone: true,
  imports: [
    OlButton,
    OlEmpty,
    OlPagination,
    OlSelect,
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
