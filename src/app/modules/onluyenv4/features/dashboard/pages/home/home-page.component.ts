import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  OlBadge,
  OlCard,
  OlEmpty,
  OlIcon,
  OlIconShape,
  OlProgress,
  OlSkeleton,
  type BadgeTheme,
} from '@edmicro/olkit';
import {
  ASSIGNMENT_STATUS_LABEL,
  AssignmentStatus,
  MISSION_STATUS_LABEL,
  MissionStatus,
  type Assignment,
  type CourseProgress,
  type Mission,
  type PracticeReport,
  type StreakReport,
  type Subject,
  type TrendingTestItem,
} from '../../../../data/api.types';
import { CurrentUserService } from '../../../../core/services/current-user.service';
import { HomeHeroComponent } from '../../components/home-hero/home-hero.component';
import {
  StreakBarComponent,
  type StreakDay,
} from '../../components/streak-bar/streak-bar.component';
import { ExploreGridComponent } from '../../components/explore-grid/explore-grid.component';
import {
  TrendingTestsComponent,
  type TrendingTest,
} from '../../components/trending-tests/trending-tests.component';
import { DashboardService } from '../../services/dashboard.service';

/**
 * Trang chủ học sinh.
 *
 * Năm khối, mỗi khối một endpoint — xem `../../../../docs/api-contract.md`
 * mục 3. Các khối tải **song song**, không chờ nhau: khối nào xong trước hiện
 * trước. Gọi tuần tự thì tổng thời gian chờ là tổng của cả năm.
 *
 * ## Mỗi khối có trạng thái tải riêng
 *
 * Một cờ `loading` chung cho cả trang nghĩa là một endpoint chậm giữ cả bốn
 * khối kia trong khung xương. Tách riêng thì phần nào có dữ liệu hiện ngay.
 */
