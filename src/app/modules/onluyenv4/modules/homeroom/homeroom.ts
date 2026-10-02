import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { OlSelect, OlTabItem, OlTabs, type SelectOption } from '@edmicro/olkit';
import { filter, map, startWith } from 'rxjs';
import { HOMEROOM_CLASSES } from '../../common/data/homeroom-builder';
import { readClassId, writeClassId } from '../../common/functions/homeroom-query';

interface HomeroomTab {
  id: 'students' | 'assignments' | 'self-study';
  label: string;
  icon: string;
}

/** Ba tab của thiết kế, đúng thứ tự và icon (Figma `28:5933`). */
const TABS: readonly HomeroomTab[] = [
  { id: 'students', label: 'Danh sách học sinh', icon: 'solar:notebook-bookmark-bold-duotone' },
  { id: 'assignments', label: 'Báo cáo bài tập', icon: 'solar:chart-2-bold-duotone' },
  { id: 'self-study', label: 'Báo cáo tự học', icon: 'solar:graph-new-bold-duotone' },
];

/**
 * Màn cha Lớp chủ nhiệm — chọn lớp, hàng 3 tab, `<router-outlet>`.
 *
 * Không có đường dẫn (breadcrumb) — người dùng bỏ 2026-10-02.
 *
 * Tab đang mở suy từ URL (không giữ trạng thái riêng): vào thẳng
 * `/homeroom/assignments` thì tab Báo cáo bài tập sáng ngay. Bấm tab là điều
 * hướng, giữ nguyên query (`class`, `from`, `to`) để không mất lớp đang xem.
 *
 * Ô "Chọn lớp chủ nhiệm" chỉ hiện ở tab Danh sách học sinh — đúng thiết kế;
 * tab Báo cáo bài tập ghi tên lớp làm tiêu đề.
 */
@Component({
  selector: 'app-homeroom',
  standalone: true,
  imports: [RouterOutlet, OlSelect, OlTabs, OlTabItem],
  templateUrl: './homeroom.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeroomComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly tabs = TABS;

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  readonly classId = computed(() =>
    readClassId(
      this.params(),
      HOMEROOM_CLASSES.map((c) => c.id),
    ),
  );

  readonly classOptions: SelectOption[] = HOMEROOM_CLASSES.map((c) => ({
    label: c.id,
    value: c.id,
  }));

  /** Tab đang mở — đoạn URL ngay sau `homeroom/`. */
  readonly activeTab = computed<HomeroomTab['id']>(() => {
    const segment = this.url().split('?')[0].split('/homeroom/')[1]?.split('/')[0];
    return TABS.find((t) => t.id === segment)?.id ?? 'students';
  });

  readonly activeIndex = computed(() => TABS.findIndex((t) => t.id === this.activeTab()));

  selectTab(event: { id?: string }): void {
    if (!event.id || event.id === this.activeTab()) return;
    void this.router.navigate([event.id], {
      relativeTo: this.route,
      queryParamsHandling: 'preserve',
    });
  }

  selectClass(classId: string | number | null): void {
    if (typeof classId !== 'string' || classId === this.classId()) return;
    void this.router.navigate([], {
      relativeTo: this.route.firstChild ?? this.route,
      queryParams: writeClassId(classId),
      queryParamsHandling: 'merge',
    });
  }
}
