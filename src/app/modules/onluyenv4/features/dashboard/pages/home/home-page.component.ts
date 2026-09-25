import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { OlSkeleton } from '@edmicro/olkit';
import {
  type Assignment,
  AssignmentStatus,
  type TrendingTestItem,
} from '../../../../data/api.types';
import { CurrentUserService } from '../../../../core/services/current-user.service';
import { HomeHeroComponent } from '../../components/home-hero/home-hero.component';
import { ExploreGridComponent } from '../../components/explore-grid/explore-grid.component';
import {
  TrendingTestsComponent,
  type TrendingTest,
} from '../../components/trending-tests/trending-tests.component';
import { DashboardService } from '../../services/dashboard.service';

/**
 * Trang chủ học sinh — dựng theo Figma `OckDRYqRuFcR2w0itFWLS6` node
 * `286:29087`.
 *
 * Năm khối, mỗi khối một component trong `../../components/`:
 * hero · chuỗi ngày học · sáu thẻ khám phá · bài kiểm tra thịnh hành. Ô truy
 * cập theo ID và hoạ tiết nền nằm ở `AppShell` vì chúng thuộc cả khu.
 *
 * ## Trang này chỉ LẮP RÁP
 *
 * Không chứa bố cục chi tiết — mỗi khối tự lo phần nhìn của mình. Trang lo hai
 * việc: nạp dữ liệu, và chuyển bản ghi API sang thứ component cần.
 *
 * ## Mỗi khối có trạng thái tải riêng
 *
 * Một cờ `loading` chung nghĩa là một endpoint chậm giữ cả bốn khối kia trong
 * khung xương. Tách riêng thì phần nào có dữ liệu hiện ngay. Các lời gọi chạy
 * **song song**, không chờ nhau.
 *
 * ## Ba khối của bản cũ đã gỡ (2026-09-24)
 *
 * "Bài tập sắp hạn + Nhiệm vụ", "Bài giảng đang học", "Môn học của bạn" —
 * Figma đánh dấu `hidden` cho cả ba, anh Vinh chốt thay hẳn theo thiết kế.
 *
 * Dữ liệu và service của chúng (`getAssignments`, `getMissions`, `getCourses`,
 * `getSubjects`) GIỮ NGUYÊN trong `data/` và `DashboardService`: 22 màn còn
 * lại trong bảng tra `cau-truc.md` sẽ cần, và xoá đi thì lúc dựng màn "Lớp học
 * số" phải viết lại từ đầu.
 */
@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [HomeHeroComponent, ExploreGridComponent, TrendingTestsComponent, OlSkeleton],
  templateUrl: './home-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly dashboard = inject(DashboardService);
  private readonly currentUser = inject(CurrentUserService);
  private readonly router = inject(Router);

  readonly displayName = this.currentUser.displayName;

  // ── Dữ liệu từng khối ──────────────────────────────────────────────

  readonly assignments = signal<Assignment[]>([]);
  readonly trendingTests = signal<TrendingTestItem[]>([]);

  readonly loadingTrending = signal<boolean>(true);

  /**
   * Ba số liệu của hero đang tải.
   *
   * Khởi tạo `true` chứ không `false`: khung xương phải hiện NGAY từ khung hình
   * đầu. Đặt `false` thì trong ~1,5 giây đầu hero hiện "0 bài tập cần nộp" —
   * một con số sai trông y hệt dữ liệu thật — rồi mới nhảy sang số đúng.
   */
  readonly loadingStats = signal<boolean>(true);

  // ── Số liệu suy ra ─────────────────────────────────────────────────

  /**
   * Bài tập chưa xong — hero chỉ cần ĐẾM, không cần danh sách.
   *
   * Lọc bỏ bài đã chấm xong và bài chưa mở: ô "N bài tập cần nộp" đếm việc
   * phải làm, mà bài đã nộp thì không còn là việc.
   */
  readonly pendingAssignments = computed(() =>
    this.assignments().filter(
      (item) => item.status !== AssignmentStatus.Done && item.status !== AssignmentStatus.NotOpen,
    ),
  );

  /**
   * Đổi bản ghi API sang thứ component cần.
   *
   * `duration` API trả bằng GIÂY, component nhận PHÚT — đổi ở đây chứ không
   * để component tự chia: component chỉ vẽ, không nên biết đơn vị của backend.
   */
  readonly trendingForView = computed<TrendingTest[]>(() =>
    this.trendingTests().map((item) => ({
      id: item.id,
      title: item.title,
      durationMinutes: Math.round(item.duration / 60),
      thumbnailUrl: item.thumbnail,
      subject: item.subjectName,
      route: `/onluyenv4/kiem-tra`,
    })),
  );

  constructor() {
    this.loadAll();
  }

  /**
   * Nạp ba khối song song.
   *
   * `takeUntilDestroyed` để lời gọi chậm không ghi vào signal của một component
   * đã bị huỷ — người dùng rời trang trước khi dữ liệu về là chuyện thường.
   */
  private loadAll(): void {
    this.dashboard
      .getAssignments()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.assignments.set(data);
          this.loadingStats.set(false);
        },
        // Lỗi cũng phải tắt khung xương: giữ `true` thì hero kẹt ở trạng thái
        // tải vĩnh viễn, người dùng không biết là hỏng hay còn chờ.
        error: () => this.loadingStats.set(false),
      });

    this.dashboard
      .getTrendingTests()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        this.trendingTests.set(data);
        this.loadingTrending.set(false);
      });
  }

  /**
   * Mở một bài kiểm tra.
   *
   * Điều hướng ở TRANG, không ở component con: `trending-tests` chỉ phát ra
   * "người dùng chọn bài này", còn đi đâu là việc của màn chứa nó. Nhờ vậy
   * component dùng lại được ở màn khác với đích khác.
   */
  openTest(test: TrendingTest): void {
    void this.router.navigateByUrl(test.route);
  }
}
