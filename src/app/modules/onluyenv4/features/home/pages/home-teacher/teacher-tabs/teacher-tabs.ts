import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { OlTabItem, OlTabs } from '@edmicro/olkit/tabs';
import {
  AiToolGroups,
  type AiToolGroupView,
  type AiToolView,
} from '../ai-tool-groups/ai-tool-groups';
import { ClassActivities, type ClassActivityView } from '../class-activities/class-activities';
import { ResourceGrid, type ResourceCategoryView } from '../resource-grid/resource-grid';

/** Một tab của trang chủ giáo viên. */
interface TeacherTab {
  id: string;
  label: string;
}

@Component({
  selector: 'app-teacher-tabs',
  standalone: true,
  imports: [OlTabs, OlTabItem, ResourceGrid, AiToolGroups, ClassActivities],
  templateUrl: './teacher-tabs.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeacherTabs {
  /** Lưới học liệu — dùng cho cả tab 1 và tab 2 (mặc định đã duyệt cho v1). */
  readonly categories = input.required<ResourceCategoryView[]>();

  /** Các nhóm công cụ AI cho tab 3. */
  readonly aiGroups = input.required<AiToolGroupView[]>();

  /** Các hoạt động lớp cho tab 4. */
  readonly activities = input.required<ClassActivityView[]>();

  readonly selectCategory = output<ResourceCategoryView>();
  readonly selectTool = output<AiToolView>();
  readonly selectActivity = output<ClassActivityView>();

  protected readonly tabs: TeacherTab[] = [
    { id: 'resources', label: 'Học liệu số' },
    { id: 'lectures', label: 'Bài giảng số' },
    { id: 'ai', label: 'Trợ lý AI' },
    { id: 'activities', label: 'Hoạt động lớp' },
  ];

  protected readonly activeIndex = signal(0);
}
