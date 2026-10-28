import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import type { AppNavConfig, AppNavItem, AppNavUserAction } from '@edmicro/olkit/app-nav';
import { SidebarNav } from './sidebar-nav/sidebar-nav';

/**
 * Khung menu trái — `SidebarsComponent` của code-demo (loop-web) dựng bằng olkit.
 *
 * Lo vị trí khung: cố định bên trái từ `md`, nút thu gọn ở khe giữa. Ruột
 * menu ở `sidebar-nav/` (thu gọn thì menu con hiện nổi — thư viện lo).
 */
@Component({
  selector: 'app-sidebars',
  standalone: true,
  imports: [SidebarNav],
  templateUrl: './sidebars.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sidebars {
  readonly config = input.required<AppNavConfig>();

  /** Id mục đang chọn (khung tính từ URL). */
  readonly activeId = input<string>('');

  /** Menu thu gọn 70px — khung đọc để tính `--sidebar-width`. */
  readonly collapsed = model<boolean>(false);

  /** Khay menu mobile đang mở. */
  readonly menuOpen = model<boolean>(false);

  readonly itemClick = output<AppNavItem>();
  readonly userAction = output<AppNavUserAction>();

  toggleCollapsed(): void {
    this.collapsed.update((v) => !v);
  }
}
