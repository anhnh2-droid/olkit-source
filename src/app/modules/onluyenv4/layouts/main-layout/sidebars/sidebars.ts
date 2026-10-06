import { ChangeDetectionStrategy, Component, input, model, output, signal } from '@angular/core';
import type { AppNavConfig, AppNavItem, AppNavUserAction } from '@edmicro/olkit';
import { SidebarNav } from './sidebar-nav/sidebar-nav';

/**
 * Khung menu trái — `SidebarsComponent` của code-demo (loop-web) dựng bằng olkit.
 *
 * Lo vị trí và hành vi khung: cố định bên trái từ `md`, rê chuột để mở rộng
 * tạm khi đang thu gọn, nút thu gọn ở khe giữa. Ruột menu ở `sidebar-nav/`.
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

  /**
   * Đang rê chuột trên menu thu gọn → hiện đủ 270px đè lên nội dung.
   * KHÔNG ghi vào `collapsed`: khung giữ `--sidebar-width` 70px, nội dung đứng yên.
   */
  readonly peek = signal<boolean>(false);

  onPointerEnter(): void {
    if (this.collapsed()) this.peek.set(true);
  }

  /**
   * `ol-app-nav` tự mở rộng khi bấm mục cha lúc thu gọn. Đang "xem tạm" thì
   * mở rộng hẳn (ghi `collapsed = false`) — người dùng đã chọn đi sâu vào menu.
   */
  onNavCollapsedChange(next: boolean): void {
    if (!next) {
      this.peek.set(false);
      this.collapsed.set(false);
    }
  }

  toggleCollapsed(): void {
    this.peek.set(false);
    this.collapsed.update((v) => !v);
  }
}
