import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  AI_TOOL_GROUPS,
  ASSIGNMENTS,
  ASSIGNMENT_CREATIONS,
  BANNER_SLIDES,
  CLASS_ACTIVITIES,
  RESOURCE_CATEGORIES,
} from '../../../../core/data/home-teacher-data';
import { AuthService } from '../../../../core/services/auth.service';
import { NotifyService } from '../../../../core/services/notify.service';
import type { AiToolGroupView } from './ai-tool-groups/ai-tool-groups';
import {
  AssignmentColumn,
  type AssignmentCreationView,
  type TeacherAssignmentView,
} from './assignment-column/assignment-column';
import type { ClassActivityView } from './class-activities/class-activities';
import type { ResourceCategoryView } from './resource-grid/resource-grid';
import { TeacherBanner, type BannerSlideView } from './teacher-banner/teacher-banner';
import { TeacherGreeting } from './teacher-greeting/teacher-greeting';
import { TeacherTabs } from './teacher-tabs/teacher-tabs';

/**
 * Trang chủ giáo viên — dựng theo artifact “Giáo viên 4.0”, trang
 * “Trang chủ Giáo viên”, và tham khảo luồng chức năng của loop-web
 * v3 (không copy code cũ, không mang cơ chế API cũ sang).
 *
 * Trang này chỉ LẮP RÁP, giống `HomeStudent`: dữ liệu mẫu đọc từ
 * `core/data/home-teacher-data.ts`, trang chỉ thêm đích điều hướng
 * vào từng mục (bản đồ dưới đây) rồi chuyển cho các mảnh vẽ.
 *
 * ## Đích điều hướng — mặc định đã duyệt 2026-11-03
 *
 * Artboard không ghi đích cho các nút. Theo mặc định đã duyệt, nút
 * chưa có đích thật thì đi tới route gần nhất đã có trong menu giáo
 * viên; các đích vẫn là Placeholder ghi ở spec mục 6. Riêng cột bài
 * tập đi tới `/onluyenv4/homeroom/assignments` (màn thật), và nhóm
 * báo cáo đi tới `/onluyenv4/reports` (màn thật).
 */
export class HomeTeacherRouteMap {
  /** Đích banner theo id slide. */
  static readonly banner: Record<string, string> = {
    'ai-plan': '/onluyenv4/material-builder',
    'exam-bank': '/onluyenv4/assessments',
  };

  /** Đích lưới học liệu theo id loại. */
  static readonly resource: Record<string, string> = {
    lecture: '/onluyenv4/material-builder',
    video: '/onluyenv4/material-builder',
    document: '/onluyenv4/material-builder',
    image: '/onluyenv4/material-builder',
    link: '/onluyenv4/material-builder',
    audio: '/onluyenv4/material-builder',
    arvr: '/onluyenv4/laboratory',
    flipbook: '/onluyenv4/material-builder',
    exam: '/onluyenv4/assessments',
  };

  /** Đích nhóm công cụ AI theo id nhóm. */
  static readonly aiGroup: Record<string, string> = {
    'lesson-prep': '/onluyenv4/material-builder',
    assessment: '/onluyenv4/assessments',
    'class-report': '/onluyenv4/reports',
  };

  /** Đích hàng tạo mới theo id hàng. */
  static readonly creation: Record<string, string> = {
    'exam-bank': '/onluyenv4/assessments',
    'question-bank': '/onluyenv4/assessments',
    pdf: '/onluyenv4/material-builder',
    docx: '/onluyenv4/material-builder',
  };

  /** Đích chung cho hoạt động lớp và danh sách bài tập. */
  static readonly homeroom = '/onluyenv4/homeroom';
  static readonly assignmentList = '/onluyenv4/homeroom/assignments';
}

@Component({
  selector: 'app-home-teacher',
  standalone: true,
  imports: [TeacherGreeting, TeacherBanner, TeacherTabs, AssignmentColumn],
  templateUrl: './home-teacher.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeTeacher {
  private readonly currentUser = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notify = inject(NotifyService);

  readonly displayName = this.currentUser.displayName;

  /** Ngày hiện tại, truyền cho mảnh lời chào tính pill ngày/tuần. */
  protected readonly today = new Date();

  readonly bannerForView = BANNER_SLIDES.map((slide): BannerSlideView => ({
    ...slide,
    route: HomeTeacherRouteMap.banner[slide.id],
  }));

  readonly resourceForView = RESOURCE_CATEGORIES.map((item): ResourceCategoryView => ({
    ...item,
    route: HomeTeacherRouteMap.resource[item.id],
  }));

  readonly aiForView = AI_TOOL_GROUPS.map((group): AiToolGroupView => ({
    ...group,
    route: HomeTeacherRouteMap.aiGroup[group.id],
  }));

  readonly activityForView = CLASS_ACTIVITIES.map((item): ClassActivityView => ({
    ...item,
    route: HomeTeacherRouteMap.homeroom,
  }));

  readonly creationForView = ASSIGNMENT_CREATIONS.map((item): AssignmentCreationView => ({
    ...item,
    route: HomeTeacherRouteMap.creation[item.id],
  }));

  readonly assignmentForView = ASSIGNMENTS.map((item): TeacherAssignmentView => ({
    ...item,
    route: HomeTeacherRouteMap.assignmentList,
  }));

  /** Đích của nút “Xem thêm” trong cột bài tập. */
  protected readonly assignmentListRoute = HomeTeacherRouteMap.assignmentList;

  /** Điều hướng — ở TRANG, không ở mảnh con: mảnh chỉ phát sự kiện chọn. */
  protected goTo(route: string): void {
    void this.router.navigateByUrl(route);
  }

  /**
   * Nhắc nhở bài tập — chưa có backend nên chỉ báo đã gửi.
   *
   * Ghi nợ ở spec mục 6: khi có API thật thì thay toast này bằng
   * lệnh nhắc thật, không đổi giao diện nút.
   */
  protected remind(item: TeacherAssignmentView): void {
    this.notify.success(`Đã gửi nhắc nhở cho bài ${item.lessonTitle}`);
  }
}