@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    HomeHeroComponent,
    StreakBarComponent,
    ExploreGridComponent,
    TrendingTestsComponent,
    OlCard,
    OlBadge,
    OlIcon,
    OlIconShape,
    OlProgress,
    OlSkeleton,
    OlEmpty,
  ],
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

  readonly practiceReport = signal<PracticeReport | null>(null);
  readonly assignments = signal<Assignment[]>([]);
  readonly missions = signal<Mission[]>([]);
  readonly courses = signal<CourseProgress[]>([]);
  readonly subjects = signal<Subject[]>([]);
  readonly streak = signal<StreakReport | null>(null);
  readonly trendingTests = signal<TrendingTestItem[]>([]);

  readonly loadingReport = signal<boolean>(true);
  readonly loadingAssignments = signal<boolean>(true);
  readonly loadingMissions = signal<boolean>(true);
  readonly loadingCourses = signal<boolean>(true);
  readonly loadingSubjects = signal<boolean>(true);
  readonly loadingStreak = signal<boolean>(true);
  readonly loadingTrending = signal<boolean>(true);

  // ── Số liệu suy ra ─────────────────────────────────────────────────

  /**
   * Tỉ lệ đúng, phần trăm.
   *
   * Chia cho `totalQuestion` chứ không cho `totalCorrect + totalSkip`: câu bỏ
   * qua vẫn là câu đã gặp, tính vào mẫu số mới ra đúng "làm đúng bao nhiêu
   * phần trăm những gì đã gặp".
   */
  readonly accuracy = computed(() => {
    const report = this.practiceReport();
    if (!report || report.totalQuestion === 0) return 0;
    return Math.round((report.totalCorrect / report.totalQuestion) * 100);
  });

  /** Tổng giờ luyện — dữ liệu trả về tính bằng giây. */
  readonly practiceHours = computed(() => {
    const seconds = this.practiceReport()?.totalTimePractice ?? 0;
    return Math.round(seconds / 3600);
  });

  /**
   * Bài tập chưa xong, sắp xếp theo hạn gần nhất trước.
   *
   * Lọc bỏ bài đã chấm xong và bài chưa mở: trang chủ để nhắc việc cần làm,
   * còn bài đã xong thì xem ở màn lớp học.
   */
  readonly pendingAssignments = computed(() =>
    this.assignments()
      .filter(
        (item) => item.status !== AssignmentStatus.Done && item.status !== AssignmentStatus.NotOpen,
      )
      .sort((a, b) => a.timeEnd - b.timeEnd),
  );

  /** Môn học đã mở khoá — môn chưa có quyền không đưa lên trang chủ. */
  readonly accessibleSubjects = computed(() =>
    this.subjects()
      .filter((subject) => subject.isAccess)
      .sort((a, b) => a.order - b.order),
  );

  /**
   * Bảy ngày cho thanh chuỗi.
   *
   * Nhãn thứ tính TẠI ĐÂY chứ không để máy chủ trả: đó là chuỗi hiển thị, mà
   * máy chủ trả ngày dạng `YYYY-MM-DD` là đủ. Trả sẵn nhãn tiếng Việt thì
   * backend phải biết ngôn ngữ giao diện.
   *
   * `getDay()` trả 0 cho Chủ nhật, 1 cho Thứ hai — nên bảng tra bắt đầu bằng
   * 'CN'. Viết nhầm thứ tự thì lệch đúng một ngày, và lệch một ngày thì nhìn
   * bảy ô vẫn thấy "hợp lý", rất khó phát hiện.
   */
  readonly streakDays = computed<StreakDay[]>(() => {
    const report = this.streak();
    if (!report) return [];
    const WEEKDAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const today = new Date().toLocaleDateString('sv-SE');
    return report.days.map((day) => {
      const isToday = day.date === today;
      return {
        label: isToday ? 'Nay' : WEEKDAY[new Date(day.date).getDay()],
        done: day.isDone,
        today: isToday,
      };
    });
  });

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
   * Nạp cả năm khối song song.
   *
   * `takeUntilDestroyed` để lời gọi chậm không ghi vào signal của một component
   * đã bị huỷ — người dùng rời trang trước khi dữ liệu về là chuyện thường.
   */
  private loadAll(): void {
    this.dashboard
      .getPracticeReport()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        this.practiceReport.set(data);
        this.loadingReport.set(false);
      });

    this.dashboard
      .getAssignments()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        this.assignments.set(data);
        this.loadingAssignments.set(false);
      });

    this.dashboard
      .getMissions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        this.missions.set(data);
        this.loadingMissions.set(false);
      });

    this.dashboard
      .getCourses()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        this.courses.set(data);
        this.loadingCourses.set(false);
      });

    this.dashboard
      .getStreak()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        this.streak.set(data);
        this.loadingStreak.set(false);
      });

    this.dashboard
      .getTrendingTests()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        this.trendingTests.set(data);
        this.loadingTrending.set(false);
      });

    this.dashboard
      .getSubjects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        this.subjects.set(data);
        this.loadingSubjects.set(false);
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

  // ── Nhãn và màu ────────────────────────────────────────────────────

  assignmentLabel(status: AssignmentStatus): string {
    return ASSIGNMENT_STATUS_LABEL[status] ?? '';
  }

  /**
   * Màu huy hiệu theo trạng thái bài tập.
   *
   * Dùng tên sắc thái của hệ thiết kế, không ghim mã màu — đổi bảng màu thì
   * huy hiệu đổi theo.
   */
  assignmentTheme(status: AssignmentStatus): BadgeTheme {
    switch (status) {
      case AssignmentStatus.Done:
      case AssignmentStatus.Submitted:
        return 'success';
      case AssignmentStatus.Doing:
        return 'brand';
      case AssignmentStatus.ToDo:
      case AssignmentStatus.WaitingResult:
        return 'warning';
      case AssignmentStatus.TimeOut:
      case AssignmentStatus.Expired:
        return 'danger';
      case AssignmentStatus.NotOpen:
        return 'gray';
    }
  }

  /**
   * Trạng thái nhiệm vụ, tính lại theo giờ hiện tại.
   *
   * Backend KHÔNG tự cập nhật trạng thái theo thời gian: một nhiệm vụ quá hạn
   * vẫn trả về "đang làm". Giao diện phải tự suy — xem đề nghị số 15 trong
   * `../../../../docs/api-contract.md`.
   */
  missionStatus(mission: Mission): MissionStatus {
    const now = Math.floor(Date.now() / 1000);
    const overdue = mission.endTime < now;

    if (overdue && mission.statusMission !== MissionStatus.Done) {
      return MissionStatus.Expired;
    }
    return mission.statusMission;
  }

  missionLabel(mission: Mission): string {
    return MISSION_STATUS_LABEL[this.missionStatus(mission)] ?? '';
  }

  missionTheme(mission: Mission): BadgeTheme {
    switch (this.missionStatus(mission)) {
      case MissionStatus.Done:
        return 'success';
      case MissionStatus.Doing:
        return 'brand';
      case MissionStatus.Expired:
        return 'danger';
      case MissionStatus.ToDo:
        return 'warning';
    }
  }
}
