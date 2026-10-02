import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AssignmentStatus } from '../../../common/models/home.types';
import { ASSIGNMENTS, TRENDING_TESTS } from '../../../common/models/home-data';
import { CurrentUserService } from '../../../common/services/current-user.service';
import { HomeHeroComponent } from './home-hero/home-hero.component';
import { ExploreGridComponent } from './explore-grid/explore-grid.component';
import {
  TrendingTestsComponent,
  type TrendingTest,
} from './trending-tests/trending-tests.component';

/**
 * Trang chủ học sinh — dựng theo Figma `OckDRYqRuFcR2w0itFWLS6` node
 * `286:29087`.
 *
 * Năm khối, mỗi khối một component trong `../../components/`:
 * hero · chuỗi ngày học · sáu thẻ khám phá · bài kiểm tra thịnh hành. Ô truy
 * cập theo ID và hoạ tiết nền nằm ở khung `layouts/` vì chúng thuộc cả khu.
 *
 * ## Trang này chỉ LẮP RÁP
 *
 * Không chứa bố cục chi tiết — mỗi khối tự lo phần nhìn của mình. Trang lo hai
 * việc: lấy dữ liệu mẫu (`common/models/home-data.ts` ← `common/data/home.json`), và chuyển
 * bản ghi sang thứ component cần.
 *
 * Dữ liệu đồng bộ — không có trạng thái đang tải (tầng API đã gỡ 2026-10-01).
 *
 * ## Ba khối của bản cũ đã gỡ (2026-09-24)
 *
 * "Bài tập sắp hạn + Nhiệm vụ", "Bài giảng đang học", "Môn học của bạn" —
 * Figma đánh dấu `hidden` cho cả ba, anh Vinh chốt thay hẳn theo thiết kế.
 */
@Component({
  selector: 'app-home-student',
  standalone: true,
  imports: [HomeHeroComponent, ExploreGridComponent, TrendingTestsComponent],
  templateUrl: './home-student.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeStudentComponent {
  private readonly currentUser = inject(CurrentUserService);
  private readonly router = inject(Router);

  readonly displayName = this.currentUser.displayName;

  // ── Dữ liệu ──────────────────────────────────────────────────────

  readonly assignments = ASSIGNMENTS;
  readonly trendingTests = TRENDING_TESTS;

  // ── Số liệu suy ra ─────────────────────────────────────────────────

  /**
   * Bài tập chưa xong — hero chỉ cần ĐẾM, không cần danh sách.
   *
   * Lọc bỏ bài đã chấm xong và bài chưa mở: ô "N bài tập cần nộp" đếm việc
   * phải làm, mà bài đã nộp thì không còn là việc.
   */
  readonly pendingAssignments = computed(() =>
    this.assignments.filter(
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
    this.trendingTests.map((item) => ({
      id: item.id,
      title: item.title,
      durationMinutes: Math.round(item.duration / 60),
      thumbnailUrl: item.thumbnail,
      subject: item.subjectName,
      route: `/onluyenv4/self-study/tests`,
    })),
  );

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
