import HOME_TEACHER from './home-teacher.json';
import { epochInDays } from '../../shared/utils/date';
import type {
  AiToolGroup,
  AssignmentCreation,
  BannerSlide,
  ClassActivity,
  ResourceCategory,
  TeacherAssignment,
} from '../../shared/models/home-teacher.types';

/**
 * Dữ liệu mẫu trang chủ giáo viên — đọc `core/data/home-teacher.json`.
 *
 * Hạn bài tập trong JSON là ĐỘ LỆCH NGÀY so với hôm nay (`dueInDays`,
 * âm = đã quá hạn), đổi ra epoch lúc đọc — ghim ngày thì tháng sau
 * mọi bài đều quá hạn. Trạng thái suy từ độ lệch: âm là `overdue`,
 * còn lại là `open`. Các danh sách khác đọc thẳng, không đổi gì.
 */
export const BANNER_SLIDES: BannerSlide[] = HOME_TEACHER.bannerSlides;

export const RESOURCE_CATEGORIES: ResourceCategory[] = HOME_TEACHER.resourceCategories.map(
  (item) => ({
    ...item,
    tone: item.tone as ResourceCategory['tone'],
  }),
);

export const AI_TOOL_GROUPS: AiToolGroup[] = HOME_TEACHER.aiToolGroups;

export const CLASS_ACTIVITIES: ClassActivity[] = HOME_TEACHER.classActivities;

export const ASSIGNMENT_CREATIONS: AssignmentCreation[] = HOME_TEACHER.assignmentCreations;

export const ASSIGNMENTS: TeacherAssignment[] = HOME_TEACHER.assignments.map((item) => ({
  id: item.id,
  classSubject: item.classSubject,
  lessonTitle: item.lessonTitle,
  dueDate: epochInDays(item.dueInDays),
  submittedPercent: item.submittedPercent,
  status: item.dueInDays < 0 ? 'overdue' : 'open',
}));
