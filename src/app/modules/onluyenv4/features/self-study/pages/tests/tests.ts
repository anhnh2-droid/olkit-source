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
import type { TestSubject } from '../../../../shared/models/subject.types';
import { TEST_SUBJECTS } from '../../../../core/data/subjects-data';
import { ExamConfirmModal } from '../../components/exam-confirm-modal/exam-confirm-modal';
import { SubjectList } from './subject-list/subject-list';
import { SubjectLockedModal } from './subject-locked-modal/subject-locked-modal';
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
 *
 * ## Hộp "chưa có gói" sống ở ĐÂY, không ở trong cột môn
 *
 * Môn người học chưa mua gói vẫn đứng nguyên chỗ trong cột (chữ nhạt, có ổ khoá
 * — xem `SubjectList`); chạm vào thì cột phát `lockedSubject` và màn này mở
 * MỘT hộp `app-subject-locked-modal` dùng chung.
 *
 * Một hộp cho cả màn chứ không phải mỗi cột một hộp: `app-subject-list` được
 * dựng HAI lần (ô chọn cho màn hẹp, cột dọc cho màn rộng — một cái ẩn bằng
 * CSS chứ không gỡ khỏi cây DOM), nên hộp dựng bên trong sẽ có hai bản, hai
 * lớp phủ toàn màn và hai bẫy tiêu điểm chờ bật.
 *
 * `lockedSubject` giữ MÔN vừa chạm chứ không chỉ một cờ `true/false`: hộp cần
 * tên môn để gọi đúng môn người học vừa chạm vào.
 *
 * GIỚI HẠN ĐÃ BIẾT: đây là rào ở lớp GIAO DIỆN. Gõ thẳng
 * `/onluyenv4/self-study/tests/TINTHPT` lên thanh địa chỉ thì vẫn xem được
 * danh sách đề của môn khoá — chặn lối đó cần một route guard đọc quyền thật
 * từ API, chưa thuộc phạm vi bản này.
 */
@Component({
  selector: 'app-tests',
  standalone: true,
  imports: [
    OlButton,
    OlEmpty,
    OlPagination,
    OlSelect,
    ExamConfirmModal,
    SubjectList,
    SubjectLockedModal,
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

  // ── Làm lại đề đã làm ────────────────────────────────────────────────

  /**
   * Đề người học vừa bấm "Làm lại", đang chờ xác nhận. `null` là hộp đang
   * đóng — cùng lối suy ra `isOpen` như hộp "môn chưa có gói" bên dưới, để
   * không có hai nguồn sự thật cho một trạng thái.
   */
  readonly retryTest = signal<TestItem | null>(null);
  readonly retryOpen = computed(() => this.retryTest() !== null);

  /**
   * Lời cảnh báo trong hộp xác nhận.
   *
   * KHÔNG nêu điểm của lần làm trước như hộp cùng loại ở màn Kết quả: màn này
   * chỉ có danh sách đề (`TestItem`), không có bản ghi kết quả để đọc điểm ra.
   * Nói một câu đúng mà chung chung vẫn hơn là gọi thêm cả tầng kết quả cho
   * một dòng chữ, hoặc tệ hơn là in ra một con số đoán.
   */
  readonly retryDescription =
    'Kết quả của lần làm trước sẽ bị xóa. Hệ thống chỉ lưu kết quả của lần làm gần nhất.';

  // ── Modal "môn chưa có gói" ──────────────────────────────────────────

  /** Môn chưa có gói mà người học vừa chạm; `null` là hộp đang đóng. */
  readonly lockedSubject = signal<TestSubject | null>(null);

  /**
   * Trạng thái mở của hộp, suy từ `lockedSubject`.
   *
   * KHÔNG nuôi thêm một signal boolean song song: hai nguồn sự thật cho cùng
   * một việc thì chỉ cần một lối đóng hộp quên cập nhật nguồn kia là hộp đóng
   * rồi mà vẫn "đang mở" — và lần chạm sau không mở lại được.
   */
  readonly lockedModalOpen = computed(() => this.lockedSubject() !== null);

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

  onLockedSubject(subject: TestSubject): void {
    this.lockedSubject.set(subject);
  }

  /**
   * `ol-modal` đóng theo nhiều lối (nút Đóng, nút X, phím Esc, bấm ra ngoài)
   * và lối nào cũng đẩy `false` ngược lên qua hai chiều của `isOpen`. Gom hết
   * về một chỗ: hộp báo đóng thì xoá môn đang giữ.
   */
  onLockedModalOpenChange(open: boolean): void {
    if (!open) this.lockedSubject.set(null);
  }

  /**
   * Đóng hộp RỒI mới đi: để hộp mở lúc chuyển route thì nó biến mất cùng màn
   * cũ, nhưng `lockedSubject` vẫn giữ môn — quay lại bằng nút Back là thấy hộp
   * tự bật lên dù người học chưa chạm gì.
   *
   * Nơi đến là trang Hồ sơ: mục "Gói học tập" của người học nằm ở đó. Chỗ đúng
   * nghĩa hơn là màn bán gói `/onluyenv4/plus`, nhưng màn đó mới chỉ là
   * `PlaceholderPage` — gửi người học tới một trang trống thì tệ hơn là gửi
   * tới chỗ họ xem được mình đang có gói nào. Đổi lại khi màn Plus dựng xong.
   * (Cùng một quyết định với `Lessons` của màn Bài giảng — đổi thì đổi cả hai.)
   */
  onViewPackages(): void {
    this.lockedSubject.set(null);
    void this.router.navigate(['/onluyenv4/profile']);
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

  /**
   * Bấm "Làm lại" trên một thẻ đề đã làm: HỎI TRƯỚC, chưa đi đâu cả.
   *
   * `TestSessionStore.start()` dựng phiên MỚI khi đề không ở trạng thái "Đang
   * làm", nên vào thẳng màn làm bài là xoá kết quả cũ — một việc không hoàn
   * tác được, từ một nút nằm ngay trong lưới 20 thẻ. Cùng một lối hỏi với nút
   * "Làm lại" ở màn Kết quả (`TestResultOverview.redo()`).
   */
  retryTestClick(test: TestItem): void {
    this.retryTest.set(test);
  }

  /** Hộp xác nhận đóng theo lối nào cũng về đây: xoá đề đang chờ. */
  onRetryOpenChange(open: boolean): void {
    if (!open) this.retryTest.set(null);
  }

  /**
   * Xác nhận làm lại: đóng hộp hỏi, mở modal hướng dẫn với đúng đề đó.
   *
   * Dùng lại `pendingTest` + `guideOpen` của luồng "Làm ngay" chứ không dựng
   * đường riêng: từ đây trở đi hai luồng giống hệt nhau (xem hướng dẫn → Bắt
   * đầu → vào màn làm bài), tách ra thì có hai chỗ phải sửa khi luồng đổi.
   */
  confirmRetry(): void {
    const test = this.retryTest();
    this.retryTest.set(null);
    if (!test) return;
    this.pendingTest.set(test);
    this.guideOpen.set(true);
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
