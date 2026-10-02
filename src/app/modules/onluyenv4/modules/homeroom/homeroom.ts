import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { OlTabItem, OlTabs } from '@edmicro/olkit';
import { filter, map, startWith } from 'rxjs';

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
 * Màn cha Lớp chủ nhiệm — hàng 3 tab, `<router-outlet>`.
 *
 * Không có đường dẫn (breadcrumb) — người dùng bỏ 2026-10-02.
 *
 * Tab đang mở suy từ URL (không giữ trạng thái riêng): vào thẳng
 * `/homeroom/assignments` thì tab Báo cáo bài tập sáng ngay. Bấm tab là điều
 * hướng, giữ nguyên query (`class`, `from`, `to`) để không mất lớp đang xem.
 *
 * Không có ô "Chọn lớp chủ nhiệm" — người dùng bỏ 2026-10-02; lớp đọc từ
 * `?class=` ở từng tab (mặc định lớp đầu).
 */
@Component({
  selector: 'app-homeroom',
  standalone: true,
  imports: [RouterOutlet, OlTabs, OlTabItem],
  templateUrl: './homeroom.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeroomComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly tabs = TABS;

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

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
}
